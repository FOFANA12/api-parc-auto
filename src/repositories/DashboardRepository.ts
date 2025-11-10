import { Locale } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { missionStatuses, vehicleStatuses } from '@settings/static-data';
import { Request } from 'express';

export class DashboardRepository {
 // Combined method to fetch all dashboard data
 async getDashboardData(req: Request) {
  const [
   totalVehicles,
   vehicleStatusesWithCount,
   missionStatusesWithCount,
   vehicleStatesWithCount,
   interventionsCount,
   fundingSources,
   suppliers,
   maintenanceAlertsCount,
  ] = await Promise.all([
   this.getTotalVehicles(),
   this.getVehicleStatusesWithCount(req),
   this.getMissionStatusesWithCount(req),
   this.getVehicleStatesWithCount(),
   this.getInterventionsCount(),
   this.getFundingSources(),
   this.getSuppliers(),
   this.getMaintenanceAlertsCount(),
  ]);

  return {
   totalVehicles,
   vehicleStatuses: vehicleStatusesWithCount,
   missionStatuses: missionStatusesWithCount,
   vehicleStates: vehicleStatesWithCount,
   interventionsCount,
   fundingSources,
   suppliers,
   maintenanceAlertsCount,
  };
 }

 // Get the total number of vehicles
 async getTotalVehicles() {
  return prisma.vehicle.count();
 }

 // Get the number of vehicles grouped by their statuses
 async getVehicleStatusesWithCount(req: Request) {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  const statusCounts = await prisma.vehicle.groupBy({
   by: ['status'],
   _count: {
    status: true,
   },
  });

  // Map the statuses to include counts in a format suitable for bar chart
  return vehicleStatuses.map(status => {
   const countEntry = statusCounts.find(sc => sc.status === status.code) || { _count: { status: 0 } };
   return {
    name: status.name[currentLocale],
    value: countEntry._count.status,
    color: status.color,
   };
  });
 }

 // Get the number of missions grouped by their statuses
 async getMissionStatusesWithCount(req: Request) {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  const statusCounts = await prisma.mission.groupBy({
   by: ['status'],
   _count: {
    status: true,
   },
  });

  // Map the statuses to include counts in a format suitable for bar chart
  return missionStatuses.map(status => {
   const countEntry = statusCounts.find(sc => sc.status === status.code) || { _count: { status: 0 } };
   return {
    name: status.name[currentLocale],
    value: countEntry._count.status,
    color: status.color,
   };
  });
 }

 // Get vehicle states along with the number of vehicles in each state
 async getVehicleStatesWithCount() {
  return prisma.vehicleState
   .findMany({
    select: {
     id: true,
     name: true,
     colorCode: true,
     vehicles: {
      select: {
       id: true,
      },
     },
    },
   })
   .then(states => {
    return states.map(state => ({
     name: state.name,
     value: state.vehicles.length,
     color: state.colorCode,
    }));
   });
 }

 // Get the total number of maintenance interventions
 async getInterventionsCount() {
  return prisma.maintenanceIntervention.count();
 }

 // Get the total number of funding sources
 async getFundingSources() {
  return prisma.fundingSource.count();
 }

 // Get the total number of suppliers
 async getSuppliers() {
  return prisma.supplier.count();
 }

 // Get the total number of upcoming maintenance alerts
 async getMaintenanceAlertsCount() {
  const today = new Date();
  return prisma.maintenanceSchedule.count({
   where: {
    nextAlertDate: {
     lte: today,
    },
   },
  });
 }
}
