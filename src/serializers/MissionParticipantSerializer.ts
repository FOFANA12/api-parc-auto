import { IMissionParticipant } from '@interfaces/missionParticipantInterfaces';

export const MissionParticipantSerializer = {
 serialize(entity: IMissionParticipant): object {
  return {
   id: entity.id,
   name: entity.employee.user.name,
   email: entity.employee.user.email,
   phone: entity.employee.user.phone,
   missionFee: entity.missionFee,
  };
 },

 serializeArrayForList(entities: IMissionParticipant[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   name: entity.employee.user.name,
   email: entity.employee.user.email,
   phone: entity.employee.user.phone,
   missionFee: entity.missionFee,
  }));
 },
};
