import { IVehicleBrand } from './vehicleBrandInterface';

export interface IVehicleModel {
 id: number;
 uuid: string;
 name: string;
 brandUuid: string;
 brand: IVehicleBrand;
 status: boolean;
 createdAt: Date;
 updatedAt: Date;
 createdBy?: string | null;
 updatedBy?: string | null;
}
