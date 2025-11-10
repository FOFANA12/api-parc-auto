import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IFuelType } from '@interfaces/fuelTypeInterface';
import { FuelTypeSerializer } from '@serializers/FuelTypeSerializer';

export class FuelTypeRepository {
 // List all fuel types with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.FuelTypeWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name', 'unitPrice'];

  const selectColumns: Prisma.FuelTypeSelect = {
   id: true,
   uuid: true,
   name: true,
   unitPrice: true,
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

  const query: Prisma.FuelTypeFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.fuelType.count({ where: whereQuery });
  const items: IFuelType[] = (await prisma.fuelType.findMany(query)) as IFuelType[];
  const serializedItems = FuelTypeSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single fuel type by ID
 async find(id: number): Promise<object> {
  const fuelType = await prisma.fuelType.findFirstOrThrow({
   where: { id },
  });

  const serializedFuelType = FuelTypeSerializer.serialize(fuelType);
  await prisma.$disconnect();
  return serializedFuelType;
 }

 // Create a new fuel type
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const unitPrice = Number(body.unit_price as number);
  const status = !!req.body.status as boolean;

  const fuelType = await prisma.fuelType.create({
   data: {
    name,
    unitPrice,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return FuelTypeSerializer.serialize(fuelType);
 }

 // Update an existing fuel type
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const unitPrice = Number(body.unit_price as number);
  const status = !!req.body.status as boolean;

  const fuelType = await prisma.fuelType.update({
   where: { id },
   data: {
    name,
    unitPrice,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return FuelTypeSerializer.serialize(fuelType);
 }

 // Delete multiple fuel types
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.fuelType.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
