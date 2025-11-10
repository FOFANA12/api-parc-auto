import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IOrganizationUnit } from '@interfaces/organizationUnitInterface';
import { OrganizationUnitSerializer } from '@serializers/OrganizationUnitSerializer';
import { Prisma } from '@prisma/client';

export class OrganizationUnitRepository {
 // List all organization units with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.OrganizationUnitWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'name', 'abbreviation', 'parent'];

  const selectColumns: Prisma.OrganizationUnitSelect = {
   id: true,
   uuid: true,
   abbreviation: true,
   name: true,
   status: true,
   parent: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { abbreviation: { contains: searchTerm, mode: 'insensitive' } },
     { name: { contains: searchTerm, mode: 'insensitive' } },
     { parent: { name: { contains: searchTerm, mode: 'insensitive' } } },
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

  const query: Prisma.OrganizationUnitFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'parent') {
    query.orderBy = {
     parent: { name: sortOrder },
    };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.organizationUnit.count({ where: whereQuery });
  const items: IOrganizationUnit[] = await prisma.organizationUnit.findMany(query);
  const serializedItems = OrganizationUnitSerializer.serializeArrayForList(items);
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

 // Retrieve necessary requirements for creating or editing a organization unit
 async requirements(): Promise<{ parents: object[]; regions: object[] }> {
  const organizationUnits = await prisma.organizationUnit.findMany({
   where: { status: true },
   select: { id: true, uuid: true, name: true, abbreviation: true },
  });

  const regions = await prisma.region.findMany({
   where: { status: true },
   select: {
    id: true,
    uuid: true,
    name: true,
    departments: {
     where: { status: true },
     select: {
      id: true,
      uuid: true,
      name: true,
      municipalities: { where: { status: true }, select: { id: true, uuid: true, name: true } },
     },
    },
   },
  });

  return { parents: organizationUnits, regions };
 }

 // Retrieve a single organization unit by ID
 async find(id: number, mode: string): Promise<object> {
  const organizationUnit = await prisma.organizationUnit.findFirstOrThrow({
   where: { id },
   include: {
    parent: true,
    children: true,
    region: true,
    department: true,
    municipality: true,
   },
  });

  let serializedOrganizationUnit;
  if (mode === 'edit') {
   serializedOrganizationUnit = await OrganizationUnitSerializer.serializeForEdit(organizationUnit);
  } else {
   serializedOrganizationUnit = await OrganizationUnitSerializer.serializeForView(organizationUnit);
  }

  await prisma.$disconnect();
  return serializedOrganizationUnit;
 }

 // Create a new organization unit
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const abbreviation = body.abbreviation as string;
  const name = body.name as string;
  const parentUuid = body.parent ? (body.parent as string) : null;
  const regionUuid = body.region as string | null;
  const departmentUuid = body.department as string | null;
  const municipalityUuid = body.municipality as string | null;

  const status = !!req.body.status as boolean;

  const organizationUnit = await prisma.organizationUnit.create({
   data: {
    abbreviation,
    name,
    parentUuid,
    regionUuid,
    departmentUuid,
    municipalityUuid,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  const serializedOrganizationUnit = await OrganizationUnitSerializer.serializeForView(organizationUnit);
  await prisma.$disconnect();
  return serializedOrganizationUnit;
 }

 // Update an existing organization unit
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const abbreviation = body.abbreviation as string;
  const name = body.name as string;
  const parentUuid = body.parent ? (body.parent as string) : null;
  const regionUuid = body.region as string | null;
  const departmentUuid = body.department as string | null;
  const municipalityUuid = body.municipality as string | null;
  const status = !!req.body.status as boolean;

  const organizationUnit = await prisma.organizationUnit.update({
   where: { id },
   data: {
    abbreviation,
    name,
    parentUuid,
    regionUuid,
    departmentUuid,
    municipalityUuid,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  const serializedOrganizationUnit = await OrganizationUnitSerializer.serializeForView(organizationUnit);
  await prisma.$disconnect();
  return serializedOrganizationUnit;
 }

 // Delete an organization unit
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.organizationUnit.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
