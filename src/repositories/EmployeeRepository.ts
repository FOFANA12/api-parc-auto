import prisma from '@settings/prisma';
import { Request } from 'express';
import bcrypt from 'bcrypt';
import { matchedData } from 'express-validator';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { languages } from '@settings/static-data';
import { IEmployee } from '@interfaces/employeeInterface';
import { EmployeeSerializer } from '@serializers/EmployeeSerializer';
import { generateSecurePassword } from '@helpers/CommonHelper';

const { BCRYPT_PASSWORD, SALT_ROUNDS } = process.env;

export class EmployeeRepository {
 // List all employees with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.EmployeeWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name', 'email', 'phone', 'lang', 'organization_unit'];

  const selectColumns: Prisma.EmployeeSelect = {
   id: true,
   uuid: true,
   userUuid: true,
   user: {
    include: {
     role: true,
    },
   },
   organizationUnitUuid: true,
   organizationUnit: true,
   jobTitle: true,
   canLoggedIn: true,
   floor: true,
   office: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { user: { name: { contains: searchTerm, mode: 'insensitive' } } },
     { user: { email: { contains: searchTerm, mode: 'insensitive' } } },
     { user: { phone: { contains: searchTerm, mode: 'insensitive' } } },
     { jobTitle: { contains: searchTerm, mode: 'insensitive' } },
     { user: { role: { name: { contains: searchTerm, mode: 'insensitive' } } } },
     {
      organizationUnit: {
       OR: [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { abbreviation: { contains: searchTerm, mode: 'insensitive' } },
       ],
      },
     },
    ],
   };
  }

  if (req.query.sortBy && sortableFields.includes(req.query.sortBy as string)) {
   sortBy = req.query.sortBy as string;
  }

  if (req.query.sortOrder === 'asc' || req.query.sortOrder === 'desc') {
   sortOrder = req.query.sortOrder as 'asc' | 'desc';
  } else if (req.query.sortOrder === 'none') {
   sortBy = null;
   sortOrder = null;
  }

  const query: Prisma.EmployeeFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'organization_unit') {
    query.orderBy = {
     organizationUnit: { name: sortOrder },
    };
   } else if (sortBy === 'name') {
    query.orderBy = { user: { name: sortOrder } };
   } else if (sortBy === 'email') {
    query.orderBy = { user: { email: sortOrder } };
   } else if (sortBy === 'phone') {
    query.orderBy = { user: { phone: sortOrder } };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.employee.count({ where: whereQuery });
  const items: IEmployee[] = (await prisma.employee.findMany(query)) as unknown as IEmployee[];
  const serializedItems = EmployeeSerializer.serializeArrayForList(items, req);
  const lastPage = page * perPage >= total;

  return perPage > 0
   ? { data: serializedItems, meta: { page, per_page: perPage, total, last_page: lastPage } }
   : serializedItems;
 }

 // Retrieve requirements for creating an employee
 async requirements(): Promise<{ languages: object[]; organization_units: object[]; roles: object[] }> {
  const organizationUnits = await prisma.organizationUnit.findMany({
   where: { status: true },
   select: { id: true, uuid: true, name: true, abbreviation: true },
  });

  const roles = await prisma.role.findMany({
   select: { id: true, uuid: true, name: true },
  });

  return { languages, organization_units: organizationUnits, roles };
 }

 // Find an employee by ID
 async find(id: number, mode: string, req: Request): Promise<object> {
  const employee = await prisma.employee.findFirstOrThrow({
   where: { id },
   include: { organizationUnit: true, user: { include: { role: true } } },
  });

  return mode === 'edit'
   ? EmployeeSerializer.serializeForEdit(employee)
   : EmployeeSerializer.serializeForView(employee, req);
 }

 // Create a new employee
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const email = body.email as string;
  const phone = body.phone as string;
  const lang = body.lang as string;
  const jobTitle = body.job_title as string;
  const floor = body.floor as string;
  const office = body.office as string;
  const status = !!req.body.status;
  const organizationUnitUuid = body.organization_unit;
  const roleUuid = body.role as string;
  //const photo = body.photo as string | null;
  const passwordText = (body.password as string) || generateSecurePassword(8);
  const hashedPassword = bcrypt.hashSync(passwordText + BCRYPT_PASSWORD, parseInt(SALT_ROUNDS as string, 10));
  const canLoggedIn = !!req.body.can_logged_in;

  const employee = await prisma.$transaction(async prisma => {
   const user = await prisma.user.create({
    data: {
     name,
     email: canLoggedIn ? email : null,
     phone,
     roleUuid: canLoggedIn ? roleUuid : null,
     lang,
     status,
     password: canLoggedIn ? hashedPassword : null,
     createdBy: req.user?.uuid,
     updatedBy: req.user?.uuid,
    },
   });

   return prisma.employee.create({
    data: {
     jobTitle,
     organizationUnitUuid,
     userUuid: user.uuid,
     floor,
     office,
     canLoggedIn,
    },
    include: {
     user: {
      include: {
       role: true,
      },
     },
     organizationUnit: true,
    },
   });
  });

  return EmployeeSerializer.serializeForView(employee, req);
 }

 // Update an existing employee
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const email = body.email as string;
  const phone = body.phone as string;
  const lang = body.lang as string;
  const jobTitle = body.job_title as string;
  const floor = body.floor as string;
  const office = body.office as string;
  const status = !!req.body.status;
  const organizationUnitUuid = body.organization_unit;
  const roleUuid = body.role as string;
  const passwordText = body.password as string | null;
  const canLoggedIn = !!req.body.can_logged_in;

  let userData = {
   name,
   email: email,
   phone,
   roleUuid: canLoggedIn ? roleUuid : null,
   status,
   lang,
   updatedBy: req.user?.uuid,
  };

  if (passwordText && canLoggedIn) {
   const hash = bcrypt.hashSync(passwordText + BCRYPT_PASSWORD, parseInt(SALT_ROUNDS as string, 10));
   Object.assign(userData, { password: hash });
  }

  if (!canLoggedIn) {
   Object.assign(userData, { password: null });
  }

  const employee = await prisma.$transaction(async prisma => {
   const currentEmployee = await prisma.employee.findFirstOrThrow({
    where: { id },
    select: { userUuid: true },
   });

   const updatedUser = await prisma.user.update({
    where: { uuid: currentEmployee.userUuid },
    data: userData,
   });

   return await prisma.employee.update({
    where: { userUuid: updatedUser.uuid },
    data: {
     jobTitle,
     floor,
     office,
     organizationUnitUuid,
     canLoggedIn,
    },
    include: {
     user: {
      include: { role: true },
     },
     organizationUnit: true,
    },
   });
  });

  return EmployeeSerializer.serializeForView(employee, req);
 }

 // Delete employees
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.$transaction(async prisma => {
   const employees = await prisma.employee.findMany({
    where: { id: { in: ids } },
    select: { userUuid: true },
   });
   const userUuids = employees.map(emp => emp.userUuid);

   await prisma.employee.deleteMany({
    where: { id: { in: ids } },
   });

   await prisma.user.deleteMany({
    where: { uuid: { in: userUuids } },
   });
  });
 }
}
