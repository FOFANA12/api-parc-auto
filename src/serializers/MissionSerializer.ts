import { Request } from 'express';
import { IMission } from '@interfaces/missionInterface';
import { formatDateTime, Locale } from '@helpers/CommonHelper';
import moment from 'moment';
import { getMissionStatusByLang, getMissionTypeByLang } from '@settings/static-data';

const dateFormatOptions: Intl.DateTimeFormatOptions = {
 year: 'numeric',
 month: 'short',
 day: '2-digit',
};

export class MissionSerializer {
 // Serialize a single mission for viewing
 static serializeForView(entity: IMission, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   objective: entity.objective,
   description: entity.description,
   start_date: formatDateTime(entity.startDate, currentLocale, dateFormatOptions),
   end_date: formatDateTime(entity.endDate, currentLocale, dateFormatOptions),
   days: entity.days,
   organization_unit: entity.organizationUnit.abbreviation,
   chief: entity.chief.user.name,
   mission_type: getMissionTypeByLang(entity.missionType, currentLocale),
   region: entity.region ? entity.region.name : null,
   department: entity.department ? entity.department.name : null,
   municipality: entity.municipality ? entity.municipality.name : null,
   country: entity.country || null,
   status: getMissionStatusByLang(entity.status, currentLocale),
   isArchived: Boolean(entity.isArchived),
   createdAt: formatDateTime(entity.createdAt, currentLocale, dateFormatOptions),
   participants: entity.missionParticipants?.map(participant => ({
    uuid: participant.employee.uuid,
    name: participant.employee.user.name,
   })),
   vehicles: entity.missionVehicles?.map(vehicle => ({
    licensePlate: vehicle.vehicle.licensePlate,
    vin: vehicle.vehicle.vin,
   })),
   fuels: entity.missionFuels?.map(fuel => ({
    name: fuel.fuelType.name,
    quantity: fuel.quantity,
    unitPrice: fuel.unitPrice,
   })),
  };
 }

 // Serialize a single mission for editing
 static serializeForEdit(entity: IMission, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   objective: entity.objective,
   description: entity.description,
   start_date: moment(entity.startDate).format('YYYY-MM-DD'),
   end_date: moment(entity.endDate).format('YYYY-MM-DD'),
   days: entity.days,
   organization_unit: entity.organizationUnitUuid,
   chiefUuid: entity.chiefUuid,
   mission_type: entity.missionType,
   region: entity.regionUuid || null,
   department: entity.departmentUuid || null,
   municipality: entity.municipalityUuid || null,
   country: entity.country || null,
   status: getMissionStatusByLang(entity.status, currentLocale),
   organizationUnitUuid: entity.organizationUnitUuid,
   chief: entity.chiefUuid,
   isArchived: Boolean(entity.isArchived),
   missionParticipants: entity.missionParticipants?.map(participant => ({
    uuid: participant.employeeUuid,
    name: participant.employee.user.name,
   })),
   missionVehicles: entity.missionVehicles?.map(vehicle => ({
    uuid: vehicle.vehicleUuid,
    licensePlate: vehicle.vehicle.licensePlate,
    vin: vehicle.vehicle.vin,
   })),
   missionFuels: entity.missionFuels?.map(fuel => ({
    uuid: fuel.fuelTypeUuid,
    name: fuel.fuelType.name,
    quantity: fuel.quantity,
    unitPrice: fuel.unitPrice,
   })),
  };
 }

 // Serialize an array of missions for listing
 static serializeArray(entities: IMission[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   objective: entity.objective,
   createdAt: formatDateTime(entity.createdAt, currentLocale, dateFormatOptions),
   startDate: formatDateTime(entity.startDate, currentLocale, dateFormatOptions),
   endDate: formatDateTime(entity.endDate, currentLocale, dateFormatOptions),
   days: entity.days,
   chief: entity.chief.user.name,
   missionType: getMissionTypeByLang(entity.missionType, currentLocale)?.name,
   status: getMissionStatusByLang(entity.status, currentLocale),
   organizationUnit: entity.organizationUnit.abbreviation,
   isArchived: Boolean(entity.isArchived),
  }));
 }
}
