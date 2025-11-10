import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { IMissionParticipant } from '@interfaces/missionParticipantInterfaces';
import { MissionParticipantSerializer } from '@serializers/MissionParticipantSerializer';

export class MissionParticipantRepository {
 // Retrieve participants of mission with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const missionId: number = Number(req.query.missionId);
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.MissionParticipantWhereInput = {
   mission: {
    id: Number(missionId),
   },
  };

  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' = 'asc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['name', 'email', 'phone'];

  const selectColumns: Prisma.MissionParticipantSelect = {
   id: true,
   missionUuid: true,
   employeeUuid: true,
   missionFee: true,
   employee: {
    select: {
     id: true,
     uuid: true,
     jobTitle: true,
     user: {
      select: {
       name: true,
       email: true,
       phone: true,
      },
     },
    },
   },
  };

  if (searchTerm) {
   whereQuery.OR = [
    { employee: { user: { name: { contains: searchTerm, mode: 'insensitive' } } } },
    { employee: { user: { email: { contains: searchTerm, mode: 'insensitive' } } } },
    { employee: { user: { phone: { contains: searchTerm, mode: 'insensitive' } } } },
   ];
  }

  if (req.query.sortBy && sortableFields.includes(req.query.sortBy as string)) {
   sortBy = req.query.sortBy as string;
  }

  if (req.query.sortOrder === 'asc' || req.query.sortOrder === 'desc') {
   sortOrder = req.query.sortOrder as 'asc' | 'desc';
  }

  const query: Prisma.MissionParticipantFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortableFields.includes(sortBy)) {
   query.orderBy = {
    employee: { user: { [sortBy]: sortOrder } },
   };
  } else {
   query.orderBy = {
    id: sortOrder,
   };
  }

  const total: number = await prisma.missionParticipant.count({
   where: whereQuery,
  });

  const items: IMissionParticipant[] = (await prisma.missionParticipant.findMany(query)) as IMissionParticipant[];

  const serializedItems = MissionParticipantSerializer.serializeArrayForList(items);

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

 // Retrieve all employees available for adding participants to a mission
 async requirements(req: Request): Promise<{ employees: object[] }> {
  const missionId = Number(req.params.missionId);

  const employees = await prisma.employee.findMany({
   where: {
    missionParticipants: {
     none: {
      mission: {
       id: missionId,
      },
     },
    },
   },
   select: {
    id: true,
    uuid: true,
    jobTitle: true,
    organizationUnit: {
     select: {
      id: true,
      uuid: true,
      name: true,
      abbreviation: true,
     },
    },
    user: {
     select: {
      id: true,
      uuid: true,
      name: true,
      email: true,
      phone: true,
     },
    },
   },
  });

  const formattedEmployees = employees.map(employee => ({
   id: employee.id,
   uuid: employee.uuid,
   name: employee.user.name,
   email: employee.user?.email || null,
   phone: employee.user?.phone || null,
  }));

  await prisma.$disconnect();
  return { employees: formattedEmployees };
 }

 // Retrieve a single mission by ID
 async find(id: number): Promise<object> {
  const missionParticipant = await prisma.missionParticipant.findFirstOrThrow({
   where: { id },
   include: {
    employee: {
     include: {
      user: true,
     },
    },
   },
  });

  await prisma.$disconnect();
  return MissionParticipantSerializer.serialize(missionParticipant);
 }

 // Add participants to a mission
 async create(req: Request): Promise<void> {
  const missionId = req.params.missionId;
  const body = matchedData(req);
  const items = body.items as Array<{ uuid: string; mission_fee: number }>;

  await prisma.$transaction(async tx => {
   const mission = await tx.mission.findUniqueOrThrow({ where: { id: Number(missionId) } });

   for (const item of items) {
    await tx.missionParticipant.upsert({
     where: {
      missionUuid_employeeUuid: {
       missionUuid: mission.uuid,
       employeeUuid: item.uuid,
      },
     },
     update: {
      missionFee: item.mission_fee,
     },
     create: {
      missionUuid: mission.uuid,
      employeeUuid: item.uuid,
      missionFee: item.mission_fee,
     },
    });
   }
  });
  await prisma.$disconnect();
 }

 // Update a single participant's mission fee
 async update(missionParticipantId: number, req: Request): Promise<void> {
  const body = matchedData(req);
  const { mission_fee } = body;

  await prisma.missionParticipant.update({
   where: {
    id: missionParticipantId,
   },
   data: {
    missionFee: mission_fee,
   },
  });

  await prisma.$disconnect();
 }

 // Remove participants from mission
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.missionParticipant.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
