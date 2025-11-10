import { IFundingSource } from '@interfaces/fundingSourceInterface';

export const FundingSourceSerializer = {
 // Serialization for edit or view
 serialize(entity: IFundingSource): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: IFundingSource[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   status: Boolean(entity.status),
  }));
 },
};
