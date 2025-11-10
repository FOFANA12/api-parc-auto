export interface IRegion {
  id: number;
  uuid: string;
  name: string;
  latitude?: number | null;
  longitude?: number | null;
  status: boolean;
  createdBy?: string | null;
  updatedBy?: string | null; 
  createdAt: Date;
  updatedAt: Date; 
}
