import { IMaintenanceType } from '@interfaces/maintenanceTypeInterface';

export const MaintenanceTypeSerializer = {
 // Serialization for edit or view
 serialize(entity: IMaintenanceType): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: entity.status,
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: IMaintenanceType[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: Boolean(entity.status),
  }));
 },
};
