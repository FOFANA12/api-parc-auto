import { Request } from 'express';
import { getFileUrl, getLanguageName, Locale } from '@helpers/CommonHelper';
import { IUser, SafeUser } from '@interfaces/userInterface';

export const UserSerializer = {
 async serialize(entity: IUser): Promise<SafeUser> {
  const photoUrl = entity.photo ? await getFileUrl(entity.photo) : null;

  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   email: entity?.email,
   phone: entity.phone,
   lang: entity.lang,
   status: Boolean(entity.status),
   url_photo: photoUrl,
  };
 },

 // General serialization for detailed views (find/show)
 async serializeForView(entity: IUser, req: Request): Promise<object> {
  const photoUrl = entity.photo ? await getFileUrl(entity.photo) : null;
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   email: entity.email,
   lang: getLanguageName(entity.lang, currentLocale),
   phone: entity.phone,
   status: Boolean(entity.status),
   url_photo: photoUrl,
   role: entity.role?.name,
  };
 },

 // Serialization for the edit view (returns only the language code)
 async serializeForEdit(entity: IUser): Promise<Partial<object>> {
  const photoUrl = entity.photo ? await getFileUrl(entity.photo) : null;

  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   email: entity.email,
   lang: entity.lang,
   phone: entity.phone,
   status: Boolean(entity.status),
   url_photo: photoUrl,
   role: entity.roleUuid,
  };
 },

 // Simplified serialization for the table view
 serializeArrayForList(entities: IUser[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   email: entity.email,
   lang: getLanguageName(entity.lang, currentLocale),
   phone: entity.phone,
   role: entity.role?.name,
   status: Boolean(entity.status),
  }));
 },
};
