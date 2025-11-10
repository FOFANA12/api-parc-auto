import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { IMissionVehicle } from '@interfaces/missionVehicleInterfaces';
import { MissionVehicleSerializer } from '@serializers/MissionVehicleSerializer';

export class MissionVehicleRepository {
 // Retrieve vehicles of mission with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const missionId: number = Number(req.query.missionId);
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.MissionVehicleWhereInput = {
   mission: {
    id: Number(missionId),
   },
  };

  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' = 'asc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['name', 'email', 'phone'];

  const selectColumns: Prisma.MissionVehicleSelect = {
   id: true,
   missionUuid: true,
   vehicleUuid: true,
   vehicle: {
    select: {
     id: true,
     uuid: true,
     vin: true,
     licensePlate: true,
     brand: {
      select: {
       id: true,
       uuid: true,
       name: true,
      },
     },
     model: {
      select: {
       id: true,
       uuid: true,
       name: true,
      },
     },
    },
   },
  };

  if (searchTerm) {
   whereQuery.OR = [
    { vehicle: { licensePlate: { contains: searchTerm, mode: 'insensitive' } } },
    { vehicle: { vin: { contains: searchTerm, mode: 'insensitive' } } },
    { vehicle: { brand: { name: { contains: searchTerm, mode: 'insensitive' } } } },
    { vehicle: { model: { name: { contains: searchTerm, mode: 'insensitive' } } } },
   ];
  }

  if (req.query.sortBy && sortableFields.includes(req.query.sortBy as string)) {
   sortBy = req.query.sortBy as string;
  }

  if (req.query.sortOrder === 'asc' || req.query.sortOrder === 'desc') {
   sortOrder = req.query.sortOrder as 'asc' | 'desc';
  }

  const query: Prisma.MissionVehicleFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'brand') {
    query.orderBy = {
     vehicle: { brand: { name: sortOrder } },
    };
   } else if (sortBy === 'model') {
    query.orderBy = {
     vehicle: { model: { name: sortOrder } },
    };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.missionVehicle.count({
   where: whereQuery,
  });

  const items: IMissionVehicle[] = (await prisma.missionVehicle.findMany(query)) as unknown as IMissionVehicle[];

  const serializedItems = MissionVehicleSerializer.serializeArrayForList(items);

  const lastPage = page * perPage >= total;

  if (perPage > 0) {
   data = {
    data: serializedItems,
    meta: { page, per_page: perPage, total, last_page: lastPage },
   };
  } else {
   data = serializedItems;
  }

  await prisma.$disconnect();
  return data;
 }

 // Retrieve all vehicles available for adding to a mission
 async requirements(req: Request): Promise<{ vehicles: object[] }> {
  const missionId = Number(req.params.missionId);

  const vehicles = await prisma.vehicle.findMany({
   where: {
    missionVehicles: {
     none: {
      mission: {
       id: missionId,
      },
     },
    },
    status: 'AVAILABLE',
   },
   select: {
    id: true,
    uuid: true,
    vin: true,
    licensePlate: true,
    brand: {
     select: {
      id: true,
      uuid: true,
      name: true,
     },
    },
    model: {
     select: {
      id: true,
      uuid: true,
      name: true,
     },
    },
   },
  });

  const formattedVehicles = vehicles.map(vehicle => ({
   id: vehicle.id,
   uuid: vehicle.uuid,
   vin: vehicle.vin,
   licensePlate: vehicle.licensePlate,
   brand: vehicle.brand.name,
   model: vehicle.model.name,
  }));

  await prisma.$disconnect();
  return { vehicles: formattedVehicles };
 }

 // Add vehicles to a mission
 async create(req: Request): Promise<void> {
  const missionId = req.params.missionId;
  const body = matchedData(req);
  const items = body.items as Array<{ uuid: string }>;

  await prisma.$transaction(async tx => {
   const mission = await tx.mission.findUniqueOrThrow({ where: { id: Number(missionId) } });

   for (const item of items) {
    await tx.missionVehicle.upsert({
     where: {
      missionUuid_vehicleUuid: {
       missionUuid: mission.uuid,
       vehicleUuid: item.uuid,
      },
     },
     update: {},
     create: {
      missionUuid: mission.uuid,
      vehicleUuid: item.uuid,
     },
    });
   }
  });
  await prisma.$disconnect();
 }

 // Remove vehicle from mission
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.missionVehicle.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
