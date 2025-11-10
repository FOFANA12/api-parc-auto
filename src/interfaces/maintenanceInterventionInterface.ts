export interface IMaintenanceIntervention {
 id: number;
 uuid: string;
 reference?: string | null;
 maintenanceScheduleUuid?: string | null;
 maintenanceSchedule?: {
  id: number;
  uuid: string;
  reference: string | null;
 } | null;
 vehicleUuid: string;
 vehicle: {
  id: number;
  uuid: string;
  vin?: string | null;
  licensePlate: string;
 };
 maintenanceTypeUuid: string;
 maintenanceType: {
  id: number;
  uuid: string;
  name: string;
 };
 maintenanceDate: Date;
 description?: string | null;
 createdAt: Date;
 updatedAt: Date;
 createdBy?: string | null;
 updatedBy?: string | null;
}
