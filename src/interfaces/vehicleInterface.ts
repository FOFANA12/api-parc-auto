export interface IVehicle {
 id: number;
 uuid: string;
 brandUuid: string;
 brand: {
  name: string;
 };
 modelUuid: string;
 model: {
  name: string;
 };
 fuelTypeUuid: string;
 fuelType: {
  name: string;
 };
 vehicleTypeUuid?: string | null;
 vehicleType?: {
  name: string;
 } | null;
 fundingSourceUuid?: string | null;
 fundingSource?: {
  name: string;
 } | null;
 stateUuid: string;
 state: {
  name: string;
  colorCode: string;
 };
 supplierUuid?: string | null;
 supplier?: {
  name: string;
  email?: string | null;
  phone?: string | null;
 } | null;
 organizationUnitUuid?: string | null;
 organizationUnit?: {
  name: string;
  abbreviation: string;
 } | null;
 year?: number | null;
 licensePlate: string;
 vin?: string | null;
 mileage?: number | null;
 acquisitionDate?: Date | null;
 status: string;
 createdAt: Date;
 updatedAt: Date;
 createdBy?: string | null;
 updatedBy?: string | null;
 vehicleAttachments?: VehicleAttachment[];
}

export interface VehicleAttachment {
 id: number;
 uuid: string;
 fileName: string;
 mimeType?: string | null;
 size?: number | null;
 uploadedAt: Date;
 uploadedBy?: string | null;
}
