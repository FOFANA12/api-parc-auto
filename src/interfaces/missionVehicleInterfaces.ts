export interface IMissionVehicle {
 id: number;
 uuid: string;
 missionUuid: string;
 vehicleUuid: string;
 vehicle: {
  licensePlate: string;
  vin: string;
  brandUuid: string;
  brand: {
   name: string;
  };
  modelUuid: string;
  model: {
   name: string;
  };
 };
}
