import { Locale } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { missionStatuses, vehicleStatuses } from '@settings/static-data';
import { Request } from 'express';

export class DashboardOrganizationUnitRepository {
 async requirements(): Promise<{ organization_units: object[] }> {
  const organizationUnits = await prisma.organizationUnit.findMany({
   where: { status: true },
   select: { id: true, uuid: true, name: true, abbreviation: true },
  });

  return { organization_units: organizationUnits };
 }

 async getOrganizationUnitDashboard(req: Request) {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';
  const organizationUnitUuid = req.params.organizationUnitUuid;

  const [
   vehicleCount,
   vehicleStatuses,
   vehicleStates,
   vehicleCountByBrand,
   vehicleCountByModel,
   vehicleCountByType,
   missionStatuses,
  ] = await Promise.all([
   this.getVehicleCount(organizationUnitUuid),
   this.getVehicleStatuses(organizationUnitUuid, currentLocale),
   this.getVehicleStates(organizationUnitUuid),
   this.getVehicleCountByBrand(organizationUnitUuid),
   this.getVehicleCountByModel(organizationUnitUuid),
   this.getVehicleCountByType(organizationUnitUuid),
   this.getMissionStatuses(organizationUnitUuid, currentLocale),
  ]);

  return {
   vehicleCount,
   vehicleStatuses,
   vehicleStates,
   vehicleCountByBrand,
   vehicleCountByModel,
   vehicleCountByType,
   missionStatuses,
  };
 }

 async getVehicleCount(organizationUnitUuid: string) {
  return prisma.vehicle.count({
   where: {
    organizationUnitUuid,
   },
  });
 }

 async getVehicleStatuses(organizationUnitUuid: string, currentLocale: Locale) {
  const data = await prisma.vehicle.groupBy({
   by: ['status'],
   where: {
    organizationUnitUuid,
   },
   _count: {
    status: true,
   },
  });

  return vehicleStatuses.map(status => {
   const countEntry = data.find(sc => sc.status === status.code) || { _count: { status: 0 } };
   return {
    name: status.name[currentLocale],
    value: countEntry._count.status,
    color: status.color,
   };
  });
 }

 async getVehicleStates(organizationUnitUuid: string) {
  const states = await prisma.vehicleState.findMany({
   select: {
    name: true,
    colorCode: true,
    vehicles: {
     where: {
      organizationUnitUuid,
     },
     select: {
      id: true,
     },
    },
   },
  });

  return states.map(state => ({
   name: state.name,
   color: state.colorCode,
   value: state.vehicles.length,
  }));
 }

 async getVehicleCountByBrand(organizationUnitUuid: string) {
  const brands = await prisma.vehicleBrand.findMany({
   select: {
    name: true,
    vehicles: {
     where: {
      organizationUnitUuid,
     },
     select: {
      id: true,
     },
    },
   },
  });

  return brands.map(brand => ({
   name: brand.name,
   value: brand.vehicles.length,
  }));
 }

 async getVehicleCountByModel(organizationUnitUuid: string) {
  const models = await prisma.vehicleModel.findMany({
   select: {
    name: true,
    vehicles: {
     where: {
      organizationUnitUuid,
     },
     select: {
      id: true,
     },
    },
   },
  });

  return models.map(model => ({
   name: model.name,
   value: model.vehicles.length,
  }));
 }

 async getVehicleCountByType(organizationUnitUuid: string) {
  const types = await prisma.vehicleType.findMany({
   select: {
    name: true,
    vehicles: {
     where: {
      organizationUnitUuid,
     },
     select: {
      id: true,
     },
    },
   },
  });

  return types.map(type => ({
   name: type.name,
   value: type.vehicles.length,
  }));
 }

 async getMissionStatuses(organizationUnitUuid: string, currentLocale: Locale) {
  const data = await prisma.mission.groupBy({
   by: ['status'],
   where: {
    organizationUnitUuid,
   },
   _count: {
    status: true,
   },
  });

  return missionStatuses.map(status => {
   const countEntry = data.find(sc => sc.status === status.code) || { _count: { status: 0 } };
   return {
    name: status.name[currentLocale],
    value: countEntry._count.status,
    color: status.color,
   };
  });
 }
}
