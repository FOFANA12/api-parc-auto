import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IRegion } from '@interfaces/regionInterface';
import { RegionSerializer } from '@serializers/RegionSerializer';

export class RegionRepository {
 // List all regions with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.RegionWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name'];

  const selectColumns: Prisma.RegionSelect = {
   id: true,
   uuid: true,
   name: true,
   latitude: true,
   longitude: true,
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

  const query: Prisma.RegionFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.region.count({ where: whereQuery });
  const items: IRegion[] = (await prisma.region.findMany(query)) as IRegion[];
  const serializedItems = RegionSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single region by ID
 async find(id: number): Promise<object> {
  const region = await prisma.region.findFirstOrThrow({
   where: { id },
  });

  const serializedRegion = RegionSerializer.serialize(region);
  await prisma.$disconnect();
  return serializedRegion;
 }

 // Create a new region
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const latitude = Number(body.latitude as number);
  const longitude = Number(body.longitude as number);
  const status = !!req.body.status as boolean;

  const region = await prisma.region.create({
   data: {
    name,
    latitude,
    longitude,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return RegionSerializer.serialize(region);
 }

 // Update an existing region
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const latitude = Number(body.latitude as number);
  const longitude = Number(body.longitude as number);
  const status = !!req.body.status as boolean;

  const region = await prisma.region.update({
   where: { id },
   data: {
    name,
    latitude,
    longitude,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return RegionSerializer.serialize(region);
 }

 // Delete multiple regions
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.region.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
