import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
 console.log('Start seeding...');

 // Clear all existing data
 await prisma.missionFuel.deleteMany();
 await prisma.missionVehicle.deleteMany();
 await prisma.missionParticipant.deleteMany();
 await prisma.mission.deleteMany();
 await prisma.maintenanceIntervention.deleteMany();
 await prisma.maintenanceSchedule.deleteMany();
 await prisma.document.deleteMany();
 await prisma.vehicle.deleteMany();
 await prisma.vehicleModel.deleteMany();
 await prisma.vehicleBrand.deleteMany();
 await prisma.vehicleState.deleteMany();
 await prisma.fuelType.deleteMany();
 await prisma.vehicleType.deleteMany();
 await prisma.fundingSource.deleteMany();
 await prisma.documentType.deleteMany();
 await prisma.maintenanceType.deleteMany();
 await prisma.assignmentRequest.deleteMany();
 await prisma.supplier.deleteMany();
 await prisma.employee.deleteMany();
 await prisma.user.deleteMany();
 await prisma.organizationUnit.deleteMany();
 await prisma.rolePermission.deleteMany();
 await prisma.permission.deleteMany();
 await prisma.role.deleteMany();
 await prisma.token.deleteMany();
 await prisma.municipality.deleteMany();
 await prisma.department.deleteMany();
 await prisma.region.deleteMany();
 await prisma.costType.deleteMany();

 // Seed permissions
 const permissions = [
  // Employee permissions
  { name: 'CREATE_EMPLOYEE', category: 'Employé', description: 'Ajouter un employé' },
  { name: 'READ_ALL_EMPLOYEES', category: 'Employé', description: 'Voir tous les employés' },
  { name: 'READ_SINGLE_EMPLOYEE', category: 'Employé', description: 'Voir un employé' },
  { name: 'UPDATE_EMPLOYEE', category: 'Employé', description: 'Modifier un employé' },
  { name: 'DELETE_EMPLOYEE', category: 'Employé', description: 'Supprimer un employé' },

  // Supplier permissions
  { name: 'CREATE_SUPPLIER', category: 'Fournisseur', description: 'Ajouter un fournisseur' },
  { name: 'READ_ALL_SUPPLIERS', category: 'Fournisseur', description: 'Voir tous les fournisseurs' },
  { name: 'READ_SINGLE_SUPPLIER', category: 'Fournisseur', description: 'Voir un fournisseur' },
  { name: 'UPDATE_SUPPLIER', category: 'Fournisseur', description: 'Modifier un fournisseur' },
  { name: 'DELETE_SUPPLIER', category: 'Fournisseur', description: 'Supprimer un fournisseur' },

  // Vehicle permissions
  { name: 'CREATE_VEHICLE', category: 'Véhicule', description: 'Ajouter un véhicule' },
  { name: 'READ_ALL_VEHICLES', category: 'Véhicule', description: 'Voir tous les véhicules' },
  { name: 'READ_SINGLE_VEHICLE', category: 'Véhicule', description: 'Voir un véhicule' },
  { name: 'UPDATE_VEHICLE', category: 'Véhicule', description: 'Modifier un véhicule' },
  { name: 'DELETE_VEHICLE', category: 'Véhicule', description: 'Supprimer un véhicule' },

  // Assignment Request permissions
  {
   name: 'CREATE_ASSIGNMENT_REQUEST',
   category: "Demande d'affectation",
   description: "Créer une demande d'affectation",
  },
  {
   name: 'READ_ALL_ASSIGNMENT_REQUESTS',
   category: "Demande d'affectation",
   description: "Voir toutes les demandes d'affectation",
  },
  {
   name: 'READ_SINGLE_ASSIGNMENT_REQUEST',
   category: "Demande d'affectation",
   description: "Voir une demande d'affectation",
  },
  {
   name: 'UPDATE_ASSIGNMENT_REQUEST',
   category: "Demande d'affectation",
   description: "Modifier une demande d'affectation",
  },
  {
   name: 'DELETE_ASSIGNMENT_REQUEST',
   category: "Demande d'affectation",
   description: "Supprimer une demande d'affectation",
  },
  {
   name: 'MANAGE_ASSIGNMENT_REQUEST',
   category: "Demande d'affectation",
   description: "Approuver ou rejeter une demande d'affectation",
  },

  // Document permissions
  { name: 'CREATE_DOCUMENT', category: 'Document', description: 'Créer un document' },
  { name: 'READ_ALL_DOCUMENTS', category: 'Document', description: 'Voir tous les documents' },
  { name: 'READ_SINGLE_DOCUMENT', category: 'Document', description: 'Voir un document' },
  { name: 'UPDATE_DOCUMENT', category: 'Document', description: 'Modifier un document' },
  { name: 'DELETE_DOCUMENT', category: 'Document', description: 'Supprimer un document' },

  // Maintenance Schedule permissions
  {
   name: 'CREATE_MAINTENANCE_SCHEDULE',
   category: 'Planning de maintenance',
   description: 'Créer un planning de maintenance',
  },
  {
   name: 'READ_ALL_MAINTENANCE_SCHEDULES',
   category: 'Planning de maintenance',
   description: 'Voir tous les plannings de maintenance',
  },
  {
   name: 'READ_SINGLE_MAINTENANCE_SCHEDULE',
   category: 'Planning de maintenance',
   description: 'Voir un planning de maintenance',
  },
  {
   name: 'UPDATE_MAINTENANCE_SCHEDULE',
   category: 'Planning de maintenance',
   description: 'Modifier un planning de maintenance',
  },
  {
   name: 'DELETE_MAINTENANCE_SCHEDULE',
   category: 'Planning de maintenance',
   description: 'Supprimer un planning de maintenance',
  },

  // Intervention permissions
  { name: 'CREATE_INTERVENTION', category: 'Intervention', description: 'Créer une intervention' },
  { name: 'READ_ALL_INTERVENTIONS', category: 'Intervention', description: 'Voir toutes les interventions' },
  { name: 'READ_SINGLE_INTERVENTION', category: 'Intervention', description: 'Voir une intervention' },
  { name: 'UPDATE_INTERVENTION', category: 'Intervention', description: 'Modifier une intervention' },
  { name: 'DELETE_INTERVENTION', category: 'Intervention', description: 'Supprimer une intervention' },

  // Mission permissions
  { name: 'CREATE_MISSION', category: 'Mission', description: 'Créer une mission' },
  { name: 'READ_ALL_MISSIONS', category: 'Mission', description: 'Voir toutes les missions' },
  { name: 'READ_SINGLE_MISSION', category: 'Mission', description: 'Voir une mission' },
  { name: 'UPDATE_MISSION', category: 'Mission', description: 'Modifier une mission' },
  { name: 'DELETE_MISSION', category: 'Mission', description: 'Supprimer une mission' },
  { name: 'CHANGE_MISSION_STATUS', category: 'Mission', description: "Changer le statut d'une mission" },

  /** Configuration */

  // Organization Unit permissions
  {
   name: 'CREATE_ORGANIZATION_UNIT',
   category: 'Unité Organisationnelle',
   description: 'Créer une unité organisationnelle',
  },
  {
   name: 'READ_ALL_ORGANIZATION_UNITS',
   category: 'Unité Organisationnelle',
   description: 'Voir toutes les unités organisationnelles',
  },
  {
   name: 'READ_SINGLE_ORGANIZATION_UNIT',
   category: 'Unité Organisationnelle',
   description: 'Voir une unité organisationnelle',
  },
  {
   name: 'UPDATE_ORGANIZATION_UNIT',
   category: 'Unité Organisationnelle',
   description: 'Modifier une unité organisationnelle',
  },
  {
   name: 'DELETE_ORGANIZATION_UNIT',
   category: 'Unité Organisationnelle',
   description: 'Supprimer une unité organisationnelle',
  },

  // Role and Permission permissions
  { name: 'CREATE_ROLE_PERMISSION', category: 'Gestion des Droits', description: 'Créer un rôle ou une permission' },
  {
   name: 'READ_ALL_ROLE_PERMISSIONS',
   category: 'Gestion des Droits',
   description: 'Voir tous les rôles et permissions',
  },
  {
   name: 'READ_SINGLE_ROLE_PERMISSION',
   category: 'Gestion des Droits',
   description: 'Voir un rôle ou une permission',
  },
  { name: 'UPDATE_ROLE_PERMISSION', category: 'Gestion des Droits', description: 'Modifier un rôle ou une permission' },
  {
   name: 'DELETE_ROLE_PERMISSION',
   category: 'Gestion des Droits',
   description: 'Supprimer un rôle ou une permission',
  },

  // User permissions
  { name: 'CREATE_USER', category: 'Utilisateur', description: 'Créer un utilisateur' },
  { name: 'READ_ALL_USERS', category: 'Utilisateur', description: 'Voir tous les utilisateurs' },
  { name: 'READ_SINGLE_USER', category: 'Utilisateur', description: 'Voir un utilisateur' },
  { name: 'UPDATE_USER', category: 'Utilisateur', description: 'Modifier un utilisateur' },
  { name: 'DELETE_USER', category: 'Utilisateur', description: 'Supprimer un utilisateur' },

  // Document Type permissions
  { name: 'CREATE_DOCUMENT_TYPE', category: 'Type de document', description: 'Créer un type de document' },
  { name: 'READ_ALL_DOCUMENT_TYPES', category: 'Type de document', description: 'Voir tous les types de documents' },
  { name: 'READ_SINGLE_DOCUMENT_TYPE', category: 'Type de document', description: 'Voir un type de document' },
  { name: 'UPDATE_DOCUMENT_TYPE', category: 'Type de document', description: 'Modifier un type de document' },
  { name: 'DELETE_DOCUMENT_TYPE', category: 'Type de document', description: 'Supprimer un type de document' },

  // Maintenance Type permissions
  { name: 'CREATE_MAINTENANCE_TYPE', category: 'Type de maintenance', description: 'Créer un type de maintenance' },
  {
   name: 'READ_ALL_MAINTENANCE_TYPES',
   category: 'Type de maintenance',
   description: 'Voir tous les types de maintenance',
  },
  { name: 'READ_SINGLE_MAINTENANCE_TYPE', category: 'Type de maintenance', description: 'Voir un type de maintenance' },
  { name: 'UPDATE_MAINTENANCE_TYPE', category: 'Type de maintenance', description: 'Modifier un type de maintenance' },
  { name: 'DELETE_MAINTENANCE_TYPE', category: 'Type de maintenance', description: 'Supprimer un type de maintenance' },

  // Fuel Type permissions
  { name: 'CREATE_FUEL_TYPE', category: 'Type de carburant', description: 'Créer un type de carburant' },
  { name: 'READ_ALL_FUEL_TYPES', category: 'Type de carburant', description: 'Voir tous les types de carburants' },
  { name: 'READ_SINGLE_FUEL_TYPE', category: 'Type de carburant', description: 'Voir un type de carburant' },
  { name: 'UPDATE_FUEL_TYPE', category: 'Type de carburant', description: 'Modifier un type de carburant' },
  { name: 'DELETE_FUEL_TYPE', category: 'Type de carburant', description: 'Supprimer un type de carburant' },

  // Cost Type permissions
  { name: 'CREATE_COST_TYPE', category: 'Type de coût', description: 'Créer un type de coût' },
  { name: 'READ_ALL_COST_TYPES', category: 'Type de coût', description: 'Voir tous les types de coûts' },
  { name: 'READ_SINGLE_COST_TYPE', category: 'Type de coût', description: 'Voir un type de coût' },
  { name: 'UPDATE_COST_TYPE', category: 'Type de coût', description: 'Modifier un type de coût' },
  { name: 'DELETE_COST_TYPE', category: 'Type de coût', description: 'Supprimer un type de coût' },

  // Vehicle Brand permissions
  { name: 'CREATE_VEHICLE_BRAND', category: 'Marque de véhicule', description: 'Créer une marque de véhicule' },
  {
   name: 'READ_ALL_VEHICLE_BRANDS',
   category: 'Marque de véhicule',
   description: 'Voir toutes les marques de véhicules',
  },
  { name: 'READ_SINGLE_VEHICLE_BRAND', category: 'Marque de véhicule', description: 'Voir une marque de véhicule' },
  { name: 'UPDATE_VEHICLE_BRAND', category: 'Marque de véhicule', description: 'Modifier une marque de véhicule' },
  { name: 'DELETE_VEHICLE_BRAND', category: 'Marque de véhicule', description: 'Supprimer une marque de véhicule' },

  // Vehicle Model permissions
  { name: 'CREATE_VEHICLE_MODEL', category: 'Modèle de véhicule', description: 'Créer un modèle de véhicule' },
  {
   name: 'READ_ALL_VEHICLE_MODELS',
   category: 'Modèle de véhicule',
   description: 'Voir tous les modèles de véhicules',
  },
  { name: 'READ_SINGLE_VEHICLE_MODEL', category: 'Modèle de véhicule', description: 'Voir un modèle de véhicule' },
  { name: 'UPDATE_VEHICLE_MODEL', category: 'Modèle de véhicule', description: 'Modifier un modèle de véhicule' },
  { name: 'DELETE_VEHICLE_MODEL', category: 'Modèle de véhicule', description: 'Supprimer un modèle de véhicule' },

  // Vehicle State permissions
  { name: 'CREATE_VEHICLE_STATE', category: 'État de véhicule', description: 'Créer un état de véhicule' },
  { name: 'READ_ALL_VEHICLE_STATES', category: 'État de véhicule', description: 'Voir tous les états de véhicules' },
  { name: 'READ_SINGLE_VEHICLE_STATE', category: 'État de véhicule', description: 'Voir un état de véhicule' },
  { name: 'UPDATE_VEHICLE_STATE', category: 'État de véhicule', description: 'Modifier un état de véhicule' },
  { name: 'DELETE_VEHICLE_STATE', category: 'État de véhicule', description: 'Supprimer un état de véhicule' },

  // Vehicle Type permissions
  { name: 'CREATE_VEHICLE_TYPE', category: 'Type de véhicule', description: 'Créer un type de véhicule' },
  { name: 'READ_ALL_VEHICLE_TYPES', category: 'Type de véhicule', description: 'Voir tous les types de véhicules' },
  { name: 'READ_SINGLE_VEHICLE_TYPE', category: 'Type de véhicule', description: 'Voir un type de véhicule' },
  { name: 'UPDATE_VEHICLE_TYPE', category: 'Type de véhicule', description: 'Modifier un type de véhicule' },
  { name: 'DELETE_VEHICLE_TYPE', category: 'Type de véhicule', description: 'Supprimer un type de véhicule' },

  // Funding Source permissions
  { name: 'CREATE_FUNDING_SOURCE', category: 'Source de financement', description: 'Créer une source de financement' },
  {
   name: 'READ_ALL_FUNDING_SOURCES',
   category: 'Source de financement',
   description: 'Voir toutes les sources de financement',
  },
  {
   name: 'READ_SINGLE_FUNDING_SOURCE',
   category: 'Source de financement',
   description: 'Voir une source de financement',
  },
  {
   name: 'UPDATE_FUNDING_SOURCE',
   category: 'Source de financement',
   description: 'Modifier une source de financement',
  },
  {
   name: 'DELETE_FUNDING_SOURCE',
   category: 'Source de financement',
   description: 'Supprimer une source de financement',
  },

  // Region permissions
  { name: 'CREATE_REGION', category: 'Région', description: 'Créer une région' },
  { name: 'READ_ALL_REGIONS', category: 'Région', description: 'Voir toutes les régions' },
  { name: 'READ_SINGLE_REGION', category: 'Région', description: 'Voir une région' },
  { name: 'UPDATE_REGION', category: 'Région', description: 'Modifier une région' },
  { name: 'DELETE_REGION', category: 'Région', description: 'Supprimer une région' },

  // Department permissions
  { name: 'CREATE_DEPARTMENT', category: 'Département', description: 'Créer un département' },
  { name: 'READ_ALL_DEPARTMENTS', category: 'Département', description: 'Voir tous les départements' },
  { name: 'READ_SINGLE_DEPARTMENT', category: 'Département', description: 'Voir un département' },
  { name: 'UPDATE_DEPARTMENT', category: 'Département', description: 'Modifier un département' },
  { name: 'DELETE_DEPARTMENT', category: 'Département', description: 'Supprimer un département' },

  // Municipality permissions
  { name: 'CREATE_MUNICIPALITY', category: 'Commune', description: 'Créer une municipalité' },
  { name: 'READ_ALL_MUNICIPALITIES', category: 'Commune', description: 'Voir toutes les municipalités' },
  { name: 'READ_SINGLE_MUNICIPALITY', category: 'Commune', description: 'Voir une municipalité' },
  { name: 'UPDATE_MUNICIPALITY', category: 'Commune', description: 'Modifier une municipalité' },
  { name: 'DELETE_MUNICIPALITY', category: 'Commune', description: 'Supprimer une municipalité' },

  // Reporting permissions
  { name: 'ACCESS_REPORTING', category: 'Reporting', description: 'Accès au menu reporting' },
  { name: 'ACCESS_REPORTING_ORG_UNIT', category: 'Reporting', description: 'Accès reporting unité organisationnelle' },

  // Settings access permission
  { name: 'ACCESS_SETTINGS', category: 'Paramètres', description: 'Accès paramètres' },
 ];

 for (const perm of permissions) {
  await prisma.permission.create({ data: perm });
 }

 const mauritaniaData = [
  {
   region: {
    name: 'Hodh Chargui',
    latitude: null, // Add actual latitude
    longitude: null, // Add actual longitude
    status: true,
    createdBy: 'system',
   },
   departments: [
    {
     name: 'Amourj',
     latitude: null, // Add actual latitude
     longitude: null, // Add actual longitude
     status: true,
     municipalities: [
      { name: 'Amourj', latitude: null, longitude: null, status: true },
      { name: 'Bougadoum', latitude: null, longitude: null, status: true },
      { name: 'Diegui', latitude: null, longitude: null, status: true },
      { name: 'LGDOUR', latitude: null, longitude: null, status: true },
      { name: 'OUM ECHEICH', latitude: null, longitude: null, status: true },
     ],
    },
    {
     name: 'Bassiknou',
     latitude: null,
     longitude: null,
     status: true,
     municipalities: [
      { name: 'Bassiknou', latitude: null, longitude: null, status: true },
      { name: 'Dhar', latitude: null, longitude: null, status: true },
      { name: 'El Megve', latitude: null, longitude: null, status: true },
      { name: 'Vassala', latitude: null, longitude: null, status: true },
     ],
    },
    {
     name: 'Djiguenni',
     latitude: null,
     longitude: null,
     status: true,
     municipalities: [
      { name: 'Aoueinat Zbel', latitude: null, longitude: null, status: true },
      { name: 'Beneamane1', latitude: null, longitude: null, status: true },
      { name: 'Djiguenni', latitude: null, longitude: null, status: true },
      { name: 'El Mebrouk', latitude: null, longitude: null, status: true },
      { name: 'Feireni', latitude: null, longitude: null, status: true },
      { name: 'Gasr El Barka', latitude: null, longitude: null, status: true },
      { name: 'Ghlig Ehel Boyé', latitude: null, longitude: null, status: true },
     ],
    },
    {
     name: "N'beiket Lahwach",
     latitude: null,
     longitude: null,
     status: true,
     municipalities: [{ name: "N'Beiket Lahwach", latitude: null, longitude: null, status: true }],
    },
    {
     name: 'Néma',
     latitude: null,
     longitude: null,
     status: true,
     municipalities: [
      { name: 'Beribave', latitude: null, longitude: null, status: true },
      { name: 'Hassi Etile', latitude: null, longitude: null, status: true },
      { name: 'Jreif', latitude: null, longitude: null, status: true },
      { name: 'Mabrouk', latitude: null, longitude: null, status: true },
      { name: 'Néma', latitude: null, longitude: null, status: true },
      { name: 'Noual', latitude: null, longitude: null, status: true },
      { name: 'Oum Avnadech', latitude: null, longitude: null, status: true },
     ],
    },
    {
     name: 'Oualata',
     latitude: null,
     longitude: null,
     status: true,
     municipalities: [
      { name: 'Elbatene', latitude: null, longitude: null, status: true },
      { name: 'Oualata', latitude: null, longitude: null, status: true },
     ],
    },
    {
     name: 'Timbedra',
     latitude: null,
     longitude: null,
     status: true,
     municipalities: [
      { name: 'Bousteila', latitude: null, longitude: null, status: true },
      { name: 'Etouil', latitude: null, longitude: null, status: true },
      { name: "Hassi M'Hadi", latitude: null, longitude: null, status: true },
      { name: 'Koumbi Saleh', latitude: null, longitude: null, status: true },
      { name: 'Timbedra', latitude: null, longitude: null, status: true },
     ],
    },
   ],
  },
 ];

 for (const regionData of mauritaniaData) {
  const createdRegion = await prisma.region.create({
   data: regionData.region,
  });

  for (const departmentData of regionData.departments) {
   const { municipalities, ...departmentWithoutMunicipalities } = departmentData;

   const createdDepartment = await prisma.department.create({
    data: {
     ...departmentWithoutMunicipalities,
     regionUuid: createdRegion.uuid,
    },
   });

   for (const communeData of municipalities) {
    await prisma.municipality.create({
     data: {
      ...communeData,
      departmentUuid: createdDepartment.uuid,
      regionUuid: createdRegion.uuid,
     },
    });
   }
  }
 }

 // Seed roles
 const adminRole = await prisma.role.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Admin',
   description: 'Administrator with full permissions',
   createdBy: 'system',
  },
 });

 const userRole = await prisma.role.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'User',
   description: 'Standard user role',
   createdBy: 'system',
  },
 });

 // Assign permissions to admin role
 const allPermissions = await prisma.permission.findMany();
 await prisma.rolePermission.createMany({
  data: allPermissions.map(permission => ({
   roleId: adminRole.id,
   permissionId: permission.id,
  })),
 });

 // Seed users
 // Hash passwords
 const { BCRYPT_PASSWORD, SALT_ROUNDS } = process.env;
 const hashedPassword = bcrypt.hashSync(`password${BCRYPT_PASSWORD}`, parseInt(SALT_ROUNDS as string, 10));

 await prisma.user.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Admin User',
   email: 'admin@admin.com',
   phone: faker.phone.number().slice(0, 10),
   password: hashedPassword,
   lang: 'fr',
   roleUuid: adminRole.uuid,
   createdBy: 'system',
  },
 });

 // Seed organization unit
 const organizationUnit = await prisma.organizationUnit.create({
  data: {
   uuid: faker.string.uuid(),
   abbreviation: 'HR',
   name: 'Human Resources',
   status: true,
   createdBy: 'system',
  },
 });

 // Seed employees
 const employeeData = [
  {
   user: {
    uuid: faker.string.uuid(),
    name: 'John Doe',
    email: 'johndoe@example.com',
    phone: faker.phone.number().slice(0, 10),
    password: hashedPassword,
    lang: 'fr',
    roleUuid: userRole.uuid,
    createdBy: 'system',
   },
   employee: {
    uuid: faker.string.uuid(),
    jobTitle: 'Developer',
    organizationUnitUuid: organizationUnit.uuid,
    floor: '3rd',
    office: 'A101',
   },
  },
  {
   user: {
    uuid: faker.string.uuid(),
    name: 'Jane Smith',
    email: 'janesmith@example.com',
    phone: faker.phone.number().slice(0, 10),
    password: hashedPassword,
    lang: 'fr',
    roleUuid: userRole.uuid,
    createdBy: 'system',
   },
   employee: {
    uuid: faker.string.uuid(),
    jobTitle: 'Project Manager',
    organizationUnitUuid: organizationUnit.uuid,
    floor: '2nd',
    office: 'B202',
   },
  },
 ];

 for (const { user, employee } of employeeData) {
  const createdUser = await prisma.user.create({
   data: user,
  });
  await prisma.employee.create({
   data: {
    ...employee,
    userUuid: createdUser.uuid,
   },
  });
 }

 // Seed suppliers
 const supplier = await prisma.supplier.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Vehicle Supplier Inc.',
   taxId: faker.string.uuid().slice(0, 10),
   email: 'supplier@example.com',
   phone: '9876543210',
   address: faker.location.streetAddress(),
   status: true,
   createdBy: 'system',
  },
 });

 // Seed vehicle brand, model, and fuel type
 const brand = await prisma.vehicleBrand.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Toyota',
   status: true,
   createdBy: 'system',
  },
 });

 const model = await prisma.vehicleModel.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Corolla',
   brandUuid: brand.uuid,
   status: true,
   createdBy: 'system',
  },
 });

 const fuelType = await prisma.fuelType.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Diesel',
   unitPrice: faker.number.float({ min: 1, max: 3 }),
   status: true,
   createdBy: 'system',
  },
 });

 const vehicleTypes = await prisma.vehicleType.createMany({
  data: [
   {
    uuid: faker.string.uuid(),
    name: 'SUV',
    status: true,
    createdBy: 'system',
   },
   {
    uuid: faker.string.uuid(),
    name: 'Sedan',
    status: true,
    createdBy: 'system',
   },
   {
    uuid: faker.string.uuid(),
    name: 'Truck',
    status: true,
    createdBy: 'system',
   },
  ],
 });

 const fundingSources = await prisma.fundingSource.createMany({
  data: [
   {
    uuid: faker.string.uuid(),
    name: 'Government Grant',
    status: true,
    createdBy: 'system',
   },
   {
    uuid: faker.string.uuid(),
    name: 'Private Investor',
    status: true,
    createdBy: 'system',
   },
   {
    uuid: faker.string.uuid(),
    name: 'Company Funds',
    status: true,
    createdBy: 'system',
   },
  ],
 });

 const vehicleState = await prisma.vehicleState.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Operational',
   colorCode: '#00FF00',
   status: true,
   createdBy: 'system',
  },
 });

 const vehicleType = await prisma.vehicleType.findFirst();
 const fundingSource = await prisma.fundingSource.findFirst();

 // Seed vehicle
 const vehicle = await prisma.vehicle.create({
  data: {
   uuid: faker.string.uuid(),
   brandUuid: brand.uuid,
   modelUuid: model.uuid,
   fuelTypeUuid: fuelType.uuid,
   vehicleTypeUuid: vehicleType?.uuid,
   fundingSourceUuid: fundingSource?.uuid,
   stateUuid: vehicleState.uuid,
   supplierUuid: supplier.uuid,
   year: 2020,
   licensePlate: faker.vehicle.vrm(),
   vin: faker.vehicle.vin(),
   mileage: 15000,
   acquisitionDate: faker.date.past(),
   status: 'AVAILABLE',
   createdBy: 'system',
  },
 });

 const employee = await prisma.employee.findFirst();

 if (employee) {
  const mission = await prisma.mission.create({
   data: {
    uuid: faker.string.uuid(),
    objective: 'Inspect IT infrastructure',
    description: 'A mission to inspect the IT setup in the remote office.',
    startDate: new Date(),
    endDate: faker.date.future(),
    days: 5,
    chiefUuid: employee.uuid,
    organizationUnitUuid: organizationUnit.uuid,
    missionType: 'INTERNAL',
    status: 'InInitialization',
   },
  });

  const employeesToAssign = await prisma.employee.findMany({
   take: 3,
  });

  for (const employee of employeesToAssign) {
   await prisma.missionParticipant.create({
    data: {
     missionUuid: mission.uuid,
     employeeUuid: employee.uuid,
     missionFee: faker.number.float({ min: 1, max: 3 }),
    },
   });
  }

  await prisma.missionVehicle.create({
   data: {
    missionUuid: mission.uuid,
    vehicleUuid: vehicle.uuid,
   },
  });

  await prisma.missionFuel.create({
   data: {
    missionUuid: mission.uuid,
    fuelTypeUuid: fuelType.uuid,
    quantity: faker.number.float({ min: 10, max: 100 }),
    unitPrice: faker.number.float({ min: 1, max: 3 }),
   },
  });
 }

 const costTypes = ['Maintenance', 'Repair', 'Acquisition'].map(type => ({
  uuid: faker.string.uuid(),
  name: type,
  createdBy: 'system',
 }));
 await prisma.costType.createMany({ data: costTypes });

 // Seed document types
 const documentType = await prisma.documentType.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Insurance',
   status: true,
   createdBy: 'system',
  },
 });

 // Seed documents
 await prisma.document.create({
  data: {
   uuid: faker.string.uuid(),
   vehicleUuid: vehicle.uuid,
   title: 'Vehicle Insurance',
   documentTypeUuid: documentType.uuid,
   fileOriginalName: 'insurance.pdf',
   fileId: faker.string.uuid(),
   issueDate: faker.date.past(),
   expiryDate: faker.date.future(),
   alertThreshold: 30,
   notes: 'Renew annually',
   status: true,
   createdBy: 'system',
  },
 });

 // Seed maintenance types
 const maintenanceType = await prisma.maintenanceType.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Oil Change',
   status: true,
   createdBy: 'system',
  },
 });

 // Seed maintenance schedule
 const maintenanceSchedule = await prisma.maintenanceSchedule.create({
  data: {
   uuid: faker.string.uuid(),
   vehicleUuid: vehicle.uuid,
   maintenanceTypeUuid: maintenanceType.uuid,
   status: true,
   renewFrequency: 90,
   lastMaintenanceDate: faker.date.past(),
   nextMaintenanceDate: faker.date.future(),
   alertThreshold: 15,
   createdBy: 'system',
  },
 });

 // Seed maintenance interventions
 await prisma.maintenanceIntervention.create({
  data: {
   uuid: faker.string.uuid(),
   vehicleUuid: vehicle.uuid,
   maintenanceTypeUuid: maintenanceType.uuid,
   maintenanceScheduleUuid: maintenanceSchedule.uuid,
   maintenanceDate: faker.date.recent(),
   description: 'Routine oil change',
   createdBy: 'system',
  },
 });

 await prisma.maintenanceIntervention.create({
  data: {
   uuid: faker.string.uuid(),
   vehicleUuid: vehicle.uuid,
   maintenanceTypeUuid: maintenanceType.uuid,
   maintenanceDate: faker.date.recent(),
   description: 'Emergency repair without schedule',
   createdBy: 'system',
  },
 });

 console.log('Seeding completed successfully!');
}

if (process.env.NODE_ENV === 'development') {
 main()
  .catch(e => {
   console.error(e);
   process.exit(1);
  })
  .finally(async () => {
   await prisma.$disconnect();
  });
}
