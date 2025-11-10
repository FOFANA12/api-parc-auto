import { IFuelType } from '@interfaces/fuelTypeInterface';

export const FuelTypeSerializer = {
 // Serialization for edit or view
 serialize(entity: IFuelType): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   unit_price: entity.unitPrice,
   status: entity.status,
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: IFuelType[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   unitPrice: entity.unitPrice,
   status: Boolean(entity.status),
  }));
 },
};
