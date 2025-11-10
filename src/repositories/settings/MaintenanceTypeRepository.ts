import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IMaintenanceType } from '@interfaces/maintenanceTypeInterface';
import { MaintenanceTypeSerializer } from '@serializers/MaintenanceTypeSerializer';

export class MaintenanceTypeRepository {
 // List all maintenance types with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.MaintenanceTypeWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name'];

  const selectColumns: Prisma.MaintenanceTypeSelect = {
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

  const query: Prisma.MaintenanceTypeFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.maintenanceType.count({ where: whereQuery });
  const items: IMaintenanceType[] = (await prisma.maintenanceType.findMany(query)) as IMaintenanceType[];
  const serializedItems = MaintenanceTypeSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single maintenance type by ID
 async find(id: number): Promise<object> {
  const maintenanceType = await prisma.maintenanceType.findFirstOrThrow({
   where: { id },
  });

  const serializedMaintenanceType = MaintenanceTypeSerializer.serialize(maintenanceType);
  await prisma.$disconnect();
  return serializedMaintenanceType;
 }

 // Create a new maintenance type
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const maintenanceType = await prisma.maintenanceType.create({
   data: {
    name,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return MaintenanceTypeSerializer.serialize(maintenanceType);
 }

 // Update an existing maintenance type
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const maintenanceType = await prisma.maintenanceType.update({
   where: { id },
   data: {
    name,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return MaintenanceTypeSerializer.serialize(maintenanceType);
 }

 // Delete multiple maintenance types
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.maintenanceType.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
