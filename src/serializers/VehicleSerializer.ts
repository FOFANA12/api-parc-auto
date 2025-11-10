import { Request } from 'express';
import { formatDateTime, Locale } from '@helpers/CommonHelper';
import moment from 'moment';
import { IVehicle } from '@interfaces/vehicleInterface';
import { getVehicleStatusByLang } from '@settings/static-data';

const option: Intl.DateTimeFormatOptions = {
 year: 'numeric',
 month: 'short',
 day: '2-digit',
 hour: undefined,
 minute: undefined,
 hour12: false,
};

const { BACK_URL } = process.env;

export function mapMimeTypeToLabel(mimeType: string | null | undefined): string {
 if (!mimeType) return '-';

 const map: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/msword': 'DOC',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'application/vnd.ms-excel': 'XLS',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
 };

 return map[mimeType] || mimeType;
}

export const VehicleSerializer = {
 // General serialization for detailed views (find/show)
 async serializeForView(entity: IVehicle, req: Request): Promise<object> {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';
  const attachments =
   entity.vehicleAttachments?.map(file => ({
    id: file.id,
    uuid: file.uuid,
    file_name: file.fileName,
    mime_type: mapMimeTypeToLabel(file.mimeType),
    size: file.size,
    uploaded_at: formatDateTime(file.uploadedAt, currentLocale),
    uploaded_by: file.uploadedBy,
    download_url: `${BACK_URL}/vehicle-files/${file.id}/download`,
   })) ?? [];

  return {
   id: entity.id,
   uuid: entity.uuid,
   brand: entity.brand.name,
   model: entity.model.name,
   fuel_type: entity.fuelType.name,
   vehicle_type: entity.vehicleType?.name,
   funding_source: entity.fundingSource?.name,
   year: entity.year,
   state: {
    name: entity.state.name,
    color: entity.state.colorCode,
   },
   license_plate: entity.licensePlate,
   vin: entity.vin,
   mileage: entity.mileage,
   acquisition_date: entity.acquisitionDate ? formatDateTime(entity.acquisitionDate, currentLocale, option) : null,
   status: getVehicleStatusByLang(entity.status, currentLocale),
   supplier: entity.supplier?.name,
   organization_unit: entity.organizationUnit ? entity.organizationUnit.abbreviation : null,
   created_at: entity.createdAt,
   updated_at: entity.updatedAt,
   created_by: entity.createdBy,
   updated_by: entity.updatedBy,
   attachments,
  };
 },

 // Serialization for the edit view (returns minimal data for editing)
 async serializeForEdit(entity: IVehicle): Promise<object> {
  const attachments =
   entity.vehicleAttachments?.map(file => ({
    id: file.id,
    uuid: file.uuid,
    file_name: file.fileName,
    mime_type: mapMimeTypeToLabel(file.mimeType),
    size: file.size,
    uploaded_at: moment(file.uploadedAt).format('YYYY-MM-DD HH:mm'),
    uploaded_by: file.uploadedBy,
    download_url: `${BACK_URL}/vehicle-files/${file.id}/download`,
   })) ?? [];

  return {
   id: entity.id,
   uuid: entity.uuid,
   brand: entity.brandUuid,
   model: entity.modelUuid,
   fuel_type: entity.fuelTypeUuid,
   vehicle_type: entity.vehicleTypeUuid,
   funding_source: entity.fundingSourceUuid,
   year: entity.year,
   state: entity.stateUuid,
   license_plate: entity.licensePlate,
   vin: entity.vin,
   mileage: entity.mileage,
   acquisition_date: entity.acquisitionDate ? moment(entity.acquisitionDate).format('YYYY-MM-DD') : null,
   status: entity.status,
   supplier: entity.supplierUuid,
   technical_sheet: null,
   organization_unit: entity.organizationUnitUuid,
   attachments,
  };
 },

 // Simplified serialization for the table view
 serializeArrayForList(entities: IVehicle[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   brand: entity.brand.name,
   model: entity.model.name,
   supplier: entity.supplier?.name,
   state: {
    name: entity.state.name,
    color: entity.state.colorCode,
   },
   license_plate: entity.licensePlate,
   vin: entity.vin,
   status: getVehicleStatusByLang(entity.status, currentLocale),
   organization_unit: entity.organizationUnit?.abbreviation,
  }));
 },
};
