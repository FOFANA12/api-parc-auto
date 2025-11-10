import { formatDateTime, Locale } from '@helpers/CommonHelper';
import { IMaintenanceIntervention } from '@interfaces/maintenanceInterventionInterface';
import { Request } from 'express';
import moment from 'moment';

const dateFormatOptions: Intl.DateTimeFormatOptions = {
 year: 'numeric',
 month: 'short',
 day: '2-digit',
};

export class MaintenanceInterventionSerializer {
 // Serialize a single maintenance intervention for viewing
 static serializeForView(entity: IMaintenanceIntervention, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   reference: entity.reference,
   maintenance_schedule: entity.maintenanceSchedule?.uuid || null,
   maintenance_type: entity.maintenanceType.name,
   vehicle: entity.vehicle.licensePlate,
   maintenance_date: entity.maintenanceDate
    ? formatDateTime(entity.maintenanceDate, currentLocale, dateFormatOptions)
    : null,
   description: entity.description,
   created_at: entity.createdAt,
   updated_at: entity.updatedAt,
   created_by: entity.createdBy,
   updated_by: entity.updatedBy,
  };
 }

 // Serialize a single maintenance intervention for editing
 static serializeForEdit(entity: IMaintenanceIntervention): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   reference: entity.reference,
   maintenance_schedule: entity.maintenanceScheduleUuid || null,
   maintenance_type: entity.maintenanceTypeUuid,
   vehicle: entity.vehicleUuid,
   maintenance_date: entity.maintenanceDate ? moment(entity.maintenanceDate).format('YYYY-MM-DD') : null,
   description: entity.description,
   created_by: entity.createdBy,
   updated_by: entity.updatedBy,
  };
 }

 // Serialize an array of maintenance interventions for listing
 static serializeArray(entities: IMaintenanceIntervention[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   reference: entity.reference,
   maintenanceSchedule: entity.maintenanceSchedule?.reference,
   maintenanceType: entity.maintenanceType.name,
   vehicle: entity.vehicle.licensePlate,
   maintenanceDate: entity.maintenanceDate
    ? formatDateTime(entity.maintenanceDate, currentLocale, dateFormatOptions)
    : null,
  }));
 }
}
