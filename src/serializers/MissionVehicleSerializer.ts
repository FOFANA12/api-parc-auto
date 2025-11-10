import { IMissionVehicle } from '@interfaces/missionVehicleInterfaces';

export const MissionVehicleSerializer = {
 serializeArrayForList(entities: IMissionVehicle[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   vin: entity.vehicle.vin,
   licensePlate: entity.vehicle.licensePlate,
   brand: entity.vehicle.brand.name,
   model: entity.vehicle.model.name,
  }));
 },
};
