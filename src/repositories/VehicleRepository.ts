import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IVehicle } from '@interfaces/vehicleInterface';
import { VehicleSerializer } from '@serializers/VehicleSerializer';
import { Prisma, VehicleStatus } from '@prisma/client';
import { vehicleStatuses } from '@settings/static-data';
import path from 'path';
import { v4 as uuid } from 'uuid';
import { UploadedFile } from 'express-fileupload';
import { deleteFile, uploadFile } from '@helpers/CommonHelper';

const { DEFAULT_UPLOAD_FOLDER } = process.env;

export class VehicleRepository {
 // List all vehicles with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.VehicleWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'license_plate', 'vin', 'brand', 'model', 'supplier', 'fuelType', 'mileage', 'year'];

  const selectColumns: Prisma.VehicleSelect = {
   id: true,
   uuid: true,
   licensePlate: true,
   vin: true,
   mileage: true,
   year: true,
   status: true,
   brand: { select: { name: true } },
   model: { select: { name: true } },
   state: { select: { name: true, colorCode: true } },
   fuelType: { select: { name: true } },
   supplier: { select: { name: true } },
   organizationUnit: { select: { name: true, abbreviation: true } },
  };

  if (searchTerm) {
   const searchAsNumber = Number(searchTerm);
   if (!isNaN(searchAsNumber)) {
    whereQuery = {
     OR: [{ mileage: searchAsNumber }, { year: searchAsNumber }],
    };
   } else {
    whereQuery = {
     OR: [
      { licensePlate: { contains: searchTerm, mode: 'insensitive' } },
      { vin: { contains: searchTerm, mode: 'insensitive' } },
      { brand: { name: { contains: searchTerm, mode: 'insensitive' } } },
      { model: { name: { contains: searchTerm, mode: 'insensitive' } } },
      { fuelType: { name: { contains: searchTerm, mode: 'insensitive' } } },
     ],
    };
   }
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

  const query: Prisma.VehicleFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'brand') {
    query.orderBy = { brand: { name: sortOrder } };
   } else if (sortBy === 'model') {
    query.orderBy = { model: { name: sortOrder } };
   } else if (sortBy === 'fuelType') {
    query.orderBy = { fuelType: { name: sortOrder } };
   } else if (sortBy === 'license_plate') {
    query.orderBy = { licensePlate: sortOrder };
   }
   if (sortBy === 'organization_unit') {
    query.orderBy = {
     organizationUnit: { name: sortOrder },
    };
   } else if (sortBy === 'supplier') {
    query.orderBy = {
     supplier: { name: sortOrder },
    };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.vehicle.count({ where: whereQuery });
  const items: IVehicle[] = (await prisma.vehicle.findMany(query)) as unknown as IVehicle[];
  const serializedItems = VehicleSerializer.serializeArrayForList(items, req);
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

 // Retrieve necessary requirements for creating or editing a vehicle
 async requirements(): Promise<{
  brands: object[];
  fuel_types: object[];
  vehicle_types: object[];
  funding_sources: object[];
  statuses: object[];
  organization_units: object[];
  states: object[];
  suppliers: object[];
 }> {
  const vehicleBrands = await prisma.vehicleBrand.findMany({
   where: { status: true },
   select: {
    id: true,
    uuid: true,
    name: true,
    models: { where: { status: true }, select: { id: true, uuid: true, brandUuid: true, name: true } },
   },
  });

  const fuelTypes = await prisma.fuelType.findMany({
   select: { id: true, uuid: true, name: true },
  });

  const vehicleTypes = await prisma.vehicleType.findMany({
   select: { id: true, uuid: true, name: true },
  });

  const fundingSources = await prisma.fundingSource.findMany({
   select: { id: true, uuid: true, name: true },
  });

  const states = await prisma.vehicleState.findMany({
   where: { status: true },
   select: { uuid: true, name: true, colorCode: true },
  });
  const suppliers = await prisma.supplier.findMany({ where: { status: true }, select: { uuid: true, name: true } });
  const organizationUnits = await prisma.organizationUnit.findMany({
   where: { status: true },
   select: { id: true, uuid: true, name: true, abbreviation: true },
  });

  return {
   brands: vehicleBrands,
   states,
   suppliers,
   organization_units: organizationUnits,
   fuel_types: fuelTypes,
   vehicle_types: vehicleTypes,
   funding_sources: fundingSources,
   statuses: vehicleStatuses,
  };
 }

 // Retrieve a single vehicle by ID
 async find(id: number, mode: string, req: Request): Promise<object> {
  const vehicle = await prisma.vehicle.findFirstOrThrow({
   where: { id },
   include: {
    brand: true,
    model: true,
    fuelType: true,
    vehicleType: true,
    fundingSource: true,
    state: true,
    supplier: true,
    organizationUnit: true,
    vehicleAttachments: true,
   },
  });

  const serializedVehicle =
   mode === 'edit'
    ? await VehicleSerializer.serializeForEdit(vehicle)
    : await VehicleSerializer.serializeForView(vehicle, req);

  await prisma.$disconnect();
  return serializedVehicle;
 }

 // Create a new vehicle
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const licensePlate = body.license_plate as string;
  const vin = body.vin as string;
  const mileage = Number(body.mileage as number);
  const year = Number(body.year as number);
  const acquisitionDate = body.acquisition_date ? new Date(body.acquisition_date).toISOString() : null;
  const brandUuid = body.brand as string;
  const modelUuid = body.model as string;
  const fuelTypeUuid = body.fuel_type as string;
  const vehicleTypeUuid = body.vehicle_type as string;
  const fundingSourceUuid = body.funding_source as string;
  const stateUuid = body.state as string;
  const supplierUuid = body.supplier as string;
  const organizationUnitUuid = body.organization_unit as string;
  const status = body.status as VehicleStatus;

  const data = {
   licensePlate,
   vin,
   mileage,
   year,
   acquisitionDate,
   status,
   brandUuid,
   modelUuid,
   fuelTypeUuid,
   vehicleTypeUuid,
   fundingSourceUuid,
   stateUuid,
   supplierUuid,
   organizationUnitUuid,
   createdBy: req.user?.uuid,
   updatedBy: req.user?.uuid,
  };

  const vehicle = await prisma.vehicle.create({
   data,
   include: {
    brand: true,
    model: true,
    state: true,
    supplier: true,
    fuelType: true,
    vehicleType: true,
    fundingSource: true,
    organizationUnit: true,
   },
  });

  const serializedVehicle = await VehicleSerializer.serializeForView(vehicle, req);
  return serializedVehicle;
 }

