import { IOrganizationUnit } from '@interfaces/organizationUnitInterface';

export const OrganizationUnitSerializer = {
 // General serialization for detailed views (find/show)
 async serializeForView(entity: IOrganizationUnit): Promise<object> {
  return {
   id: entity.id,
   uuid: entity.uuid,
   abbreviation: entity.abbreviation,
   name: entity.name,
   parent: entity.parent ? entity.parent.name : null,
   region: entity.region ? entity.region.name : null,
   department: entity.department ? entity.department.name : null,
   municipality: entity.municipality ? entity.municipality.name : null,
   status: Boolean(entity.status),
  };
 },

 // Serialization for the edit view (returns minimal data with parent and children UUIDs)
 async serializeForEdit(entity: IOrganizationUnit): Promise<object> {
  return {
   id: entity.id,
   uuid: entity.uuid,
   abbreviation: entity.abbreviation,
   name: entity.name,
   parent: entity.parentUuid ? entity.parentUuid : null,
   region: entity.regionUuid,
   department: entity.departmentUuid,
   municipality: entity.municipalityUuid,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the table view
 serializeArrayForList(entities: IOrganizationUnit[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   abbreviation: entity.abbreviation,
   name: entity.name,
   parent: entity.parent?.name,
   status: Boolean(entity.status),
  }));
 },
};
