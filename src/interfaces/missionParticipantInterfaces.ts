export interface IMissionParticipant {
 id: number;
 missionUuid: string;
 employeeUuid: string;
 missionFee: number;
 employee: {
  id: number;
  uuid: string;
  jobTitle: string | null;
  user: {
   name: string;
   email?: string | null;
   phone: string;
  };
 };
}
