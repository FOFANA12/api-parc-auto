import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { Prisma } from '@prisma/client';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { IDocumentType } from '@interfaces/documentTypeInterface';
import { DocumentTypeSerializer } from '@serializers/DocumentTypeSerializer';

export class DocumentTypeRepository {
 // List all document types with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.DocumentTypeWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name'];

  const selectColumns: Prisma.DocumentTypeSelect = {
   id: true,
   uuid: true,
   name: true,
   status: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [{ name: { contains: searchTerm, mode: 'insensitive' } }],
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

  const query: Prisma.DocumentTypeFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.documentType.count({ where: whereQuery });
  const items: IDocumentType[] = (await prisma.documentType.findMany(query)) as IDocumentType[];
  const serializedItems = DocumentTypeSerializer.serializeArrayForList(items);

  await prisma.$disconnect();
  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: page * perPage >= total },
  };
 }

 // Retrieve a single document type by ID
 async find(id: number): Promise<object> {
  const documentType = await prisma.documentType.findFirstOrThrow({
   where: { id },
  });

  const serializedDocumentType = DocumentTypeSerializer.serialize(documentType);
  await prisma.$disconnect();
  return serializedDocumentType;
 }

 // Create a new document type
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const documentType = await prisma.documentType.create({
   data: {
    name,
    status,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return DocumentTypeSerializer.serialize(documentType);
 }

 // Update an existing document type
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const status = !!req.body.status as boolean;

  const documentType = await prisma.documentType.update({
   where: { id },
   data: {
    name,
    status,
    updatedBy: req.user?.uuid,
   },
  });

  await prisma.$disconnect();
  return DocumentTypeSerializer.serialize(documentType);
 }

 // Delete multiple document types
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.documentType.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
