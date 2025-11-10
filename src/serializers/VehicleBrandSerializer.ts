import { IVehicleBrand } from '@interfaces/vehicleBrandInterface';

export const VehicleBrandSerializer = {
 // Serialization for edit or view
 serialize(entity: IVehicleBrand): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: entity.status,
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: IVehicleBrand[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: Boolean(entity.status),
  }));
 },
};
