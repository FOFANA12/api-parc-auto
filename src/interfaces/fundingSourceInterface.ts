export interface IFundingSource {
  id: number;
  uuid: string;
  name: string;
  status: boolean;
  createdBy?: string | null;
  updatedBy?: string | null; 
  createdAt: Date;
  updatedAt: Date; 
}
