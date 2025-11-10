export interface ISupplier {
  id: number;
  uuid: string;
  name: string;
  taxId?: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  status: boolean;
  createdBy?: string | null;
  updatedBy?: string | null; 
  createdAt: Date;
  updatedAt: Date; 
}