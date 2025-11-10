export interface IMissionFuel {
 id: number;
 missionUuid: string;
 fuelTypeUuid: string;
 fuelType: {
    id: number;
    uuid: string;
    name: string;
 };
 quantity: number;
 unitPrice: number;
}
