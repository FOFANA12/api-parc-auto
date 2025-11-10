import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IVehicleState } from '@interfaces/vehicleStateInterface';
import { VehicleStateSerializer } from '@serializers/VehicleStateSerializer';

export class VehicleStateRepository {
 // List all equipment states with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.VehicleStateWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name'];

  const selectColumns: Prisma.VehicleStateSelect = {
   id: true,
   uuid: true,
   name: true,
   status: true,
   colorCode: true,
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

  const query: Prisma.VehicleStateFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.vehicleState.count({ where: whereQuery });
  const items: IVehicleState[] = (await prisma.vehicleState.findMany(query)) as IVehicleState[];
  const serializedItems = VehicleStateSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single vehicle state by ID
 async find(id: number): Promise<object> {
  const vehicleState = await prisma.vehicleState.findFirstOrThrow({
   where: { id },
  });

  const serializedEquipmentState = VehicleStateSerializer.serialize(vehicleState);
  await prisma.$disconnect();
  return serializedEquipmentState;
 }

 // Create a new vehicle state
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const colorCode = body.color_code as string;
  const status = !!req.body.status as boolean;

  const vehicleState = await prisma.vehicleState.create({
   data: {
    name,
    colorCode,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return VehicleStateSerializer.serialize(vehicleState);
 }

 // Update an existing vehicle state
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const colorCode = body.color_code as string;
  const status = !!req.body.status as boolean;

  const vehicleState = await prisma.vehicleState.update({
   where: { id },
   data: {
    name,
    colorCode,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return VehicleStateSerializer.serialize(vehicleState);
 }

 // Delete multiple vehicle states
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.vehicleState.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
