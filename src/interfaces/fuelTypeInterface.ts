export interface IFuelType {
 id: number;
 uuid: string;
 name: string;
 unitPrice?: number | null;
 status: boolean;
 createdBy?: string | null;
 updatedBy?: string | null;
 createdAt: Date;
 updatedAt: Date;
}
