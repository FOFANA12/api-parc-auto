import { formatDateTime, Locale } from '@helpers/CommonHelper';
import { IDocument } from '@interfaces/documentInterface';
import { Request } from 'express';
import moment from 'moment';

const option: Intl.DateTimeFormatOptions = {
 year: 'numeric',
 month: 'short',
 day: '2-digit',
 hour: undefined,
 minute: undefined,
 hour12: false,
};
const { BACK_URL } = process.env;

export class DocumentSerializer {
 // Serialize a single vehicule document for viewing
 static serializeForView(entity: IDocument, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';
  const downloadUrl =
   !!entity.fileId && !!entity.fileOriginalName ? `${BACK_URL}/documents/${entity.id}/download` : null;

  return {
   id: entity.id,
   uuid: entity.uuid,
   title: entity.title,
   vehicle: entity.vehicle?.licensePlate,
   document_type: entity.documentType.name,
   download_url: downloadUrl,
   issue_date: entity.issueDate ? formatDateTime(entity.issueDate, currentLocale, option) : null,
   expiry_date: entity.expiryDate ? formatDateTime(entity.expiryDate, currentLocale, option) : null,
   alert_threshold: entity.alertThreshold,
   notes: entity.notes,
   status: Boolean(entity.status),
  };
 }

 // Serialize a single vehicule document for editing
 static serializeForEdit(entity: IDocument): object {
  const downloadUrl =
   !!entity.fileId && !!entity.fileOriginalName ? `${BACK_URL}/documents/${entity.id}/download` : null;

  return {
   id: entity.id,
   uuid: entity.uuid,
   title: entity.title,
   vehicle: entity.vehicleUuid,
   document_type: entity.documentTypeUuid,
   download_url: downloadUrl,
   issue_date: entity.issueDate ? moment(entity.issueDate).format('YYYY-MM-DD') : null,
   expiry_date: entity.expiryDate ? moment(entity.expiryDate).format('YYYY-MM-DD') : null,
   alert_threshold: entity.alertThreshold,
   notes: entity.notes,
   status: Boolean(entity.status),
  };
 }

 // Serialize an array of vehicule document for listing
 static serializeArray(entities: IDocument[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   vehicle: entity.vehicle?.licensePlate,
   title: entity.title,
   documentType: entity.documentType.name,
   issueDate: entity.issueDate ? formatDateTime(entity.issueDate, currentLocale, option) : null,
   expiryDate: entity.expiryDate ? formatDateTime(entity.expiryDate, currentLocale, option) : null,
   exist_file: !!entity.fileId && !!entity.fileOriginalName,
   status: Boolean(entity.status),
  }));
 }
}
