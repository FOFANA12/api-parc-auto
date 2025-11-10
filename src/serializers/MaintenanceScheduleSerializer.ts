import { formatDateTime, Locale } from '@helpers/CommonHelper';
import { IMaintenanceSchedule } from '@interfaces/maintenanceScheduleInterface';
import { Request } from 'express';
import moment from 'moment';

const dateFormatOptions: Intl.DateTimeFormatOptions = {
 year: 'numeric',
 month: 'short',
 day: '2-digit',
};

export class MaintenanceScheduleSerializer {
 // Serialize a single maintenance schedule for viewing
 static serializeForView(entity: IMaintenanceSchedule, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   reference: entity.reference,
   vehicle: entity.vehicle.licensePlate,
   maintenance_type: entity.maintenanceType.name,
   status: Boolean(entity.status),
   renew_frequency: entity.renewFrequency,
   last_maintenance_date: entity.lastMaintenanceDate
    ? formatDateTime(entity.lastMaintenanceDate, currentLocale, dateFormatOptions)
    : null,
   next_maintenance_date: entity.nextMaintenanceDate
    ? formatDateTime(entity.nextMaintenanceDate, currentLocale, dateFormatOptions)
    : null,
   alert_threshold: entity.alertThreshold,
   last_alert_date: entity.lastAlertDate
    ? formatDateTime(entity.lastAlertDate, currentLocale, dateFormatOptions)
    : null,
   next_alert_date: entity.nextAlertDate
    ? formatDateTime(entity.nextAlertDate, currentLocale, dateFormatOptions)
    : null,
  };
 }

 // Serialize a single maintenance schedule for editing
 static serializeForEdit(entity: IMaintenanceSchedule): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   reference: entity.reference,
   vehicle: entity.vehicleUuid,
   maintenance_type: entity.maintenanceTypeUuid,
   status: Boolean(entity.status),
   renew_frequency: entity.renewFrequency,
   last_maintenance_date: entity.lastMaintenanceDate ? moment(entity.lastMaintenanceDate).format('YYYY-MM-DD') : null,
   next_maintenance_date: entity.nextMaintenanceDate ? moment(entity.nextMaintenanceDate).format('YYYY-MM-DD') : null,
   alert_threshold: entity.alertThreshold,
   last_alert_date: entity.lastAlertDate ? moment(entity.lastAlertDate).format('YYYY-MM-DD') : null,
   next_alert_date: entity.nextAlertDate ? moment(entity.nextAlertDate).format('YYYY-MM-DD') : null,
  };
 }

 // Serialize an array of maintenance schedules for listing
 static serializeArray(entities: IMaintenanceSchedule[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   reference: entity.reference,
   vehicle: entity.vehicle.licensePlate,
   maintenanceType: entity.maintenanceType.name,
   status: Boolean(entity.status),
   renewFrequency: entity.renewFrequency,
   lastMaintenanceDate: entity.lastMaintenanceDate
    ? formatDateTime(entity.lastMaintenanceDate, currentLocale, dateFormatOptions)
    : null,
   nextMaintenanceDate: entity.nextMaintenanceDate
    ? formatDateTime(entity.nextMaintenanceDate, currentLocale, dateFormatOptions)
    : null,
   alertThreshold: entity.alertThreshold,
  }));
 }
}
