import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IVehicleType } from '@interfaces/vehicleTypeInterface';
import { VehicleTypeSerializer } from '@serializers/VehicleTypeSerializer';

export class VehicleTypeRepository {
 // List all vehicle types with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.VehicleTypeWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name'];

  const selectColumns: Prisma.VehicleTypeSelect = {
   id: true,
   uuid: true,
   name: true,
   status: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [{ name: { contains: searchTerm, mode: 'insensitive' } }],
   };
  }

  if (req.query.sortBy && sortableFields.includes(req.query.sortBy as string)) {
   sortBy = req.query.sortBy as string;
  }

  if (req.query.sortOrder === 'asc' || req.query.sortOrder === 'desc') {
   sortOrder = req.query.sortOrder as 'asc' | 'desc';
  } else if (req.query.sortOrder === 'none') {
   sortBy = null;
   sortOrder = null;
  }

  const query: Prisma.VehicleTypeFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.vehicleType.count({ where: whereQuery });
  const items: IVehicleType[] = (await prisma.vehicleType.findMany(query)) as IVehicleType[];
  const serializedItems = VehicleTypeSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single vehicle type by ID
 async find(id: number): Promise<object> {
  const vehicleType = await prisma.vehicleType.findFirstOrThrow({
   where: { id },
  });

  const serializedVehicleType = VehicleTypeSerializer.serialize(vehicleType);
  await prisma.$disconnect();
  return serializedVehicleType;
 }

 // Create a new vehicle type
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const vehicleType = await prisma.vehicleType.create({
   data: {
    name,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return VehicleTypeSerializer.serialize(vehicleType);
 }

 // Update an existing vehicle type
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const vehicleType = await prisma.vehicleType.update({
   where: { id },
   data: {
    name,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return VehicleTypeSerializer.serialize(vehicleType);
 }

 // Delete multiple vehicle types
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.vehicleType.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
