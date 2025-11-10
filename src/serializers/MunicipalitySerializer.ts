import { IMunicipality } from '@interfaces/municipalityInterface';

export const MunicipalitySerializer = {
 // General serialization for detailed views (find/show)
 async serializeForView(entity: IMunicipality): Promise<object> {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   longitude: entity.longitude,
   latitude: entity.latitude,
   department: entity.department.name,
   region: entity.region.name,
   status: Boolean(entity.status),
  };
 },

 // Serialization for the edit view (returns minimal data with brand UUID)
 async serializeForEdit(entity: IMunicipality): Promise<object> {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   longitude: entity.longitude,
   latitude: entity.latitude,
   department: entity.departmentUuid,
   region: entity.regionUuid,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the table view
 serializeArrayForList(entities: IMunicipality[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   longitude: entity.longitude,
   latitude: entity.latitude,
   department: entity.department.name,
   region: entity.region.name,
   status: Boolean(entity.status),
  }));
 },
};
