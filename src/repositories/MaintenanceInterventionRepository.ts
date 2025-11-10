import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { MaintenanceInterventionSerializer } from '@serializers/MaintenanceInterventionSerializer';
import { IMaintenanceIntervention } from '@interfaces/maintenanceInterventionInterface';
import { generateMaintenanceInterventionReference } from '@helpers/CommonHelper';

export class MaintenanceInterventionRepository {
 // List all maintenance interventions with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.MaintenanceInterventionWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'reference', 'maintenanceSchedule', 'maintenanceType', 'vehicle', 'maintenanceDate'];

  const selectColumns: Prisma.MaintenanceInterventionSelect = {
   id: true,
   uuid: true,
   maintenanceType: { select: { name: true } },
   maintenanceScheduleUuid: true,
   maintenanceSchedule: true,
   maintenanceDate: true,
   vehicle: true,
   reference: true,
   createdAt: true,
   updatedAt: true,
  };

  if (searchTerm) {
   whereQuery.OR = [
    { reference: { contains: searchTerm, mode: 'insensitive' } },
    { maintenanceType: { name: { contains: searchTerm, mode: 'insensitive' } } },
    { vehicle: { vin: { contains: searchTerm, mode: 'insensitive' } } },
    { vehicle: { licensePlate: { contains: searchTerm, mode: 'insensitive' } } },
    { maintenanceSchedule: { reference: { contains: searchTerm, mode: 'insensitive' } } },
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

  const query: Prisma.MaintenanceInterventionFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'maintenanceSchedule') {
    query.orderBy = { maintenanceSchedule: { reference: sortOrder } };
   } else if (sortBy === 'maintenanceType') {
    query.orderBy = { maintenanceType: { name: sortOrder } };
   } else if (sortBy === 'vehicle') {
    query.orderBy = { vehicle: { vin: sortOrder } };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.maintenanceIntervention.count({ where: whereQuery });
  const items: IMaintenanceIntervention[] = (await prisma.maintenanceIntervention.findMany(
   query,
  )) as unknown as IMaintenanceIntervention[];

  const serializedItems = MaintenanceInterventionSerializer.serializeArray(items, req);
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

 // Retrieve necessary requirements for creating or editing a maintenance intervention
 async requirements(): Promise<{
  maintenance_schedules: object[];
  maintenance_types: object[];
  vehicles: object[];
 }> {
  const maintenanceSchedules = await prisma.maintenanceSchedule.findMany({
   select: {
    id: true,
    uuid: true,
    reference: true,
    maintenanceTypeUuid: true,
    vehicleUuid: true,
    vehicle: {
     select: {
      id: true,
      uuid: true,
      licensePlate: true,
      vin: true,
      brand: { select: { name: true } },
      model: { select: { name: true } },
     },
    },
   },
  });

  const vehicles = await prisma.vehicle.findMany({
    select: {
     id: true,
     uuid: true,
     licensePlate: true,
     vin: true,
     brand: { select: { name: true } },
     model: { select: { name: true } },
    },
   });

  const maintenanceTypes = await prisma.maintenanceType.findMany({
   select: { id: true, uuid: true, name: true },
  });

  return { vehicles, maintenance_schedules: maintenanceSchedules, maintenance_types: maintenanceTypes };
 }

 // Retrieve a single maintenance intervention by ID
 async find(id: number, mode: string, req: Request): Promise<object> {
  const maintenance = await prisma.maintenanceIntervention.findFirstOrThrow({
   where: { id },
   include: {
    maintenanceType: true,
    vehicle: true,
    maintenanceSchedule: true,
   },
  });

  const serializedMaintenance =
   mode === 'edit'
    ? MaintenanceInterventionSerializer.serializeForEdit(maintenance)
    : MaintenanceInterventionSerializer.serializeForView(maintenance, req);

  await prisma.$disconnect();
  return serializedMaintenance;
 }

 // Create a new maintenance intervention
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const maintenanceScheduleUuid = body.maintenance_schedule as string | null;
  const vehicleUuid = body.vehicle as string;
  const maintenanceTypeUuid = body.maintenance_type as string;
  const maintenanceDate = new Date(body.maintenance_date as string);
  const description = body.description as string | null;

  const result = await prisma.$transaction(async prisma => {
   const createdIntervention = await prisma.maintenanceIntervention.create({
    data: {
     maintenanceScheduleUuid,
     vehicleUuid,
     maintenanceTypeUuid,
     maintenanceDate,
     description,
     createdBy: req.user?.uuid,
     updatedBy: req.user?.uuid,
    },
   });

   const maintenanceIntervention = await prisma.maintenanceIntervention.update({
    where: { id: createdIntervention.id },
    data: {
     reference: generateMaintenanceInterventionReference(createdIntervention.id),
    },
    include: {
     maintenanceType: true,
     vehicle: true,
     maintenanceSchedule: true,
    },
   });

   if (maintenanceScheduleUuid) {
    const maintenanceSchedule = await prisma.maintenanceSchedule.findUnique({
     where: { uuid: maintenanceScheduleUuid },
    });

    if (maintenanceSchedule) {
     const { renewFrequency } = maintenanceSchedule;
     if (renewFrequency && renewFrequency > 0) {
      const nextMaintenanceDate = new Date(maintenanceDate);
      nextMaintenanceDate.setDate(nextMaintenanceDate.getDate() + renewFrequency);

      await prisma.maintenanceSchedule.update({
       where: { uuid: maintenanceScheduleUuid },
       data: {
        nextMaintenanceDate,
       },
      });
     }
    }
   }
   return maintenanceIntervention;
  });

  const serializedIntervention = MaintenanceInterventionSerializer.serializeForView(result, req);
  return serializedIntervention;
 }

 // Update an existing maintenance intervention
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const maintenanceScheduleUuid = body.maintenance_schedule as string | null;
  const vehicleUuid = body.vehicle as string;
  const maintenanceTypeUuid = body.maintenance_type as string;
  const maintenanceDate = new Date(body.maintenance_date as string);
  const description = body.description as string | null;

  const maintenanceIntervention = await prisma.maintenanceIntervention.update({
   where: { id },
   data: {
    reference: generateMaintenanceInterventionReference(id),
    maintenanceScheduleUuid,
    vehicleUuid,
    maintenanceTypeUuid,
    maintenanceDate,
    description,
    updatedBy: req.user?.uuid,
   },
   include: {
    maintenanceType: true,
    vehicle: true,
    maintenanceSchedule: true,
   },
  });

  const serializedIntervention = MaintenanceInterventionSerializer.serializeForView(maintenanceIntervention, req);
  await prisma.$disconnect();
  return serializedIntervention;
 }

 // Delete multiple maintenance interventions
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.maintenanceIntervention.deleteMany({
   where: {
    id: { in: ids },
   },
  });

  await prisma.$disconnect();
 }
}