 // Update an existing vehicle
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const licensePlate = body.license_plate as string;
  const vin = body.vin as string;
  const mileage = Number(body.mileage as number);
  const year = Number(body.year as number);
  const acquisitionDate = body.acquisition_date ? new Date(body.acquisition_date).toISOString() : null;
  const status = req.body.status;
  const brandUuid = body.brand as string;
  const modelUuid = body.model as string;
  const fuelTypeUuid = body.fuel_type as string;
  const vehicleTypeUuid = body.vehicle_type as string;
  const fundingSourceUuid = body.funding_source as string;
  const supplierUuid = body.supplier as string;
  const stateUuid = body.state as string;
  const organizationUnitUuid = body.organization_unit as string;

  const data = {
   licensePlate,
   vin,
   mileage,
   year,
   acquisitionDate,
   status,
   brandUuid,
   modelUuid,
   fuelTypeUuid,
   vehicleTypeUuid,
   fundingSourceUuid,
   stateUuid,
   supplierUuid,
   organizationUnitUuid,
   createdBy: req.user?.uuid,
   updatedBy: req.user?.uuid,
  };

  const vehicle = await prisma.vehicle.update({
   where: { id },
   data,
   include: {
    brand: true,
    model: true,
    state: true,
    supplier: true,
    fuelType: true,
    vehicleType: true,
    fundingSource: true,
    organizationUnit: true,
   },
  });

