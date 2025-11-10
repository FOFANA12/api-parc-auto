import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IVehicleModel } from '@interfaces/vehicleModelInterface';
import { VehicleModelSerializer } from '@serializers/VehicleModelSerializer';
import { Prisma } from '@prisma/client';

export class VehicleModelRepository {
 // List all vehicle models with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.VehicleModelWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'name', 'brand'];

  const selectColumns: Prisma.VehicleModelSelect = {
   id: true,
   uuid: true,
   name: true,
   status: true,
   brand: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { name: { contains: searchTerm, mode: 'insensitive' } },
     { brand: { name: { contains: searchTerm, mode: 'insensitive' } } },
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

  const query: Prisma.VehicleModelFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'brand') {
    query.orderBy = {
     brand: { name: sortOrder },
    };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.vehicleModel.count({ where: whereQuery });
  const items: IVehicleModel[] = (await prisma.vehicleModel.findMany(query)) as IVehicleModel[];
  const serializedItems = VehicleModelSerializer.serializeArrayForList(items);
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

 // Retrieve necessary requirements for creating or editing a vehicle model
 async requirements(): Promise<{ brands: object[] }> {
  const vehicleBrands = await prisma.vehicleBrand.findMany({
   where: { status: true },
   select: { id: true, uuid: true, name: true },
  });
  return { brands: vehicleBrands };
 }

 // Retrieve a single vehicle model by ID
 async find(id: number, mode: string): Promise<object> {
  const vehicleModel = await prisma.vehicleModel.findFirstOrThrow({
   where: { id },
   include: {
    brand: true,
   },
  });

  let serializedVehicleModel;
  if (mode === 'edit') {
   serializedVehicleModel = await VehicleModelSerializer.serializeForEdit(vehicleModel);
  } else {
   serializedVehicleModel = await VehicleModelSerializer.serializeForView(vehicleModel);
  }

  await prisma.$disconnect();
  return serializedVehicleModel;
 }

 // Create a new vehicle model
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const brandUuid = body.brand as string;
  const status = !!req.body.status as boolean;

  const vehicleModel = await prisma.vehicleModel.create({
   data: {
    name,
    brandUuid,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
   include: {
    brand: true,
   },
  });

  const serializedVehicleModel = await VehicleModelSerializer.serializeForView(vehicleModel);
  await prisma.$disconnect();
  return serializedVehicleModel;
 }

 // Update an existing vehicle model
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const brandUuid = body.brand as string;
  const status = !!req.body.status as boolean;

  const vehicleModel = await prisma.vehicleModel.update({
   where: { id },
   data: {
    name,
    brandUuid,
    status,
    updatedBy: req.user?.uuid,
   },
   include: {
    brand: true,
   },
  });

  const serializedVehicleModel = await VehicleModelSerializer.serializeForView(vehicleModel);
  await prisma.$disconnect();
  return serializedVehicleModel;
 }

 // Delete multiple vehicle models
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.vehicleModel.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
