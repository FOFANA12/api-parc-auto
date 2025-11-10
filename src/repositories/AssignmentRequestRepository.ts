import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { IAssignmentRequest } from '@interfaces/assignmentRequestInterface';
import { AssignmentRequestSerializer } from '@serializers/AssignmentRequestSerializer';
import { generateAssignmentRequestReference } from '@helpers/CommonHelper';

export class AssignmentRequestRepository {
 // List all equipment assignment requests with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.AssignmentRequestWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'requestDate', 'reference', 'vehicle', 'employee', 'organizationUnit', 'status'];

  const selectColumns: Prisma.AssignmentRequestSelect = {
   id: true,
   uuid: true,
   employee: {
    include: {
     user: true,
    },
   },
   requestDate: true,
   reference: true,
   vehicle: true,
   organizationUnit: true,
   status: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { employee: { user: { name: { contains: searchTerm, mode: 'insensitive' } } } },
     { organizationUnit: { name: { contains: searchTerm, mode: 'insensitive' } } },
     { organizationUnit: { abbreviation: { contains: searchTerm, mode: 'insensitive' } } },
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

  const query: Prisma.AssignmentRequestFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'organizationUnit') {
    query.orderBy = { organizationUnit: { name: sortOrder } };
   } else if (sortBy === 'employee') {
    query.orderBy = { employee: { user: { name: sortOrder } } };
   } else if (sortBy === 'vehicle') {
    query.orderBy = { vehicle: { vin: sortOrder } };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.assignmentRequest.count({ where: whereQuery });
  const items: IAssignmentRequest[] = (await prisma.assignmentRequest.findMany(query)) as IAssignmentRequest[];
  const serializedItems = AssignmentRequestSerializer.serializeArrayForList(items, req);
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

 // Retrieve necessary requirements for creating or editing an equipment assignment request
 async requirements(currentEquipmentId?: number): Promise<{
  employees: object[];
  vehicles: object[];
 }> {
  const employees = await prisma.employee.findMany({
   select: { id: true, uuid: true, jobTitle: true, user: { select: { name: true } } },
  });

  const formattedEmployees = employees.map(employee => ({
   id: employee.id,
   uuid: employee.uuid,
   name: employee.user.name,
   jobTitle: employee.jobTitle,
  }));

  let vehicles = [];
  if (currentEquipmentId) {
   vehicles = await prisma.vehicle.findMany({
    where: {
     OR: [{ status: 'AVAILABLE' }, { id: currentEquipmentId }],
    },
    select: {
     id: true,
     uuid: true,
     vin: true,
     licensePlate: true,
    },
   });
  } else {
   vehicles = await prisma.vehicle.findMany({
    where: { status: 'AVAILABLE' },
    select: {
     id: true,
     uuid: true,
     vin: true,
     licensePlate: true,
    },
   });
  }

  return { employees: formattedEmployees, vehicles };
 }

 // Retrieve a single equipment assignment request by ID
 async find(id: number, mode: string, req: Request): Promise<object> {
  const assignmentRequest = await prisma.assignmentRequest.findFirstOrThrow({
   where: { id },
   include: {
    employee: { include: { user: true } },
    vehicle: { include: { brand: true, model: true } },
    organizationUnit: { select: { name: true, abbreviation: true } },
    processedBy: true,
   },
  });

  const serializedAssignmentRequest =
   mode === 'edit'
    ? AssignmentRequestSerializer.serializeForEdit(assignmentRequest, req)
    : AssignmentRequestSerializer.serializeForView(assignmentRequest, req);

  await prisma.$disconnect();
  return serializedAssignmentRequest;
 }

 // Update status of an equipment assignment request
 async updateStatus(id: number, req: Request): Promise<object | null> {
  const { action } = req.body;

  if (!['APPROVED', 'REJECTED'].includes(action)) {
   throw new Error('Invalid action. Only "APPROVED" or "REJECTED" are allowed.');
  }

  const existingAssignmentRequest = await prisma.assignmentRequest.findFirstOrThrow({
   where: { id },
  });

  const updatedAssignmentRequest = await prisma.$transaction(async tx => {
   const assignmentRequest = await tx.assignmentRequest.update({
    where: { id },
    data: {
     status: action,
     processedByUuid: req.user?.uuid,
     processedAt: new Date(),
     updatedBy: req.user?.uuid,
    },
    include: {
     employee: { include: { user: true } },
     vehicle: { include: { brand: true, model: true } },
     organizationUnit: true,
     processedBy: true,
    },
   });

   if ('APPROVED' === action) {
    await tx.vehicle.update({
     where: { uuid: existingAssignmentRequest.vehicleUuid },
     data: {
      organizationUnitUuid: existingAssignmentRequest.organizationUnitUuid,
      status: 'IN_USE',
     },
    });
   }

   return assignmentRequest;
  });

  const serializedAssignmentRequest = AssignmentRequestSerializer.serializeForView(updatedAssignmentRequest, req);

  await prisma.$disconnect();
  return serializedAssignmentRequest;
 }

 // Create a new equipment assignment request
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const employeeUuid = body.employee as string;
  const vehicleUuid = body.vehicle as string;
  const requestDate = new Date(body.request_date as string);
  const startDate = body.start_date ? new Date(body.start_date as string) : null;
  const endDate = body.end_date ? new Date(body.end_date as string) : null;
  const reason = body.reason as string | null;

  const employee = await prisma.employee.findFirstOrThrow({ where: { uuid: employeeUuid } });
  const createdAssignmentRequest = await prisma.assignmentRequest.create({
   data: {
    employeeUuid,
    vehicleUuid,
    organizationUnitUuid: employee.organizationUnitUuid,
    startDate,
    endDate,
    reason,
    requestDate,
    createdBy: req.user?.uuid,
    updatedBy: req.user?.uuid,
   },
  });

  const assignmentRequest = await prisma.assignmentRequest.update({
   where: { id: createdAssignmentRequest.id },
   data: {
    reference: generateAssignmentRequestReference(createdAssignmentRequest.id),
   },
   include: {
    employee: { include: { user: true } },
    vehicle: { include: { brand: true, model: true } },
    organizationUnit: true,
    processedBy: true,
   },
  });

  const serializedAssignmentRequest = AssignmentRequestSerializer.serializeForView(assignmentRequest, req);
  await prisma.$disconnect();
  return serializedAssignmentRequest;
 }

 // Update an existing equipment assignment request
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const employeeUuid = body.employee as string;
  const vehicleUuid = body.vehicle as string;
  const requestDate = new Date(body.request_date as string);
  const startDate = body.start_date ? new Date(body.start_date as string) : null;
  const endDate = body.end_date ? new Date(body.end_date as string) : null;
  const reason = body.reason as string | null;

  const employee = await prisma.employee.findFirstOrThrow({ where: { uuid: employeeUuid } });
  const assignmentRequest = await prisma.assignmentRequest.update({
   where: { id },
   data: {
    reference: generateAssignmentRequestReference(id),
    employeeUuid,
    vehicleUuid,
    organizationUnitUuid: employee.organizationUnitUuid,
    startDate,
    endDate,
    reason,
    requestDate,
    updatedBy: req.user?.uuid,
   },
   include: {
    employee: { include: { user: true } },
    vehicle: { include: { brand: true, model: true } },
    organizationUnit: true,
    processedBy: true,
   },
  });

  const serializedAssignmentRequest = AssignmentRequestSerializer.serializeForView(assignmentRequest, req);
  await prisma.$disconnect();
  return serializedAssignmentRequest;
 }

 // Delete multiple equipment assignment requests
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.assignmentRequest.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
