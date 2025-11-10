export interface IDocument {
 id: number;
 uuid: string;
 title: string;
 vehicleUuid?: string | null;
 vehicle?: {
  licensePlate: string;
  vin?: string | null;
 } | null;
 documentTypeUuid: string;
 documentType: {
  uuid: string;
  name: string;
 };
 fileOriginalName?: string | null,
 fileId: string | null,
 issueDate?: Date | null;
 expiryDate?: Date | null;
 alertThreshold?: number | null;
 status: boolean;
 notes?: string | null;
 createdAt: Date;
 updatedAt: Date;
 createdBy?: string | null;
 updatedBy?: string | null;
}
