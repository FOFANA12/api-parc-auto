import { IDepartment } from '@interfaces/departmentInterface';

export const DepartmentSerializer = {
 // General serialization for detailed views (find/show)
 async serializeForView(entity: IDepartment): Promise<object> {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   longitude: entity.longitude,
   latitude: entity.latitude,
   region: entity.region.name,
   status: Boolean(entity.status),
  };
 },

 // Serialization for the edit view (returns minimal data with brand UUID)
 async serializeForEdit(entity: IDepartment): Promise<object> {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   longitude: entity.longitude,
   latitude: entity.latitude,
   region: entity.regionUuid,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the table view
 serializeArrayForList(entities: IDepartment[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   longitude: entity.longitude,
   latitude: entity.latitude,
   region: entity.region.name,
   status: Boolean(entity.status),
  }));
 },
};
