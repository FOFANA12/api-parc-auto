import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { IMissionFuel } from '@interfaces/missionFuelInterfaces';
import { MissionFuelSerializer } from '@serializers/MissionFuelSerializer';

export class MissionFuelRepository {
 // Retrieve fuels of a mission with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const missionId: number = Number(req.query.missionId);
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.MissionFuelWhereInput = {
   mission: {
    id: Number(missionId),
   },
  };

  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' = 'asc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['fuelType', 'quantity', 'unitPrice'];

  const selectColumns: Prisma.MissionFuelSelect = {
   id: true,
   missionUuid: true,
   fuelTypeUuid: true,
   quantity: true,
   unitPrice: true,
   fuelType: {
    select: {
     id: true,
     uuid: true,
     name: true,
    },
   },
  };

  if (searchTerm) {
   whereQuery.OR = [{ fuelType: { name: { contains: searchTerm, mode: 'insensitive' } } }];
  }

  if (req.query.sortBy && sortableFields.includes(req.query.sortBy as string)) {
   sortBy = req.query.sortBy as string;
  }

  if (req.query.sortOrder === 'asc' || req.query.sortOrder === 'desc') {
   sortOrder = req.query.sortOrder as 'asc' | 'desc';
  }

  const query: Prisma.MissionFuelFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'fuelType') {
    query.orderBy = {
     fuelType: { name: sortOrder },
    };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.missionFuel.count({
   where: whereQuery,
  });

  const items: IMissionFuel[] = (await prisma.missionFuel.findMany(query)) as IMissionFuel[];

  const serializedItems = MissionFuelSerializer.serializeArrayForList(items);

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

 // Retrieve all fuel types available for missions
 async requirements(): Promise<{ fuel_types: object[] }> {
  const fuelTypes = await prisma.fuelType.findMany({
   where: { status: true },
   select: { id: true, uuid: true, name: true, unitPrice: true },
  });

  await prisma.$disconnect();
  return { fuel_types: fuelTypes };
 }

 // Retrieve a single mission by ID
 async find(id: number): Promise<object> {
  const missionFuel = await prisma.missionFuel.findFirstOrThrow({
   where: { id },
   include: {
    fuelType: true,
   },
  });

  await prisma.$disconnect();
  return MissionFuelSerializer.serialize(missionFuel);
 }

 // Add fuels to a mission
 async create(req: Request): Promise<void> {
  const missionId = Number(req.params.missionId);
  const body = matchedData(req);
  const fuelTypeUuid = body.fuel_type as string;
  const quantity = Number(body.quantity as number);
  const unitPrice = Number(body.unit_price as number);

  const mission = await prisma.mission.findUniqueOrThrow({ where: { id: Number(missionId) } });

  await prisma.missionFuel.create({
   data: {
    missionUuid: mission.uuid,
    fuelTypeUuid,
    quantity,
    unitPrice,
   },
  });

  await prisma.$disconnect();
 }

 // Update a single fuel entry for a mission
 async update(id: number, req: Request): Promise<void> {
  const body = matchedData(req);
  const quantity = Number(body.quantity as number);
  const unitPrice = Number(body.unit_price as number);

  await prisma.missionFuel.update({
   where: {
    id,
   },
   data: {
    quantity,
    unitPrice,
   },
  });

  await prisma.$disconnect();
 }

 // Remove fuel from mission
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.missionFuel.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
