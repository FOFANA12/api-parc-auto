export interface IMaintenanceSchedule {
 id: number;
 uuid: string;
 reference?: string | null;
 vehicleUuid: string;
 vehicle: {
  id: number;
  uuid: string;
  vin?: string | null;
  licensePlate: string;
 };
 maintenanceTypeUuid: string;
 maintenanceType: {
  uuid: string;
  name: string;
 };
 status: boolean;
 renewFrequency: number;
 lastMaintenanceDate?: Date | null;
 nextMaintenanceDate?: Date | null;
 alertThreshold: number;
 lastAlertDate?: Date | null;
 nextAlertDate?: Date | null;
 createdAt: Date;
 updatedAt: Date;
 createdBy?: string | null;
 updatedBy?: string | null;
}
