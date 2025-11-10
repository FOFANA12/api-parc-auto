import { ISupplier } from '@interfaces/supplierInterface';

export const SupplierSerializer = {
 // Serialization for edit or view
 serialize(entity: ISupplier): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   tax_id: entity.taxId,
   email: entity.email,
   phone: entity.phone,
   address: entity.address,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: ISupplier[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   taxId: entity.taxId,
   email: entity.email,
   phone: entity.phone,
   status: Boolean(entity.status),
  }));
 },
};