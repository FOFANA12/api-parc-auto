import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { ISupplier } from '@interfaces/supplierInterface';
import { SupplierSerializer } from '@serializers/SupplierSerializer';

export class SupplierRepository {
 // List all suppliers with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.SupplierWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name', 'taxId'];

  const selectColumns: Prisma.SupplierSelect = {
   id: true,
   uuid: true,
   name: true,
   taxId: true,
   email: true,
   phone: true,
   address: true,
   status: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { name: { contains: searchTerm, mode: 'insensitive' } },
     { taxId: { contains: searchTerm, mode: 'insensitive' } },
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

  const query: Prisma.SupplierFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.supplier.count({ where: whereQuery });
  const items: ISupplier[] = (await prisma.supplier.findMany(query)) as ISupplier[];
  const serializedItems = SupplierSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single supplier by ID
 async find(id: number): Promise<object> {
  const supplier = await prisma.supplier.findFirstOrThrow({
   where: { id },
  });

  const serializedSupplier = SupplierSerializer.serialize(supplier);
  await prisma.$disconnect();
  return serializedSupplier;
 }

 // Create a new supplier
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const taxId = body.tax_id as string;
  const email = body.email as string;
  const phone = body.phone as string;
  const address = body.address as string;
  const status = !!req.body.status;

  const supplier = await prisma.supplier.create({
   data: {
    name,
    taxId,
    email,
    phone,
    address,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return SupplierSerializer.serialize(supplier);
 }

 // Update an existing supplier
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const taxId = body.tax_id as string;
  const email = body.email as string;
  const phone = body.phone as string;
  const address = body.address as string;
  const status = !!req.body.status;

  const supplier = await prisma.supplier.update({
   where: { id },
   data: {
    name,
    taxId,
    email,
    phone,
    address,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return SupplierSerializer.serialize(supplier);
 }

 // Delete multiple suppliers
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.supplier.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
