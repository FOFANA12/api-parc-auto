import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import xlsx from 'xlsx';
import { UploadedFile } from 'express-fileupload';
import moment from 'moment';
import prisma from '@settings/prisma';

const MAX_LENGTHS = {
 licensePlate: 20,
 vin: 17,
 brand: 50,
 model: 50,
 fuelType: 50,
 state: 50,
 supplier: 100,
 fundingSource: 100,
 organization: 100,
};

interface ValidVehicleRow {
 licensePlate: string;
 vin: string;
 brand: string;
 model: string;
 fuelType: string;
 state: string;
 supplier: string;
 acquisitionDate?: string | null;
 fundingSource?: string;
 organization?: string | null;
}

const parseExcelDateToISO = (value: any): string | null => {
 if (!value) return null;
 if (typeof value === 'number') {
  return moment('1899-12-30').add(value, 'days').format('YYYY-MM-DD');
 }
 const parsed = moment(value, ['DD/MM/YYYY', 'DD-MM-YYYY'], true);
 return parsed.isValid() ? parsed.format('YYYY-MM-DD') : null;
};

export const validateImportVehicleExcel = async (req: Request, res: Response, next: NextFunction) => {
 try {
  const uploadedFile = req.files?.file as UploadedFile;
  if (!uploadedFile) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
    upload_file_error: req.i18n.t('vehicle:validation.import_data.imported_file.required'),
   });
  }

  const fileExtension = uploadedFile.name.split('.').pop()?.toLowerCase();
  const ALLOWED_FORMATS = ['xls', 'xlsx', 'csv'];
  if (!fileExtension || !ALLOWED_FORMATS.includes(fileExtension)) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
    upload_file_error: req.i18n.t('vehicle:validation.import_data.imported_file.invalid_format', {
     format: ALLOWED_FORMATS.join(', '),
    }),
   });
  }

  if (uploadedFile.size > 2 * 1024 * 1024) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
    upload_file_error: req.i18n.t('vehicle:validation.import_data.imported_file.max_size'),
   });
  }

  const workbook = xlsx.read(uploadedFile.data);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 }) as string[][];

  const expectedHeaders = [
   'Immatriculation',
   'Numéro de chassis',
   'Marque',
   'Modèle',
   'Carburant',
   'État',
   'Date Acquisition',
   'Fournisseur',
   'Source Financement',
   'Unité Organisationnelle',
  ];
  const [headers, ...rows] = data;

  const actualHeaders = headers.map(h => h.trim().toLowerCase());
  const expectedLower = expectedHeaders.map(h => h.trim().toLowerCase());

  const isHeaderMismatch =
   actualHeaders.length !== expectedHeaders.length ||
   !expectedLower.every((val, index) => val === actualHeaders[index]);

  if (isHeaderMismatch) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
    upload_file_error: req.i18n.t('vehicle:validation.import_data.invalid_headers', {
     expected: expectedHeaders.join(', '),
    }),
   });
  }

  const validRows: ValidVehicleRow[] = [];

  for (let i = 0; i < rows.length; i++) {
   const [licensePlate, vin, brand, model, fuelType, state, acquisitionDate, supplier, fundingSource, organization] =
    rows[i];

   const rowNum = i + 2;

   //Lisence Plate validation
   if (!licensePlate) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vehicle.license_plate.required', {
      row: rowNum,
     }),
    });
   }

   if (licensePlate.length > MAX_LENGTHS.licensePlate) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vehicle.license_plate.max_length', {
      row: i + 2,
     }),
    });
   }

   const duplicateLisence = validRows.find(r => r.licensePlate === licensePlate);
   if (duplicateLisence) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.license_plate.duplicate', { row: rowNum }),
    });
   }

   //VIN validation
   if (vin && vin !== '-') {
    if (vin.length > MAX_LENGTHS.vin) {
     return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
      upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vehicle.vin.max_length', { row: i + 2 }),
     });
    }

    const duplicateVin = validRows.find(r => r.vin === vin);
    if (duplicateVin) {
     return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
      upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vin.duplicate', { row: rowNum }),
     });
    }
   }

   //Brand validation
   if (!brand) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vehicle.brand.required', { row: rowNum }),
    });
   }

   if (brand.length > MAX_LENGTHS.brand) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vehicle.brand.max_length', { row: i + 2 }),
    });
   }

    // Model validation
   if (!model) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.model.required', { row: rowNum }),
    });
   }

   if (model.length > MAX_LENGTHS.model) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.model.max_length', { row: rowNum }),
    });
   }

   //Fuel Type validation
   if (!fuelType) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vehicle.fuel_type.required', { row: rowNum }),
    });
   }

   if (fuelType.length > MAX_LENGTHS.fuelType) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vehicle.fuel_type.max_length', { row: i + 2 }),
    });
   }

   //State validation
   if (!state) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vehicle.state.required', { row: rowNum }),
    });
   }

   if (state.length > MAX_LENGTHS.state) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.vehicle.state.max_length', { row: i + 2 }),
    });
   }

   // Supplier name validation
   if (supplier && supplier !== '-') {
    if (supplier.length > MAX_LENGTHS.supplier) {
     return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
      upload_file_error: req.i18n.t('vehicle:validation.import_data.row.supplier.name.max_length', { row: rowNum }),
     });
    }

    const existingSupplier = await prisma.supplier.findFirst({
     where: {
      name: {
       equals: supplier,
       mode: 'insensitive',
      },
     },
    });

    if (!existingSupplier) {
     return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
      upload_file_error: req.i18n.t('vehicle:validation.import_data.row.supplier.name.not_exist', { row: rowNum }),
     });
    }
   }

   //// Funding source validation
   if (fundingSource && fundingSource !== '-' && fundingSource.length > MAX_LENGTHS.fundingSource) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
     upload_file_error: req.i18n.t('vehicle:validation.import_data.row.funding_source.max_length', { row: rowNum }),
    });
   }

   //// Organization unit abbreviation validation
   if (organization && organization !== '-') {
    if (organization.length > MAX_LENGTHS.organization) {
     return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
      upload_file_error: req.i18n.t('vehicle:validation.import_data.row.organization_unit.abbreviation.max_length', {
       row: rowNum,
      }),
     });
    }

    const existingOrganization = await prisma.organizationUnit.findFirst({
     where: {
      abbreviation: {
       equals: organization,
       mode: 'insensitive',
      },
     },
    });

    if (!existingOrganization) {
     return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
      upload_file_error: req.i18n.t('vehicle:validation.import_data.row.organization_unit.abbreviation.not_exist', {
       row: rowNum,
      }),
     });
    }
   }

   // Acquisition date validation
   const dateAcquisitionISO = parseExcelDateToISO(acquisitionDate);

   validRows.push({
    licensePlate,
    vin,
    brand,
    model,
    fuelType,
    state,
    acquisitionDate: dateAcquisitionISO,
    supplier,
    fundingSource,
    organization: organization || null,
   });
  }

  req.body.validRows = validRows;
  next();
 } catch (error: any) {
  return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
   upload_file_error: error.message,
  });
 }
};
