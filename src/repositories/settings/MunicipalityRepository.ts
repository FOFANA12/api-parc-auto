import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IMunicipality } from '@interfaces/municipalityInterface';
import { MunicipalitySerializer } from '@serializers/MunicipalitySerializer';
import { Prisma } from '@prisma/client';

export class MunicipalityRepository {
 // List all municipalities with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.MunicipalityWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'name', 'department', 'region'];

  const selectColumns: Prisma.MunicipalitySelect = {
   id: true,
   uuid: true,
   name: true,
   latitude: true,
   longitude: true,
   status: true,
   department: true,
   region: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { name: { contains: searchTerm, mode: 'insensitive' } },
     { department: { name: { contains: searchTerm, mode: 'insensitive' } } },
     { region: { name: { contains: searchTerm, mode: 'insensitive' } } },
    ],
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

  const query: Prisma.MunicipalityFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'department') {
    query.orderBy = {
     department: { name: sortOrder },
    };
   } else if (sortBy === 'region') {
    query.orderBy = {
     region: { name: sortOrder },
    };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.municipality.count({ where: whereQuery });
  const items: IMunicipality[] = (await prisma.municipality.findMany(query)) as IMunicipality[];
  const serializedItems = MunicipalitySerializer.serializeArrayForList(items);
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

 // Retrieve necessary requirements for creating or editing a municipality
 async requirements(): Promise<{ regions: object[] }> {
  const regions = await prisma.region.findMany({
   where: { status: true },
   select: { id: true, uuid: true, name: true, departments: { select: { id: true, uuid: true, name: true } } },
  });
  return { regions };
 }

 // Retrieve a single municipality by ID
 async find(id: number, mode: string): Promise<object> {
  const municipality = await prisma.municipality.findFirstOrThrow({
   where: { id },
   include: {
    department: true,
    region: true,
   },
  });

  let serializedMunicipality;
  if (mode === 'edit') {
   serializedMunicipality = await MunicipalitySerializer.serializeForEdit(municipality);
  } else {
   serializedMunicipality = await MunicipalitySerializer.serializeForView(municipality);
  }

  await prisma.$disconnect();
  return serializedMunicipality;
 }

 // Create a new municipality
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const departmentUuid = body.department as string;
  const regionUuid = body.region as string;
  const latitude = Number(body.latitude as number);
  const longitude = Number(body.longitude as number);
  const status = !!req.body.status as boolean;

  const municipality = await prisma.municipality.create({
   data: {
    name,
    departmentUuid,
    regionUuid,
    latitude,
    longitude,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
   include: {
    department: true,
    region: true,
   },
  });

  const serializedMunicipality = await MunicipalitySerializer.serializeForView(municipality);
  await prisma.$disconnect();
  return serializedMunicipality;
 }

 // Update an existing municipality
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const departmentUuid = body.department as string;
  const regionUuid = body.region as string;
  const latitude = Number(body.latitude as number);
  const longitude = Number(body.longitude as number);
  const status = !!req.body.status as boolean;

  const municipality = await prisma.municipality.update({
   where: { id },
   data: {
    name,
    departmentUuid,
    regionUuid,
    latitude,
    longitude,
    status,
    updatedBy: req.user?.uuid,
   },
   include: {
    department: true,
    region: true,
   },
  });

  const serializedMunicipality = await MunicipalitySerializer.serializeForView(municipality);
  await prisma.$disconnect();
  return serializedMunicipality;
 }

 // Delete multiple municipalities
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.municipality.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
