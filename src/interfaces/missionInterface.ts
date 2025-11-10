export interface IMission {
 id: number;
 uuid: string;
 objective: string;
 description: string;
 startDate: Date;
 endDate: Date;
 days: number;
 chiefUuid: string;
 chief: {
  id: number;
  uuid: string;
  user: {
   name: string;
  };
  jobTitle: string | null;
 };
 missionType: string;
 regionUuid?: string | null;
 region?: {
  name: string;
 } | null;
 departmentUuid?: string | null;
 department?: {
  name: string;
 } | null;
 municipalityUuid?: string | null;
 municipality?: {
  name: string;
 } | null;
 country?: string | null;
 status: string;
 organizationUnitUuid: string;
 organizationUnit: {
  name: string;
  abbreviation: string;
 };
 isArchived: boolean;
 createdAt: Date;
 updatedAt: Date;
 missionParticipants?: MissionParticipant[];
 missionVehicles?: MissionVehicle[];
 missionFuels?: MissionFuel[];
}

interface MissionParticipant {
 id: number;
 employeeUuid: string;
 employee: {
  id: number;
  uuid: string;
  user: {
   name: string;
  };
  jobTitle: string;
 };
}

interface MissionVehicle {
 id: number;
 vehicleUuid: string;
 vehicle: {
  licensePlate: string;
  vin: string;
 };
}

interface MissionFuel {
 id: number;
 fuelTypeUuid: string;
 fuelType: {
  id: number;
  uuid: string;
  name: string;
 };
 quantity: number;
 unitPrice: number;
}
