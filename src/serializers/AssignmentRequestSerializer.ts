import { IAssignmentRequest } from '@interfaces/assignmentRequestInterface';
import { getAssignmentStatusByLang } from '@settings/static-data';
import { Request } from 'express';
import { formatDateTime, Locale } from '@helpers/CommonHelper';
import moment from 'moment';

const option: Intl.DateTimeFormatOptions = {
 year: 'numeric',
 month: 'short',
 day: '2-digit',
 hour: undefined,
 minute: undefined,
 hour12: false,
};

export const AssignmentRequestSerializer = {
 // General serialization for detailed views (find/show)
 serializeForView(entity: IAssignmentRequest, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   reference: entity.reference,
   employee: entity.employee.user.name,
   vehicle: entity.vehicle.licensePlate,
   organization_unit: entity.organizationUnit.abbreviation,
   start_date: entity.startDate ? formatDateTime(entity.startDate, currentLocale, option) : null,
   end_date: entity.endDate ? formatDateTime(entity.endDate, currentLocale, option) : null,
   status: getAssignmentStatusByLang(entity.status, currentLocale),
   reason: entity.reason,
   request_date: formatDateTime(entity.requestDate, currentLocale, option),
   processed_by: entity.processedBy ? entity.processedBy.name : null,
   processed_at: entity.processedAt ? formatDateTime(entity.processedAt, currentLocale, option) : null,
   processed_comments: entity.processedComments,
  };
 },

 // Serialization for the edit view (returns minimal data for editing)
 serializeForEdit(entity: IAssignmentRequest, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   reference: entity.reference,
   employee: entity.employeeUuid,
   vehicle: entity.vehicleUuid,
   organization_unit: entity.organizationUnit.abbreviation,
   start_date: entity.startDate ? moment(entity.startDate).format('YYYY-MM-DD') : null,
   end_date: entity.endDate ? moment(entity.endDate).format('YYYY-MM-DD') : null,
   status: getAssignmentStatusByLang(entity.status, currentLocale),
   reason: entity.reason,
   request_date: entity.requestDate ? moment(entity.requestDate).format('YYYY-MM-DD') : null,

   processed_by: entity.processedBy ? entity.processedBy.name : null,
   processed_at: entity.processedAt ? formatDateTime(entity.processedAt, currentLocale) : null,
   processed_comments: entity.processedComments,
  };
 },

 // Simplified serialization for the table view
 serializeArrayForList(entities: IAssignmentRequest[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   requestDate: formatDateTime(entity.requestDate, currentLocale, option),
   reference: entity.reference,
   vehicle: entity.vehicle.licensePlate,
   employee: entity.employee.user.name,
   organizationUnit: entity.organizationUnit.name,
   status: getAssignmentStatusByLang(entity.status, currentLocale),
  }));
 },
};
