import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { IMaintenanceSchedule } from '@interfaces/maintenanceScheduleInterface';
import { MaintenanceScheduleSerializer } from '@serializers/MaintenanceScheduleSerializer';
import { generateMaintenanceScheduleReference } from '@helpers/CommonHelper';

export class MaintenanceScheduleRepository {
 // List all maintenance schedules with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.MaintenanceScheduleWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = [
   'id',
   'vehicle',
   'maintenanceType',
   'renewFrequency',
   'lastMaintenanceDate',
   'nextMaintenanceDate',
   'alertThreshold',
  ];

  const selectColumns: Prisma.MaintenanceScheduleSelect = {
   id: true,
   uuid: true,
   reference: true,
   vehicle: true,
   maintenanceType: { select: { name: true } },
   renewFrequency: true,
   lastMaintenanceDate: true,
   nextMaintenanceDate: true,
   alertThreshold: true,
   status: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { reference: { contains: searchTerm, mode: 'insensitive' } },
     { maintenanceType: { name: { contains: searchTerm, mode: 'insensitive' } } },
     { vehicle: { vin: { contains: searchTerm, mode: 'insensitive' } } },
     { vehicle: { licensePlate: { contains: searchTerm, mode: 'insensitive' } } },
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

  const query: Prisma.MaintenanceScheduleFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'maintenanceType') {
    query.orderBy = {
     maintenanceType: { name: sortOrder },
    };
   } else if (sortBy === 'vehicle') {
    query.orderBy = {
      vehicle: { vin: sortOrder },
    };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.maintenanceSchedule.count({ where: whereQuery });
  const items: IMaintenanceSchedule[] = (await prisma.maintenanceSchedule.findMany(query)) as IMaintenanceSchedule[];

  const serializedItems = MaintenanceScheduleSerializer.serializeArray(items, req);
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

 // Retrieve necessary requirements for creating or editing a maintenance schedule
 async requirements(): Promise<{
  vehicles: object[];
  maintenance_types: object[];
 }> {
  const vehicles = await prisma.vehicle.findMany({
   select: {
    id: true,
     uuid: true,
     vin: true,
     licensePlate: true,
   },
  });

  const maintenanceTypes = await prisma.maintenanceType.findMany({
   select: { id: true, uuid: true, name: true },
  });

  return { vehicles, maintenance_types: maintenanceTypes };
 }

 // Retrieve a single maintenance schedule by ID
 async find(id: number, mode: string, req: Request): Promise<object> {
  const schedule = await prisma.maintenanceSchedule.findFirstOrThrow({
   where: { id },
   include: {
    maintenanceType: true,
    vehicle: true,
   },
  });

  const serializedSchedule =
   mode === 'edit'
    ? MaintenanceScheduleSerializer.serializeForEdit(schedule)
    : MaintenanceScheduleSerializer.serializeForView(schedule, req);

  await prisma.$disconnect();
  return serializedSchedule;
 }

 // Create a new maintenance schedule
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const vehicleUuid = body.vehicle as string;
  const maintenanceTypeUuid = body.maintenance_type as string;
  const renewFrequency = Number(body.renew_frequency as number);
  const lastMaintenanceDate = body.last_maintenance_date ? new Date(body.last_maintenance_date as string) : null;
  const nextMaintenanceDate = body.next_maintenance_date ? new Date(body.next_maintenance_date as string) : null;
  const alertThreshold = Number(body.alert_threshold as number);
  const status = !!req.body.status;

  const createdSchedule = await prisma.maintenanceSchedule.create({
   data: {
    vehicleUuid,
    maintenanceTypeUuid,
    status,
    renewFrequency,
    lastMaintenanceDate,
    nextMaintenanceDate,
    alertThreshold,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  const schedule = await prisma.maintenanceSchedule.update({
   where: { id: createdSchedule.id },
   data: {
    reference: generateMaintenanceScheduleReference(createdSchedule.id),
   },
   include: {
    maintenanceType: true,
    vehicle: true,
   }
  });

  const serializedSchedule = MaintenanceScheduleSerializer.serializeForView(schedule, req);
  await prisma.$disconnect();
  return serializedSchedule;
 }

 // Update an existing maintenance schedule
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const vehicleUuid = body.vehicle as string;
  const maintenanceTypeUuid = body.maintenance_type as string;
  const renewFrequency = Number(body.renew_frequency as number);
  const lastMaintenanceDate = body.last_maintenance_date ? new Date(body.last_maintenance_date as string) : null;
  const nextMaintenanceDate = body.next_maintenance_date ? new Date(body.next_maintenance_date as string) : null;
  const alertThreshold = Number(body.alert_threshold as number);
  const status = !!req.body.status;

  const schedule = await prisma.maintenanceSchedule.update({
   where: { id },
   data: {
    reference: generateMaintenanceScheduleReference(id),
    vehicleUuid,
    maintenanceTypeUuid,
    status,
    renewFrequency,
    lastMaintenanceDate,
    nextMaintenanceDate,
    alertThreshold,
    updatedBy: req.user?.uuid,
   },
   include: {
    maintenanceType: true,
    vehicle: true,
   },
  });

  const serializedSchedule = MaintenanceScheduleSerializer.serializeForView(schedule, req);
  await prisma.$disconnect();
  return serializedSchedule;
 }

 // Delete multiple maintenance schedules
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.maintenanceSchedule.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
