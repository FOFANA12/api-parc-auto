export interface IVehicleState {
 id: number;
 uuid: string;
 name: string;
 colorCode: string;
 status: boolean;
 createdBy?: string | null;
 updatedBy?: string | null;
 createdAt: Date;
 updatedAt: Date;
}
