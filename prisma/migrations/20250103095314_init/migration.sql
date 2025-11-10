-- CreateEnum
CREATE TYPE "VehicleStatus" AS ENUM ('AVAILABLE', 'IN_USE', 'UNDER_MAINTENANCE', 'OUT_OF_SERVICE', 'RETIRED');

-- CreateEnum
CREATE TYPE "AssignmentRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "MissionType" AS ENUM ('INTERNAL', 'EXTERNAL');

-- CreateEnum
CREATE TYPE "MissionStatus" AS ENUM ('InInitialization', 'Refused', 'InProgramming', 'Validated', 'InProgress', 'Completed');

-- CreateTable
CREATE TABLE "tokens" (
    "id" SERIAL NOT NULL,
    "identifiant" VARCHAR(40) NOT NULL,
    "user_id" INTEGER NOT NULL,
    "expire_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),

    CONSTRAINT "tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(100),
    "lang" CHAR(2) NOT NULL DEFAULT 'fr',
    "phone" VARCHAR(20) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "password" VARCHAR(255),
    "photo" VARCHAR(255),
    "reset_token" VARCHAR(100),
    "reset_token_expiry" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),
    "role_uuid" CHAR(36),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employees" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "job_title" VARCHAR(50),
    "organization_unit_uuid" CHAR(36) NOT NULL,
    "user_uuid" CHAR(36) NOT NULL,
    "floor" VARCHAR(10),
    "office" VARCHAR(20),
    "can_logged_in" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "employees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organization_units" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "abbreviation" VARCHAR(100) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "parent_uuid" CHAR(36),
    "region_uuid" CHAR(36),
    "department_uuid" CHAR(36),
    "municipality_uuid" CHAR(36),
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "organization_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "description" VARCHAR(100) NOT NULL,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "roleId" INTEGER NOT NULL,
    "permissionId" INTEGER NOT NULL,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("roleId","permissionId")
);

