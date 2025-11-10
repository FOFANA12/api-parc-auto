import { IVehicleModel } from '@interfaces/vehicleModelInterface';

export const VehicleModelSerializer = {
 // General serialization for detailed views (find/show)
 async serializeForView(entity: IVehicleModel): Promise<object> {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   brand: entity.brand ? entity.brand.name : null,
   status: Boolean(entity.status),
  };
 },

 // Serialization for the edit view (returns minimal data with brand UUID)
 async serializeForEdit(entity: IVehicleModel): Promise<object> {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   brand: entity.brandUuid ? entity.brandUuid : null,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the table view
 serializeArrayForList(entities: IVehicleModel[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   brand: entity.brand?.name,
   status: Boolean(entity.status),
  }));
 },
};
