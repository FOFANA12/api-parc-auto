import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { IDocument } from '@interfaces/documentInterface';
import { UploadedFile } from 'express-fileupload';
import path from 'path';
import { v4 as uuid } from 'uuid';
import { deleteFile, uploadFile } from '@helpers/CommonHelper';
import { DocumentSerializer } from '@serializers/DocumentSerializer ';

const { DEFAULT_UPLOAD_FOLDER } = process.env;

export class DocumentRepository {
 // List all documents with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.DocumentWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'title', 'vehicle', 'documentType', 'issueDate', 'expiryDate', 'fileId'];

  const selectColumns: Prisma.DocumentSelect = {
   id: true,
   uuid: true,
   title: true,
   vehicle: true,
   documentType: { select: { name: true } },
   issueDate: true,
   expiryDate: true,
   fileId: true,
   fileOriginalName: true,
   status: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { title: { contains: searchTerm, mode: 'insensitive' } },
     { documentType: { name: { contains: searchTerm, mode: 'insensitive' } } },
     { vehicle: { vin: { contains: searchTerm, mode: 'insensitive' } } },
     { vehicle: { licensePlate: { contains: searchTerm, mode: 'insensitive' } } },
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

  const query: Prisma.DocumentFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'documentType') {
    query.orderBy = { documentType: { name: sortOrder } };
   } else if (sortBy === 'vehicle') {
    query.orderBy = { vehicle: { vin: sortOrder } };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.document.count({ where: whereQuery });
  const items: IDocument[] = (await prisma.document.findMany(query)) as IDocument[];
  const serializedItems = DocumentSerializer.serializeArray(items, req);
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

 // Retrieve necessary requirements for creating or editing a document
 async requirements(): Promise<{
  vehicles: object[];
  document_types: object[];
 }> {
  const vehicles = await prisma.vehicle.findMany({
   select: {
    id: true,
    uuid: true,
    licensePlate: true,
    vin: true,
    brand: { select: { name: true } },
    model: { select: { name: true } },
   },
  });

  const documentTypes = await prisma.documentType.findMany({
   select: { id: true, uuid: true, name: true },
  });

  return { vehicles, document_types: documentTypes };
 }

 // Retrieve a single document by ID
 async find(id: number, mode: string, req: Request): Promise<object> {
  const document = await prisma.document.findFirstOrThrow({
   where: { id },
   include: {
    documentType: true,
    vehicle: true,
   },
  });

  const serializedDocument =
   mode === 'edit' ? DocumentSerializer.serializeForEdit(document) : DocumentSerializer.serializeForView(document, req);

  await prisma.$disconnect();
  return serializedDocument;
 }

 // Create a new document
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const vehicleUuid = body.vehicle as string;
  const documentTypeUuid = body.document_type as string;
  const title = body.title as string;
  const alertThreshold = Number(body.alert_threshold as number);
  const issueDate = body.issue_date ? new Date(body.issue_date as string) : null;
  const expiryDate = body.expiry_date ? new Date(body.expiry_date as string) : null;
  const notes = body.notes as string;
  const status = !!req.body.status;

  const data = {
   vehicleUuid,
   documentTypeUuid,
   title,
   alertThreshold,
   issueDate,
   expiryDate,
   status,
   notes,
   createdBy: req.user?.uuid,
   updatedBy: req.user?.uuid,
  };

  const transactionResult = await prisma.$transaction(async tx => {
   if (req.files && req.files.document_file) {
    const uploadedFile = req.files.document_file as UploadedFile;
    const fileExtension = path.extname(uploadedFile.name);
    const fileId = `${uuid()}.${fileExtension}`;
    const fileOriginalName = uploadedFile.name;

    try {
     await uploadFile(uploadedFile, fileId, DEFAULT_UPLOAD_FOLDER);
     Object.assign(data, {
      fileOriginalName,
      fileId,
     });
    } catch (err) {
     console.error('Error uploading file:', err);
     throw new Error('File upload failed');
    }
   }

   const document = await tx.document.create({
    data,
    include: {
     documentType: true,
     vehicle: true,
    },
   });

   return document;
  });

  const serializedDocument = DocumentSerializer.serializeForView(transactionResult, req);
  await prisma.$disconnect();
  return serializedDocument;
 }

 // Update an existing document
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const vehicleUuid = body.vehicle as string;
  const documentTypeUuid = body.document_type as string;
  const title = body.title as string;
  const alertThreshold = Number(body.alert_threshold as number);
  const issueDate = body.issue_date ? new Date(body.issue_date as string) : null;
  const expiryDate = body.expiry_date ? new Date(body.expiry_date as string) : null;
  const status = !!req.body.status;
  const notes = body.notes as string;
  const documentFileDelete = !!req.body.document_file_delete;

  const data = {
   vehicleUuid,
   documentTypeUuid,
   title,
   alertThreshold,
   issueDate,
   expiryDate,
   status,
   notes,
   updatedBy: req.user?.uuid,
  };

  const existingDocument = await prisma.document.findFirstOrThrow({
   where: { id },
  });

  let oldFile: string | null = null;

  const updatedDocument = await prisma.$transaction(async tx => {
   if (req.files && req.files.document_file) {
    const uploadedFile = req.files.document_file as UploadedFile;
    const fileExtension = path.extname(uploadedFile.name);
    const fileId = `${uuid()}.${fileExtension}`;
    const fileOriginalName = uploadedFile.name;

    try {
     await uploadFile(uploadedFile, fileId, DEFAULT_UPLOAD_FOLDER);
     Object.assign(data, {
      fileOriginalName,
      fileId,
     });
     oldFile = existingDocument.fileId || null;
    } catch (err) {
     console.error('Error uploading file:', err);
     throw new Error('File upload failed');
    }
   } else if (documentFileDelete) {
    oldFile = existingDocument.fileId || null;
    Object.assign(data, { fileOriginalName: null, fileId: null });
   }

   const document = await tx.document.update({
    where: { id },
    data,
    include: {
     documentType: true,
     vehicle: true,
    },
   });

   return document;
  });

  if (oldFile) {
   await deleteFile(oldFile, DEFAULT_UPLOAD_FOLDER);
  }

  const serializedDocument = DocumentSerializer.serializeForView(updatedDocument, req);
  await prisma.$disconnect();
  return serializedDocument;
 }

 // Delete multiple documents
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.$transaction(async tx => {
   const documents = await tx.document.findMany({
    where: { id: { in: ids } },
    select: { id: true, fileId: true },
   });

   const filesToDelete = documents.filter(doc => doc.fileId).map(doc => doc.fileId as string);

   await tx.document.deleteMany({
    where: { id: { in: ids } },
   });

   for (const fileId of filesToDelete) {
    await deleteFile(fileId, DEFAULT_UPLOAD_FOLDER);
   }
  });

  await prisma.$disconnect();
 }
}
