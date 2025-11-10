import { IRole } from './roleInterface';

export interface IUser {
 id: number;
 uuid: string;
 name: string;
 email?: string | null;
 phone: string;
 lang: string;
 status: boolean;
 password?: string | null;
 photo: string | null;
 resetToken?: string | null;
 resetTokenExpiry?: Date | null;
 roleUuid?: string | null;
 role?: IRole | null;
 createdAt: Date;
 updatedAt: Date;
}

export interface SafeUser {
 id: number;
 uuid: string;
 name: string;
 email?: string | null;
 phone: string;
 lang: string;
 status: boolean;
 url_photo: string | null;
}
