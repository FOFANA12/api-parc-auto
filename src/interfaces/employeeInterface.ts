import { IOrganizationUnit } from "./organizationUnitInterface";
import { IUser } from "./userInterface";

export interface IEmployee {
 id: number;
 uuid: string;
 jobTitle?: string | null;
 organizationUnitUuid: string;
 organizationUnit: IOrganizationUnit;
 userUuid: string;
 user: IUser;
 canLoggedIn: boolean;
 floor?: string | null;
 office?: string | null;
}
