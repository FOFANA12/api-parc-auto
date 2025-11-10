import { IMissionFuel } from '@interfaces/missionFuelInterfaces';

export const MissionFuelSerializer = {
 serialize(entity: IMissionFuel): object {
  return {
   id: entity.id,
   fuel_type: entity.fuelType.name,
   quantity: entity.quantity,
   unit_price: entity.unitPrice,
  };
 },

 serializeArrayForList(entities: IMissionFuel[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   fuelType: entity.fuelType.name,
   quantity: entity.quantity,
   unitPrice: entity.unitPrice,
  }));
 },
};
