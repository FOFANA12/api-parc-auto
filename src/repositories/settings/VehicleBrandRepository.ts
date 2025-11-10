import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IVehicleBrand } from '@interfaces/vehicleBrandInterface';
import { VehicleBrandSerializer } from '@serializers/VehicleBrandSerializer';

export class VehicleBrandRepository {
 // List all vehicle brands with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.VehicleBrandWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name'];

  const selectColumns: Prisma.VehicleBrandSelect = {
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

  const query: Prisma.VehicleBrandFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.vehicleBrand.count({ where: whereQuery });
  const items: IVehicleBrand[] = (await prisma.vehicleBrand.findMany(query)) as IVehicleBrand[];
  const serializedItems = VehicleBrandSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single vehicle brand by ID
 async find(id: number): Promise<object> {
  const vehicleBrand = await prisma.vehicleBrand.findFirstOrThrow({
   where: { id },
  });

  const serializedVehicleBrand = VehicleBrandSerializer.serialize(vehicleBrand);
  await prisma.$disconnect();
  return serializedVehicleBrand;
 }

 // Create a new vehicle brand
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const vehicleBrand = await prisma.vehicleBrand.create({
   data: {
    name,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return VehicleBrandSerializer.serialize(vehicleBrand);
 }

 // Update an existing vehicle brand
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const vehicleBrand = await prisma.vehicleBrand.update({
   where: { id },
   data: {
    name,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return VehicleBrandSerializer.serialize(vehicleBrand);
 }

 // Delete multiple vehicle brands
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.vehicleBrand.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
