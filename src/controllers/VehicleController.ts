import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { VehicleRepository } from '@repositories/VehicleRepository';
import { createTmpFile, extractSimpleMessage, getFileUrl, Locale } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import * as XLSX from 'xlsx';
import fs from 'fs';

const repository = new VehicleRepository();

const { DEFAULT_UPLOAD_FOLDER, NODE_ENV } = process.env;

export class VehicleController {
 // List all vehicles with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicles: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(vehicles);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve requirements for creating or editing a vehicle
 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single vehicle by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const vehicle: object = await repository.find(id, mode, req);
   res.status(StatusCodes.OK).json({ vehicle });
  } catch (err) {
   next(err);
  }
 }

 // Download document file by ID
 async downloadFile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);

   const vehicleFile = await prisma.vehicleAttachment.findFirst({
    where: { id },
   });

   if (!vehicleFile) {
    res.status(StatusCodes.NOT_FOUND).json({ message: 'File not found.' });
    return;
   }

   const fileUrl = await getFileUrl(
    vehicleFile.fileId,
    DEFAULT_UPLOAD_FOLDER as string,
    `${vehicleFile.fileName}`,
    true,
   );

   if (!fileUrl) {
    res.status(StatusCodes.NOT_FOUND).json({ message: 'File not found on the server.' });
    return;
   }

   if (NODE_ENV === 'development') {
    return res.download(fileUrl, vehicleFile.fileId);
   } else if (NODE_ENV === 'production') {
    return res.redirect(fileUrl);
   } else {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: 'Unsupported environment.' });
    return;
   }
  } catch (error) {
   next(error);
  }
 }

 // Create a new vehicle
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicle: object = await repository.create(req);
   res.status(StatusCodes.OK).json({ vehicle, message: req.i18n.t('vehicle:create_success') });
  } catch (err) {
   console.log(err);
   next(err);
  }
 }

 // Update an existing vehicle
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const vehicle: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ vehicle, message: req.i18n.t('vehicle:update_success') });
  } catch (err) {
   next(err);
  }
 }

 async addFile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicleId = Number(req.params.vehicleId);
   await repository.addFile(vehicleId, req);

   res.status(StatusCodes.OK).json({
    message: req.i18n.t('vehicle:file_uploaded_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 async deleteFile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id = Number(req.params.id);
   await repository.deleteFile(id);

   res.status(StatusCodes.OK).json({
    message: req.i18n.t('vehicle:file_deleted_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more vehicles
 async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   await repository.delete(req);
   res.status(StatusCodes.OK).json({ message: req.i18n.t('common:delete_success') });
  } catch (err: any) {
   const errorMessage = extractSimpleMessage(err.message);

   res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    message: errorMessage || req.i18n.t('common:delete_error'),
   });
  }
 }

 // Export vehicle to an Excel file
 async exportToExcel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

   const vehicles = await prisma.vehicle.findMany({
    orderBy: { id: 'desc' },
    include: {
     brand: true,
     model: true,
     fuelType: true,
     state: true,
     supplier: true,
     fundingSource: true,
     organizationUnit: true,
    },
   });

   if (!vehicles || vehicles.length === 0) {
    res.status(StatusCodes.NOT_FOUND).json({
     message: req.i18n.t('common:no_data_to_export'),
    });
    return;
   }

   const formatted = vehicles.map(vehicle => ({
    Immatriculation: vehicle.licensePlate,
    'Numéro de chassis': vehicle.vin || '-',
    Marque: vehicle.brand?.name || '-',
    Modèle: vehicle.model?.name || '-',
    Carburant: vehicle.fuelType?.name || '-',
    État: vehicle.state?.name || '-',
    'Date Acquisition': vehicle.acquisitionDate
     ? new Date(vehicle.acquisitionDate).toLocaleDateString(currentLocale)
     : '-',
    Fournisseur: vehicle.supplier?.name || '-',
    'Source Financement': vehicle.fundingSource?.name || '-',
    'Unité Organisationnelle': vehicle.organizationUnit?.abbreviation || '-',
   }));

   const worksheet = (XLSX.utils as any).json_to_sheet(formatted);

   const calculateColumnWidths = (data: any[]): { wch: number }[] => {
    const keys = Object.keys(data[0]);
    return keys.map(key => ({
     wch: Math.max(key.length, ...data.map(row => (row[key] ? row[key].toString().length : 0))),
    }));
   };

   worksheet['!cols'] = calculateColumnWidths(formatted);

   const workbook = (XLSX.utils as any).book_new();
   (XLSX.utils as any).book_append_sheet(workbook, worksheet, 'Véhicules');

   const filePath = await createTmpFile(`vehicules-${Date.now()}.xlsx`, 'xlsx');
   XLSX.writeFile(workbook, filePath);

   res.setHeader('Content-Disposition', 'attachment; filename="Vehicules.xlsx"');
   res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

   const fileStream = fs.createReadStream(filePath);
   fileStream.pipe(res);
   fileStream.on('close', () => fs.unlinkSync(filePath));
  } catch (err) {
   next(err);
  }
 }

 // Import vehicle from validated Excel data
 async bulkInsert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicles = req.body.validRows;

   if (!vehicles || vehicles.length === 0) {
    res.status(StatusCodes.BAD_REQUEST).json({
     message: req.i18n.t('vehicle:validation.import_data.no_valid_data'),
    });
   }

   const insertedCount = await repository.bulkInsert(vehicles);

   res.status(StatusCodes.OK).json({
    message: req.i18n.t('vehicle:import_success'),
    insertedCount,
   });
  } catch (error: any) {
   next(error);
  }
 }
}
