import { Request } from 'express';
import { getLanguageName, Locale } from '@helpers/CommonHelper';
import { IEmployee } from '@interfaces/employeeInterface';

export const EmployeeSerializer = {
 // General serialization for detailed views (find/show)
 serializeForView(entity: IEmployee, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.user.name,
   email: entity.user.email,
   lang: getLanguageName(entity.user.lang, currentLocale),
   phone: entity.user.phone,
   status: Boolean(entity.user.status),
   job_title: entity.jobTitle,
   organization_unit: entity.organizationUnit?.abbreviation,
   floor: entity.floor,
   office: entity?.office,
   role: entity.user.role ? entity.user.role.name : null,
   can_logged_in: Boolean(entity.canLoggedIn),
  };
 },

 // Serialization for the edit view (returns only the language code)
 serializeForEdit(entity: IEmployee): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.user.name,
   email: entity.user.email,
   lang: entity.user.lang,
   phone: entity.user.phone,
   status: Boolean(entity.user.status),
   job_title: entity?.jobTitle,
   organization_unit: entity.organizationUnitUuid,
   floor: entity?.floor,
   office: entity?.office,
   role: entity.user.roleUuid,
   can_logged_in: Boolean(entity.canLoggedIn),
  };
 },

 // Simplified serialization for the table view
 serializeArrayForList(entities: IEmployee[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.user.name,
   email: entity?.user.email,
   lang: getLanguageName(entity.user.lang, currentLocale),
   phone: entity.user.phone,
   organization_unit: entity.organizationUnit?.abbreviation,
   role: entity.user.role ? entity.user.role.name : null,
   status: Boolean(entity.user.status),
   can_logged_in: Boolean(entity.canLoggedIn),
  }));
 },
};
