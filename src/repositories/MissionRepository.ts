import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { MissionType, Prisma } from '@prisma/client';
import { MissionSerializer } from '@serializers/MissionSerializer';
import { IMission } from '@interfaces/missionInterface';
import { missionTypes } from '@settings/static-data';

export class MissionRepository {
 // List all missions with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.MissionWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'objective', 'startDate', 'endDate', 'chief', 'missionType', 'organizationUnit'];

  const selectColumns: Prisma.MissionSelect = {
   id: true,
   uuid: true,
   objective: true,
   startDate: true,
   endDate: true,
   days: true,
   chief: { select: { user: { select: { name: true } }, jobTitle: true } },
   missionType: true,
   status: true,
   organizationUnit: { select: { name: true, abbreviation: true } },
   isArchived: true,
  };

  if (searchTerm) {
   whereQuery.OR = [
    { objective: { contains: searchTerm, mode: 'insensitive' } },
    { description: { contains: searchTerm, mode: 'insensitive' } },
    { organizationUnit: { name: { contains: searchTerm, mode: 'insensitive' } } },
    { organizationUnit: { abbreviation: { contains: searchTerm, mode: 'insensitive' } } },
    { chief: { user: { name: { contains: searchTerm, mode: 'insensitive' } } } },
   ];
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

  const query: Prisma.MissionFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'organizationUnit') {
    query.orderBy = {
     organizationUnit: { name: sortOrder },
    };
   } else if (sortBy === 'chief') {
    query.orderBy = { chief: { user: { name: sortOrder } } };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.mission.count({ where: whereQuery });
  const items: IMission[] = (await prisma.mission.findMany(query)) as unknown as IMission[];

  const serializedItems = MissionSerializer.serializeArray(items, req);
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

 // Retrieve necessary requirements for creating or editing a mission
 async requirements(): Promise<{
  regions: object[];
  mission_types: object[];
  organization_units: object[];
 }> {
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

  // Fetch organization units with employees and their user details
  const organizationUnits = await prisma.organizationUnit.findMany({
   where: { status: true },
   select: {
    id: true,
    uuid: true,
    name: true,
    abbreviation: true,
    employees: {
     select: {
      id: true,
      uuid: true,
      jobTitle: true,
      user: {
       select: {
        id: true,
        uuid: true,
        name: true,
       },
      },
     },
    },
   },
  });

  // Format employees for organization units
  const formattedOrganizationUnits = organizationUnits.map(unit => ({
   id: unit.id,
   uuid: unit.uuid,
   name: unit.name,
   abbreviation: unit.abbreviation,
   employees: unit.employees.map(employee => ({
    id: employee.id,
    uuid: employee.uuid,
    name: employee.user.name,
   })),
  }));

  return { regions, mission_types: missionTypes, organization_units: formattedOrganizationUnits };
 }

 // Retrieve a single mission by ID
 async find(id: number, mode: string, req: Request): Promise<object> {
  const mission = await prisma.mission.findFirstOrThrow({
   where: { id },
   include: {
    chief: { select: { id: true, uuid: true, user: { select: { name: true } }, jobTitle: true } },
    organizationUnit: {
     select: { name: true, abbreviation: true, region: true, department: true, municipality: true },
    },
    region: true,
    department: true,
    municipality: true,
   },
  });

  const serializedMission =
   mode === 'edit'
    ? MissionSerializer.serializeForEdit(mission, req)
    : MissionSerializer.serializeForView(mission, req);

  await prisma.$disconnect();
  return serializedMission;
 }

 // Update status of mission
 async updateStatus(id: number, req: Request): Promise<void> {
  const { status } = req.body;

  const allowedStatuses = ['InInitialization', 'Refused', 'InProgramming', 'Validated', 'InProgress', 'Completed'];

  if (!allowedStatuses.includes(status)) {
   throw new Error(`Invalid status. Allowed statuses are: ${allowedStatuses.join(', ')}`);
  }

  await prisma.mission.update({
   where: { id },
   data: {
    status,
   },
  });

  await prisma.$disconnect();
 }

 // Create a new mission
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const objective = body.objective as string;
  const description = body.description as string;
  const startDate = new Date(body.start_date as string);
  const endDate = new Date(body.end_date as string);
  const organizationUnitUuid = body.organization_unit;
  const chiefUuid = body.chief as string;
  const missionType = body.mission_type as MissionType;
  let regionUuid = body.region as string | null;
  let departmentUuid = body.department as string | null;
  let municipalityUuid = body.municipality as string | null;
  let country = body.country as string | null;

  if (missionType === MissionType.EXTERNAL) {
   regionUuid = null;
   departmentUuid = null;
   municipalityUuid = null;
  }

  if (missionType === MissionType.INTERNAL) {
   country = null;
  }

  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  const mission = await prisma.mission.create({
   data: {
    objective,
    description,
    startDate,
    endDate,
    days,
    chiefUuid,
    missionType,
    organizationUnitUuid: organizationUnitUuid,
    regionUuid,
    departmentUuid,
    municipalityUuid,
    country,
   },
   include: {
    chief: { select: { id: true, uuid: true, user: { select: { name: true } }, jobTitle: true } },
    organizationUnit: {
     select: { name: true, abbreviation: true, region: true, department: true, municipality: true },
    },
   },
  });

  const serializedMission = MissionSerializer.serializeForView(mission, req);
  await prisma.$disconnect();
  return serializedMission;
 }

 // Update an existing mission
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const objective = body.objective as string;
  const description = body.description as string;
  const startDate = new Date(body.start_date as string);
  const endDate = new Date(body.end_date as string);
  const organizationUnitUuid = body.organization_unit;
  const chiefUuid = body.chief as string;
  const missionType = body.mission_type as MissionType;
  let regionUuid = body.region as string | null;
  let departmentUuid = body.department as string | null;
  let municipalityUuid = body.municipality as string | null;
  let country = body.country as string | null;

  if (missionType === MissionType.EXTERNAL) {
   regionUuid = null;
   departmentUuid = null;
   municipalityUuid = null;
  }

  if (missionType === MissionType.INTERNAL) {
   country = null;
  }

  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  const mission = await prisma.mission.update({
   where: { id },
   data: {
    objective,
    description,
    startDate,
    endDate,
    days,
    chiefUuid,
    missionType,
    organizationUnitUuid: organizationUnitUuid,
    regionUuid,
    departmentUuid,
    municipalityUuid,
    country,
   },
   include: {
    chief: { select: { id: true, uuid: true, user: { select: { name: true } }, jobTitle: true } },
    organizationUnit: {
     select: { name: true, abbreviation: true, region: true, department: true, municipality: true },
    },
   },
  });

  const serializedMission = MissionSerializer.serializeForView(mission, req);
  await prisma.$disconnect();
  return serializedMission;
 }

 // Delete multiple missions
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.mission.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
