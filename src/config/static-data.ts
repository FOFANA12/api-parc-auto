export const languages: { code: string; name: { fr: string; en: string } }[] = [
 { code: 'fr', name: { fr: 'Français', en: 'French' } },
 { code: 'en', name: { fr: 'Anglais', en: 'English' } },
];

export function getLanguages(code: string) {
 return languages.find(language => language.code === code) || null;
}

export const assignmentStatuses: {
 code: string;
 name: { fr: string; en: string };
 color: string; // Add a color property
}[] = [
 {
  code: 'PENDING',
  name: { fr: 'En attente', en: 'Pending' },
  color: '#FFA500', // Orange for Pending
 },
 {
  code: 'APPROVED',
  name: { fr: 'Approuvé', en: 'Approved' },
  color: '#28A745', // Green for Approved
 },
 {
  code: 'REJECTED',
  name: { fr: 'Rejeté', en: 'Rejected' },
  color: '#DC3545', // Red for Rejected
 },
];

export function getAssignmentStatus(code: string) {
 return assignmentStatuses.find(item => item.code === code) || null;
}

export function getAssignmentStatusByLang(
 code: string,
 lang: 'fr' | 'en',
): { code: string; name: string; color: string } | null {
 const status = getAssignmentStatus(code);
 return status ? { code: status.code, name: status.name[lang], color: status.color } : null;
}

export const vehicleStatuses: {
 code: string;
 name: { fr: string; en: string };
 color: string;
}[] = [
 {
  code: 'AVAILABLE',
  name: { fr: 'Disponible', en: 'Available' },
  color: '#4CAF50', // Green
 },
 {
  code: 'IN_USE',
  name: { fr: "En cours d'utilisation", en: 'In Use' },
  color: '#FF9800', // Orange
 },
 {
  code: 'UNDER_MAINTENANCE',
  name: { fr: 'En maintenance', en: 'Under Maintenance' },
  color: '#2196F3', // Blue
 },
 {
  code: 'OUT_OF_SERVICE',
  name: { fr: 'Hors service', en: 'Out of Service' },
  color: '#F44336', // Red
 },
 {
  code: 'RETIRED',
  name: { fr: 'Retiré', en: 'Retired' },
  color: '#F44336', // Red
 },
];

export function getVehicleStatus(code: string) {
 return vehicleStatuses.find(item => item.code === code) || null;
}

export function getVehicleStatusByLang(code: string, lang: 'fr' | 'en'): { name: string; color: string } | null {
 const status = getVehicleStatus(code);
 return status ? { name: status.name[lang], color: status.color } : null;
}

export const missionStatuses: {
 code: string;
 name: { fr: string; en: string };
 color: string; // Add a color property
}[] = [
 {
  code: 'InInitialization',
  name: { fr: "En cours d'initialisation", en: 'In Initialization' },
  color: '#FFA500', // Orange
 },
 {
  code: 'Refused',
  name: { fr: 'Refusé', en: 'Refused' },
  color: '#DC3545', // Red
 },
 {
  code: 'InProgramming',
  name: { fr: 'En programmation', en: 'In Programming' },
  color: '#FFC107', // Yellow
 },
 {
  code: 'Validated',
  name: { fr: 'Validé', en: 'Validated' },
  color: '#28A745', // Green
 },
 {
  code: 'InProgress',
  name: { fr: 'En cours', en: 'In Progress' },
  color: '#007BFF', // Blue
 },
 {
  code: 'Completed',
  name: { fr: 'Terminé', en: 'Completed' },
  color: '#6C757D', // Gray
 },
];

export const missionTypes: {
 code: string;
 name: { fr: string; en: string };
}[] = [
 {
  code: 'INTERNAL',
  name: { fr: 'Interne', en: 'Internal' },
 },
 {
  code: 'EXTERNAL',
  name: { fr: 'Externe', en: 'External' },
 },
];

export function getMissionStatus(code: string) {
 return missionStatuses.find(item => item.code === code) || null;
}

export function getMissionStatusByLang(
 code: string,
 lang: 'fr' | 'en',
): { code: string; name: string; color: string } | null {
 const status = getMissionStatus(code);
 return status ? { code: status.code, name: status.name[lang], color: status.color } : null;
}

// Helper functions for Mission Types
export function getMissionType(code: string) {
 return missionTypes.find(item => item.code === code) || null;
}

export function getMissionTypeByLang(code: string, lang: 'fr' | 'en'): { code: string; name: string } | null {
 const type = getMissionType(code);
 return type ? { code: type.code, name: type.name[lang] } : null;
}
