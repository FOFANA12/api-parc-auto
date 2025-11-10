export interface IAssignmentRequest {
 id: number;
 uuid: string;
 reference?: string | null;
 employeeUuid: string;
 employee: {
  user: {
   name: string;
  };
  jobTitle: string | null;
 };
 vehicleUuid: string;
 vehicle: {
  licensePlate: string;
  vin?: string | null;
 };
 organizationUnitUuid: string;
 organizationUnit: {
  name: string;
  abbreviation: string;
 };
 startDate?: Date | null;
 endDate?: Date | null;
 status: string;
 reason?: string | null;
 requestDate: Date;
 processedByUuid?: string | null;
 processedBy?: {
  name: string;
 } | null;
 processedAt?: Date | null;
 processedComments?: string | null;
 createdAt: Date;
 updatedAt: Date;
 createdBy?: string | null;
 updatedBy?: string | null;
}
