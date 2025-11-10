import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { ICostType } from '@interfaces/costTypeInterface';
import { CostTypeSerializer } from '@serializers/CostTypeSerializer';

export class CostTypeRepository {
 // List all cost types with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.CostTypeWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name'];

  const selectColumns: Prisma.CostTypeSelect = {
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

  const query: Prisma.CostTypeFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.costType.count({ where: whereQuery });
  const items: ICostType[] = (await prisma.costType.findMany(query)) as ICostType[];
  const serializedItems = CostTypeSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single cost type by ID
 async find(id: number): Promise<object> {
  const costType = await prisma.costType.findFirstOrThrow({
   where: { id },
  });

  const serializedCostType = CostTypeSerializer.serialize(costType);
  await prisma.$disconnect();
  return serializedCostType;
 }

 // Create a new cost type
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const costType = await prisma.costType.create({
   data: {
    name,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return CostTypeSerializer.serialize(costType);
 }

 // Update an existing cost type
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const costType = await prisma.costType.update({
   where: { id },
   data: {
    name,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return CostTypeSerializer.serialize(costType);
 }

 // Delete multiple cost types
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.costType.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
