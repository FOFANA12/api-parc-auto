import { IRegion } from '@interfaces/regionInterface';

export const RegionSerializer = {
 // Serialization for edit or view
 serialize(entity: IRegion): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   latitude: entity.latitude,
   longitude: entity.longitude,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: IRegion[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   latitude: entity.latitude,
   longitude: entity.longitude,
   status: Boolean(entity.status),
  }));
 },
};
