import { ICostType } from '@interfaces/costTypeInterface';

export const CostTypeSerializer = {
 // Serialization for edit or view
 serialize(entity: ICostType): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: ICostType[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: Boolean(entity.status),
  }));
 },
};
