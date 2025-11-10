import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IDepartment } from '@interfaces/departmentInterface';
import { DepartmentSerializer } from '@serializers/DepartmentSerializer';
import { Prisma } from '@prisma/client';

export class DepartmentRepository {
 // List all departments with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.DepartmentWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'name', 'region'];

  const selectColumns: Prisma.DepartmentSelect = {
   id: true,
   uuid: true,
   name: true,
   latitude: true,
   longitude: true,
   status: true,
   region: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { name: { contains: searchTerm, mode: 'insensitive' } },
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

  const query: Prisma.DepartmentFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'region') {
    query.orderBy = {
     region: { name: sortOrder },
    };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.department.count({ where: whereQuery });
  const items: IDepartment[] = (await prisma.department.findMany(query)) as IDepartment[];
  const serializedItems = DepartmentSerializer.serializeArrayForList(items);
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

 // Retrieve necessary requirements for creating or editing a department
 async requirements(): Promise<{ regions: object[] }> {
  const regions = await prisma.region.findMany({
   where: { status: true },
   select: { id: true, uuid: true, name: true },
  });
  return { regions };
 }

 // Retrieve a single department by ID
 async find(id: number, mode: string): Promise<object> {
  const department = await prisma.department.findFirstOrThrow({
   where: { id },
   include: {
    region: true,
   },
  });

  let serializedDepartment;
  if (mode === 'edit') {
   serializedDepartment = await DepartmentSerializer.serializeForEdit(department);
  } else {
   serializedDepartment = await DepartmentSerializer.serializeForView(department);
  }

  await prisma.$disconnect();
  return serializedDepartment;
 }

 // Create a new department
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const regionUuid = body.region as string;
  const latitude = Number(body.latitude as number);
  const longitude = Number(body.longitude as number);
  const status = !!req.body.status as boolean;

  const department = await prisma.department.create({
   data: {
    name,
    regionUuid,
    latitude,
    longitude,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
   include: {
    region: true,
   },
  });

  const serializedDepartment = await DepartmentSerializer.serializeForView(department);
  await prisma.$disconnect();
  return serializedDepartment;
 }

 // Update an existing department
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const regionUuid = body.region as string;
  const latitude = Number(body.latitude as number);
  const longitude = Number(body.longitude as number);
  const status = !!req.body.status as boolean;

  const department = await prisma.department.update({
   where: { id },
   data: {
    name,
    regionUuid,
    latitude,
    longitude,
    status,
    updatedBy: req.user?.uuid,
   },
   include: {
    region: true,
   },
  });

  const serializedDepartment = await DepartmentSerializer.serializeForView(department);
  await prisma.$disconnect();
  return serializedDepartment;
 }

 // Delete multiple departments
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.department.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
