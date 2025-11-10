export interface IOrganizationUnit {
 id: number;
 uuid: string;
 abbreviation: string;
 name: string;
 parentUuid: string | null;
 parent?: IOrganizationUnit | null;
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
 children?: IOrganizationUnit[];
 status: boolean;
 createdAt: Date;
 updatedAt: Date;
 createdBy?: string | null;
 updatedBy?: string | null;
}
