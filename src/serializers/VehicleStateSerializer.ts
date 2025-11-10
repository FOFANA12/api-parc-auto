import { IVehicleState } from '@interfaces/vehicleStateInterface';

export const VehicleStateSerializer = {
 // Serialization for edit or view
 serialize(entity: IVehicleState): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   color_code: entity.colorCode,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: IVehicleState[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   color_code: entity.colorCode,
   status: Boolean(entity.status),
  }));
 },
};
