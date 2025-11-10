import { getFileUrl } from '@helpers/CommonHelper';
import { IUser } from '@interfaces/userInterface';
import { IEmployee } from '@interfaces/employeeInterface';

export const ProfileSerializer = {
 async serialize(user: IUser, employee: IEmployee | null): Promise<object> {
  const photoUrl = user.photo ? await getFileUrl(user.photo) : null;

  return {
   id: user.id,
   uuid: user.uuid,
   name: user.name,
   email: user.email,
   lang: user.lang,
   phone: user.phone,
   status: Boolean(user.status),
   role: user.role?.name,
   job_title: employee ? employee.jobTitle : null,
   organization_unit: employee ? employee.organizationUnit.abbreviation : null,
   floor: employee ? employee.floor : null,
   office: employee ? employee.office : null,
   url_photo: photoUrl,
   is_employee: employee != null,
  };
 },
};
