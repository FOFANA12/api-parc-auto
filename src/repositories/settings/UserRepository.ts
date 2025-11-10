import { Request } from 'express';
import bcrypt from 'bcrypt';
import { matchedData } from 'express-validator';
import { UserSerializer } from '@serializers/UserSerializer';
import { generateSecurePassword } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { IUser, SafeUser } from '@interfaces/userInterface';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { languages } from '@settings/static-data';

const { BCRYPT_PASSWORD, SALT_ROUNDS } = process.env;

export class UserRepository {
 // List all users with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.UserWhereInput = {
   employee: null,
  };
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'name', 'email', 'phone'];

  const selectColumns: Prisma.UserSelect = {
   id: true,
   uuid: true,
   name: true,
   email: true,
   phone: true,
   lang: true,
   status: true,
   photo: true,
   roleUuid: true,
   role: true,
   createdAt: true,
   updatedAt: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { name: { contains: searchTerm, mode: 'insensitive' } },
     { email: { contains: searchTerm, mode: 'insensitive' } },
     { phone: { contains: searchTerm, mode: 'insensitive' } },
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

  const query: Prisma.UserFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.user.count({ where: whereQuery });
  const items: IUser[] = (await prisma.user.findMany(query)) as unknown as IUser[];

  const serializedItems = UserSerializer.serializeArrayForList(items, req);
  const lastPage = page * perPage >= total;

  if (perPage > 0) {
   data = {
    data: serializedItems,
    meta: { page, per_page: perPage, total, last_page: lastPage },
   };
  } else {
   data = serializedItems;
  }

  await prisma.$disconnect();
  return data;
 }

 // Retrieve the necessary requirements for creating a user
 async requirements(): Promise<{ languages: object[]; roles: object[] }> {
  const roles = await prisma.role.findMany({
   select: { id: true, uuid: true, name: true },
  });

  return { languages: languages, roles };
 }

 // Find a user by ID and return detailed information
 async find(id: number, mode: string, req: Request): Promise<object> {
  const user = await prisma.user.findFirstOrThrow({
   where: { id, employee: null },
   include: { role: true },
  });

  let serializedUser;
  if (mode === 'edit') {
   serializedUser = await UserSerializer.serializeForEdit(user);
  } else {
   serializedUser = await UserSerializer.serializeForView(user, req);
  }

  await prisma.$disconnect();
  return serializedUser;
 }

 // Create a new user
 async create(req: Request): Promise<{ user: SafeUser; password_text: string }> {
  const body = matchedData(req);
  const name = body.name as string;
  const email = body.email as string;
  const phone = body.phone as string;
  const lang = body.lang as string;
  const roleUuid = body.role as string;
  const photo = body.photo as string | null;
  const passwordText = (body.password as string) || generateSecurePassword(8);
  const status = !!req.body.status;
  const hash = bcrypt.hashSync(passwordText + BCRYPT_PASSWORD, parseInt(SALT_ROUNDS as string, 10));

  const user = await prisma.user.create({
   data: {
    name,
    email,
    phone,
    lang,
    status,
    password: hash,
    photo,
    roleUuid,
    createdBy: req.user?.uuid,
   },
   include: { role: true, employee: { select: { id: true, uuid: true } } },
  });

  await prisma.$disconnect();
  return { user: await UserSerializer.serialize(user), password_text: passwordText };
 }

 // Update an existing user
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const email = body.email as string;
  const phone = body.phone as string;
  const lang = body.lang as string;
  const status = !!req.body.status;
  const roleUuid = body.role as string;
  const photo = body.photo as string | null;
  const passwordText = body.password as string | null;

  let userData = {
   name,
   email,
   phone,
   lang,
   status,
   roleUuid,
   photo,
   updatedBy: req.user?.uuid,
  };

  if (passwordText) {
   const hash = bcrypt.hashSync(passwordText + BCRYPT_PASSWORD, parseInt(SALT_ROUNDS as string, 10));
   Object.assign(userData, { password: hash });
  }

  const updatedUser = await prisma.user.update({
   where: { id },
   data: userData,
   include: { role: true },
  });

  const serializedUser = await UserSerializer.serializeForView(updatedUser, req);
  await prisma.$disconnect();
  return serializedUser;
 }

 // Delete users by IDs
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.$transaction(async prisma => {
   await prisma.user.deleteMany({
    where: { id: { in: ids }, employee: null },
   });
  });

  await prisma.$disconnect();
 }
}
