import { IDocumentType } from '@interfaces/documentTypeInterface';

export const DocumentTypeSerializer = {
 // Serialization for edit or view
 serialize(entity: IDocumentType): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: entity.status,
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: IDocumentType[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: Boolean(entity.status),
  }));
 },
};
