import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IFundingSource } from '@interfaces/fundingSourceInterface';
import { FundingSourceSerializer } from '@serializers/FundingSourceSerializer';

export class FundingSourceRepository {
 // List all funding sources with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.FundingSourceWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name'];

  const selectColumns: Prisma.FundingSourceSelect = {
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

  const query: Prisma.FundingSourceFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.fundingSource.count({ where: whereQuery });
  const items: IFundingSource[] = (await prisma.fundingSource.findMany(query)) as IFundingSource[];
  const serializedItems = FundingSourceSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single funding source by ID
 async find(id: number): Promise<object> {
  const fundingSource = await prisma.fundingSource.findFirstOrThrow({
   where: { id },
  });

  const serializedFundingSource = FundingSourceSerializer.serialize(fundingSource);
  await prisma.$disconnect();
  return serializedFundingSource;
 }

 // Create a new funding source
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const fundingSource = await prisma.fundingSource.create({
   data: {
    name,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return FundingSourceSerializer.serialize(fundingSource);
 }

 // Update an existing funding source
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const fundingSource = await prisma.fundingSource.update({
   where: { id },
   data: {
    name,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return FundingSourceSerializer.serialize(fundingSource);
 }

 // Delete multiple funding sources
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.fundingSource.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
