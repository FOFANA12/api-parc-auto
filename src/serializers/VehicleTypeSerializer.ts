import { IVehicleType } from '@interfaces/vehicleTypeInterface';

export const VehicleTypeSerializer = {
 // Serialization for edit or view
 serialize(entity: IVehicleType): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: IVehicleType[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: Boolean(entity.status),
  }));
 },
};
