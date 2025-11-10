export interface IDepartment {
 id: number;
 uuid: string;
 name: string;
 latitude?: number | null;
 longitude?: number | null;
 status: boolean;
 regionUuid: string;
 region: {
  name: string;
 };
 createdBy?: string | null;
 updatedBy?: string | null;
 createdAt: Date;
 updatedAt: Date;
}