  const serializedVehicle = await VehicleSerializer.serializeForView(vehicle, req);
  return serializedVehicle;
 }

 async addFile(vehicleId: number, req: Request): Promise<void> {
  const file = req.files?.file as UploadedFile;
  const uploadedBy = req.user?.uuid;

  if (!file) {
   throw new Error('Aucun fichier trouvé dans le champ "attachment".');
  }

  if (!vehicleId) {
   throw new Error('Le champ "vehicle id" est requis.');
  }

  // Attach a single file to an equipment.
  const vehicle = await prisma.vehicle.findUniqueOrThrow({
   where: { id: vehicleId },
   select: { uuid: true },
  });

  const ext = path.extname(file.name);
  const fileId = `${uuid()}${ext}`;

  try {
   await uploadFile(file, fileId, DEFAULT_UPLOAD_FOLDER);

   await prisma.vehicleAttachment.create({
    data: {
     vehicleUuid: vehicle.uuid,
     fileId,
     fileName: file.name,
     mimeType: file.mimetype,
     size: file.size,
     uploadedBy,
    },
   });
  } catch (err) {
   console.error('Erreur lors de l’upload de la pièce jointe :', err);
   throw new Error('Échec de l’enregistrement de la pièce jointe.');
  }
 }

 // Delete multiple vehicles
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  const vehicles = await prisma.vehicle.findMany({
   where: { id: { in: ids } },
   select: { uuid: true, vehicleAttachments: { select: { fileId: true } } },
  });

  const allFileIdsToDelete: string[] = [];

  for (const vehicle of vehicles) {
   for (const attachment of vehicle.vehicleAttachments) {
    allFileIdsToDelete.push(attachment.fileId);
   }
  }

  await prisma.$transaction(async tx => {
   await tx.vehicleAttachment.deleteMany({
    where: { vehicleUuid: { in: vehicles.map(e => e.uuid) } },
   });

   await tx.vehicle.deleteMany({
    where: { id: { in: ids } },
   });
  });

  // Suppression des fichiers physiques après la transaction
  for (const fileId of allFileIdsToDelete) {
   try {
    await deleteFile(fileId, DEFAULT_UPLOAD_FOLDER);
   } catch (err) {
    console.warn(`Erreur lors de la suppression du fichier "${fileId}":`, err);
   }
  }
 }

 async deleteFile(id: number): Promise<void> {
  if (!id) {
   throw new Error('Paramètres requis manquants pour la suppression du fichier.');
  }

  const attachment = await prisma.vehicleAttachment.findFirst({
   where: {
    id,
   },
  });

  if (!attachment) {
   throw new Error('Fichier introuvable pour cet équipement.');
  }

  await prisma.$transaction(async tx => {
   await tx.vehicleAttachment.delete({
    where: { id: attachment.id },
   });

   await deleteFile(attachment.fileId, DEFAULT_UPLOAD_FOLDER);
  });
 }

 async bulkInsert(
  vehicles: Array<{
   licensePlate: string;
   vin?: string | null;
   brand: string;
   model: string;
   fuelType: string;
   state: string;
   acquisitionDate?: string | null;
   supplier?: string | null;
   fundingSource?: string | null;
   organization?: string | null;
  }>,
 ): Promise<number> {
  const insertedCount = await prisma.$transaction(async tx => {
   let count = 0;

   for (const vehicle of vehicles) {
    const existingVehicle = await tx.vehicle.findFirst({
     where: {
      OR: [{ licensePlate: vehicle.licensePlate }, ...(vehicle.vin ? [{ vin: vehicle.vin }] : [])],
     },
    });

    if (existingVehicle) {
     continue;
    }

    // Upsert brand
    const brand = await tx.vehicleBrand.upsert({
     where: { name: vehicle.brand },
     update: {},
     create: { name: vehicle.brand },
    });

    const model = await tx.vehicleModel.upsert({
     where: { name: vehicle.model },
     update: {},
     create: {
      name: vehicle.model,
      brandUuid: brand.uuid,
     },
    });

    const fuelType = await tx.fuelType.upsert({
     where: { name: vehicle.fuelType },
     update: {},
     create: {
      name: vehicle.fuelType,
     },
    });

    const state = await tx.vehicleState.upsert({
     where: { name: vehicle.state },
     update: {},
     create: {
      name: vehicle.state,
      colorCode: '#28a745',
     },
    });

    let supplier = null;
    if (vehicle.supplier && vehicle.supplier !== '-') {
     supplier = await tx.supplier.findFirst({
      where: {
       name: {
        equals: vehicle.supplier,
        mode: 'insensitive',
       },
      },
     });
    }

    let fundingSource = null;
    if (vehicle.fundingSource && vehicle.fundingSource !== '-') {
     fundingSource = await tx.fundingSource.upsert({
      where: { name: vehicle.fundingSource },
      update: {},
      create: {
       name: vehicle.fundingSource,
      },
     });
    }

    let organization = null;
    if (vehicle.organization && vehicle.organization !== '-') {
     organization = await tx.organizationUnit.findFirstOrThrow({
      where: {
       name: {
        equals: vehicle.organization,
        mode: 'insensitive',
       },
      },
     });
    }

    // Create vehicle
    const vehicleInsertResult = await tx.vehicle.create({
     data: {
      licensePlate: vehicle.licensePlate,
      vin: vehicle.vin,
      brandUuid: brand.uuid,
      modelUuid: model.uuid,
      fuelTypeUuid: fuelType.uuid,
      stateUuid: state.uuid,
      acquisitionDate: vehicle.acquisitionDate ? new Date(vehicle.acquisitionDate) : null,
      supplierUuid: supplier?.uuid,
      fundingSourceUuid: fundingSource?.uuid,
      organizationUnitUuid: organization?.uuid,
     },
    });

    if (vehicleInsertResult) count++;
   }

   return count;
  });

  return insertedCount;
 }
}