-- CreateTable
CREATE TABLE "suppliers" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "tax_id" VARCHAR(50) NOT NULL,
    "email" VARCHAR(100),
    "phone" VARCHAR(20),
    "address" VARCHAR(255),
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle_brands" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "vehicle_brands_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle_models" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "brand_uuid" CHAR(36) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "vehicle_models_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fuel_types" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "unit_price" DOUBLE PRECISION,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "fuel_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle_states" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "color_code" VARCHAR(7) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "vehicle_states_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicles" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "brand_uuid" CHAR(36) NOT NULL,
    "model_uuid" CHAR(36) NOT NULL,
    "fuel_type_uuid" CHAR(36) NOT NULL,
    "state_uuid" CHAR(36) NOT NULL,
    "year" INTEGER NOT NULL,
    "license_plate" VARCHAR(20) NOT NULL,
    "vin" CHAR(17) NOT NULL,
    "mileage" INTEGER NOT NULL,
    "acquisition_date" TIMESTAMP(3),
    "status" "VehicleStatus" NOT NULL DEFAULT 'AVAILABLE',
    "supplier_uuid" CHAR(36) NOT NULL,
    "vehicle_type_uuid" CHAR(36),
    "founding_source_uuid" CHAR(36),
    "technical_sheet" VARCHAR(255),
    "organization_unit_uuid" CHAR(36),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assignment_requests" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "reference" CHAR(100),
    "employee_uuid" CHAR(36) NOT NULL,
    "vehicle_uuid" CHAR(36) NOT NULL,
    "organization_unit_uuid" CHAR(36) NOT NULL,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "status" "AssignmentRequestStatus" NOT NULL DEFAULT 'PENDING',
    "reason" VARCHAR(255),
    "request_date" TIMESTAMP(3) NOT NULL,
    "processed_by_uuid" VARCHAR(36),
    "processed_at" TIMESTAMP(3),
    "processedComments" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "assignment_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_types" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "maintenance_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_types" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "document_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cost_types" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "cost_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "vehicle_uuid" CHAR(36),
    "title" VARCHAR(100) NOT NULL,
    "document_type_uuid" CHAR(36) NOT NULL,
    "file_original_name" VARCHAR(255),
    "file_id" VARCHAR(255),
    "issue_date" TIMESTAMP(3),
    "expiry_date" TIMESTAMP(3),
    "alert_threshold" INTEGER DEFAULT 7,
    "notes" VARCHAR(255),
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_schedules" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "reference" CHAR(50),
    "vehicle_uuid" CHAR(36) NOT NULL,
    "maintenance_type_uuid" CHAR(36) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "renew_frequency" INTEGER NOT NULL,
    "last_maintenance_date" TIMESTAMP(3),
    "next_maintenance_date" TIMESTAMP(3),
    "alert_threshold" INTEGER NOT NULL DEFAULT 7,
    "last_alert_date" TIMESTAMP(3),
    "next_alert_date" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "maintenance_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mainenance_interventions" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "reference" CHAR(100),
    "preventive_maintenance_uuid" CHAR(36),
    "vehicle_uuid" CHAR(36) NOT NULL,
    "maintenance_type_uuid" CHAR(36) NOT NULL,
    "maintenance_date" TIMESTAMP(3) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "mainenance_interventions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "regions" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "regions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departments" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "region_uuid" CHAR(36) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "municipalities" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "department_uuid" CHAR(36) NOT NULL,
    "region_uuid" CHAR(36) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "municipalities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mission" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "objective" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "days" INTEGER NOT NULL,
    "organization_unit_uuid" CHAR(36) NOT NULL,
    "chief_uuid" CHAR(36) NOT NULL,
    "mission_type" "MissionType" NOT NULL,
    "region_uuid" CHAR(36),
    "department_uuid" CHAR(36),
    "municipality_uuid" CHAR(36),
    "country" VARCHAR(100),
    "status" "MissionStatus" NOT NULL DEFAULT 'InInitialization',
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Mission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MissionParticipant" (
    "id" SERIAL NOT NULL,
    "mission_uuid" CHAR(36) NOT NULL,
    "employee_uuid" CHAR(36) NOT NULL,
    "unit_price" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "MissionParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MissionVehicle" (
    "id" SERIAL NOT NULL,
    "mission_uuid" CHAR(36) NOT NULL,
    "vehicle_uuid" CHAR(36) NOT NULL,

    CONSTRAINT "MissionVehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MissionFuel" (
    "id" SERIAL NOT NULL,
    "mission_uuid" CHAR(36) NOT NULL,
    "fuel_type_uuid" CHAR(36) NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit_price" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "MissionFuel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle_types" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "vehicle_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "funding_sources" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(36),
    "updated_by" VARCHAR(36),

    CONSTRAINT "funding_sources_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tokens_identifiant_key" ON "tokens"("identifiant");

-- CreateIndex
CREATE INDEX "tokens_identifiant_idx" ON "tokens"("identifiant");

-- CreateIndex
CREATE UNIQUE INDEX "users_uuid_key" ON "users"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_key" ON "users"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "employees_uuid_key" ON "employees"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "employees_user_uuid_key" ON "employees"("user_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "organization_units_uuid_key" ON "organization_units"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "organization_units_abbreviation_key" ON "organization_units"("abbreviation");

-- CreateIndex
CREATE INDEX "organization_units_uuid_idx" ON "organization_units"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "roles_uuid_key" ON "roles"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_uuid_key" ON "permissions"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_name_key" ON "permissions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "suppliers_uuid_key" ON "suppliers"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "suppliers_name_key" ON "suppliers"("name");

-- CreateIndex
CREATE UNIQUE INDEX "suppliers_tax_id_key" ON "suppliers"("tax_id");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_brands_uuid_key" ON "vehicle_brands"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_brands_name_key" ON "vehicle_brands"("name");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_models_uuid_key" ON "vehicle_models"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_models_name_key" ON "vehicle_models"("name");

-- CreateIndex
CREATE INDEX "vehicle_models_uuid_brand_uuid_name_idx" ON "vehicle_models"("uuid", "brand_uuid", "name");

-- CreateIndex
CREATE UNIQUE INDEX "fuel_types_uuid_key" ON "fuel_types"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "fuel_types_name_key" ON "fuel_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_states_uuid_key" ON "vehicle_states"("uuid");

-- CreateIndex
CREATE INDEX "vehicle_states_uuid_idx" ON "vehicle_states"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_uuid_key" ON "vehicles"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_license_plate_key" ON "vehicles"("license_plate");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_vin_key" ON "vehicles"("vin");

-- CreateIndex
CREATE UNIQUE INDEX "assignment_requests_uuid_key" ON "assignment_requests"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "assignment_requests_reference_key" ON "assignment_requests"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_types_uuid_key" ON "maintenance_types"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_types_name_key" ON "maintenance_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "document_types_uuid_key" ON "document_types"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "document_types_name_key" ON "document_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "cost_types_uuid_key" ON "cost_types"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "cost_types_name_key" ON "cost_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "documents_uuid_key" ON "documents"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "documents_file_id_key" ON "documents"("file_id");

-- CreateIndex
CREATE UNIQUE INDEX "documents_vehicle_uuid_title_key" ON "documents"("vehicle_uuid", "title");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_schedules_uuid_key" ON "maintenance_schedules"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_schedules_vehicle_uuid_maintenance_type_uuid_key" ON "maintenance_schedules"("vehicle_uuid", "maintenance_type_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "mainenance_interventions_uuid_key" ON "mainenance_interventions"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "regions_uuid_key" ON "regions"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "regions_name_key" ON "regions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "departments_uuid_key" ON "departments"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "departments_name_region_uuid_key" ON "departments"("name", "region_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "municipalities_uuid_key" ON "municipalities"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "municipalities_name_department_uuid_region_uuid_key" ON "municipalities"("name", "department_uuid", "region_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "Mission_uuid_key" ON "Mission"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "MissionParticipant_mission_uuid_employee_uuid_key" ON "MissionParticipant"("mission_uuid", "employee_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "MissionVehicle_mission_uuid_vehicle_uuid_key" ON "MissionVehicle"("mission_uuid", "vehicle_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_types_uuid_key" ON "vehicle_types"("uuid");

-- CreateIndex
CREATE INDEX "vehicle_types_uuid_idx" ON "vehicle_types"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "funding_sources_uuid_key" ON "funding_sources"("uuid");

-- CreateIndex
CREATE INDEX "funding_sources_uuid_idx" ON "funding_sources"("uuid");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_uuid_fkey" FOREIGN KEY ("role_uuid") REFERENCES "roles"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_organization_unit_uuid_fkey" FOREIGN KEY ("organization_unit_uuid") REFERENCES "organization_units"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "users"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_units" ADD CONSTRAINT "organization_units_parent_uuid_fkey" FOREIGN KEY ("parent_uuid") REFERENCES "organization_units"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_units" ADD CONSTRAINT "organization_units_region_uuid_fkey" FOREIGN KEY ("region_uuid") REFERENCES "regions"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_units" ADD CONSTRAINT "organization_units_department_uuid_fkey" FOREIGN KEY ("department_uuid") REFERENCES "departments"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_units" ADD CONSTRAINT "organization_units_municipality_uuid_fkey" FOREIGN KEY ("municipality_uuid") REFERENCES "municipalities"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicle_models" ADD CONSTRAINT "vehicle_models_brand_uuid_fkey" FOREIGN KEY ("brand_uuid") REFERENCES "vehicle_brands"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_brand_uuid_fkey" FOREIGN KEY ("brand_uuid") REFERENCES "vehicle_brands"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_model_uuid_fkey" FOREIGN KEY ("model_uuid") REFERENCES "vehicle_models"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_fuel_type_uuid_fkey" FOREIGN KEY ("fuel_type_uuid") REFERENCES "fuel_types"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_state_uuid_fkey" FOREIGN KEY ("state_uuid") REFERENCES "vehicle_states"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_supplier_uuid_fkey" FOREIGN KEY ("supplier_uuid") REFERENCES "suppliers"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_vehicle_type_uuid_fkey" FOREIGN KEY ("vehicle_type_uuid") REFERENCES "vehicle_types"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_founding_source_uuid_fkey" FOREIGN KEY ("founding_source_uuid") REFERENCES "funding_sources"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_organization_unit_uuid_fkey" FOREIGN KEY ("organization_unit_uuid") REFERENCES "organization_units"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assignment_requests" ADD CONSTRAINT "assignment_requests_employee_uuid_fkey" FOREIGN KEY ("employee_uuid") REFERENCES "employees"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assignment_requests" ADD CONSTRAINT "assignment_requests_vehicle_uuid_fkey" FOREIGN KEY ("vehicle_uuid") REFERENCES "vehicles"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assignment_requests" ADD CONSTRAINT "assignment_requests_organization_unit_uuid_fkey" FOREIGN KEY ("organization_unit_uuid") REFERENCES "organization_units"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assignment_requests" ADD CONSTRAINT "assignment_requests_processed_by_uuid_fkey" FOREIGN KEY ("processed_by_uuid") REFERENCES "users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_vehicle_uuid_fkey" FOREIGN KEY ("vehicle_uuid") REFERENCES "vehicles"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_document_type_uuid_fkey" FOREIGN KEY ("document_type_uuid") REFERENCES "document_types"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_schedules" ADD CONSTRAINT "maintenance_schedules_vehicle_uuid_fkey" FOREIGN KEY ("vehicle_uuid") REFERENCES "vehicles"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_schedules" ADD CONSTRAINT "maintenance_schedules_maintenance_type_uuid_fkey" FOREIGN KEY ("maintenance_type_uuid") REFERENCES "maintenance_types"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mainenance_interventions" ADD CONSTRAINT "mainenance_interventions_preventive_maintenance_uuid_fkey" FOREIGN KEY ("preventive_maintenance_uuid") REFERENCES "maintenance_schedules"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mainenance_interventions" ADD CONSTRAINT "mainenance_interventions_vehicle_uuid_fkey" FOREIGN KEY ("vehicle_uuid") REFERENCES "vehicles"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mainenance_interventions" ADD CONSTRAINT "mainenance_interventions_maintenance_type_uuid_fkey" FOREIGN KEY ("maintenance_type_uuid") REFERENCES "maintenance_types"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_region_uuid_fkey" FOREIGN KEY ("region_uuid") REFERENCES "regions"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "municipalities" ADD CONSTRAINT "municipalities_department_uuid_fkey" FOREIGN KEY ("department_uuid") REFERENCES "departments"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "municipalities" ADD CONSTRAINT "municipalities_region_uuid_fkey" FOREIGN KEY ("region_uuid") REFERENCES "regions"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mission" ADD CONSTRAINT "Mission_organization_unit_uuid_fkey" FOREIGN KEY ("organization_unit_uuid") REFERENCES "organization_units"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mission" ADD CONSTRAINT "Mission_chief_uuid_fkey" FOREIGN KEY ("chief_uuid") REFERENCES "employees"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mission" ADD CONSTRAINT "Mission_region_uuid_fkey" FOREIGN KEY ("region_uuid") REFERENCES "regions"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mission" ADD CONSTRAINT "Mission_department_uuid_fkey" FOREIGN KEY ("department_uuid") REFERENCES "departments"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mission" ADD CONSTRAINT "Mission_municipality_uuid_fkey" FOREIGN KEY ("municipality_uuid") REFERENCES "municipalities"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionParticipant" ADD CONSTRAINT "MissionParticipant_mission_uuid_fkey" FOREIGN KEY ("mission_uuid") REFERENCES "Mission"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionParticipant" ADD CONSTRAINT "MissionParticipant_employee_uuid_fkey" FOREIGN KEY ("employee_uuid") REFERENCES "employees"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionVehicle" ADD CONSTRAINT "MissionVehicle_mission_uuid_fkey" FOREIGN KEY ("mission_uuid") REFERENCES "Mission"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionVehicle" ADD CONSTRAINT "MissionVehicle_vehicle_uuid_fkey" FOREIGN KEY ("vehicle_uuid") REFERENCES "vehicles"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionFuel" ADD CONSTRAINT "MissionFuel_mission_uuid_fkey" FOREIGN KEY ("mission_uuid") REFERENCES "Mission"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionFuel" ADD CONSTRAINT "MissionFuel_fuel_type_uuid_fkey" FOREIGN KEY ("fuel_type_uuid") REFERENCES "fuel_types"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
