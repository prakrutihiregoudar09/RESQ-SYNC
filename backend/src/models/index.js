import User from './User.js';
import Organisation from './Organisation.js';
import Incident from './Incident.js';
import AssistanceRequest, { ASSISTANCE_STAGES } from './AssistanceRequest.js';
import RequestProgressHistory from './RequestProgressHistory.js';
import Resource from './Resource.js';
import Notification from './Notification.js';
import CoordinationTask from './CoordinationTask.js';

// Define Sequelize relational associations across all 8 MySQL tables

// Organisation <-> User (1:Many)
Organisation.hasMany(User, {
  foreignKey: 'organisationId',
  as: 'members',
});
User.belongsTo(Organisation, {
  foreignKey: 'organisationId',
  as: 'organisation',
});

// User <-> Incident (1:Many)
User.hasMany(Incident, {
  foreignKey: 'citizenId',
  as: 'incidents',
});
Incident.belongsTo(User, {
  foreignKey: 'citizenId',
  as: 'citizen',
});

// User <-> AssistanceRequest (1:Many)
User.hasMany(AssistanceRequest, {
  foreignKey: 'citizenId',
  as: 'assistanceRequests',
});
AssistanceRequest.belongsTo(User, {
  foreignKey: 'citizenId',
  as: 'citizen',
});

// Organisation <-> AssistanceRequest (1:Many)
Organisation.hasMany(AssistanceRequest, {
  foreignKey: 'assignedOrganisationId',
  as: 'assignedRequests',
});
AssistanceRequest.belongsTo(Organisation, {
  foreignKey: 'assignedOrganisationId',
  as: 'assignedOrganisation',
});

// AssistanceRequest <-> RequestProgressHistory (1:Many)
AssistanceRequest.hasMany(RequestProgressHistory, {
  foreignKey: 'assistanceRequestId',
  as: 'stageHistory',
  onDelete: 'CASCADE',
});
RequestProgressHistory.belongsTo(AssistanceRequest, {
  foreignKey: 'assistanceRequestId',
  as: 'assistanceRequest',
});

// Organisation <-> Resource (1:Many)
Organisation.hasMany(Resource, {
  foreignKey: 'organisationId',
  as: 'resources',
});
Resource.belongsTo(Organisation, {
  foreignKey: 'organisationId',
  as: 'organisation',
});

// User <-> Notification (1:Many)
User.hasMany(Notification, {
  foreignKey: 'userId',
  as: 'notifications',
});
Notification.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// Organisation / Incident <-> CoordinationTask
Organisation.hasMany(CoordinationTask, {
  foreignKey: 'assignedOrganisationId',
  as: 'assignedTasks',
});
CoordinationTask.belongsTo(Organisation, {
  foreignKey: 'assignedOrganisationId',
  as: 'assignedOrganisation',
});

Organisation.hasMany(CoordinationTask, {
  foreignKey: 'createdByOrganisationId',
  as: 'createdTasks',
});
CoordinationTask.belongsTo(Organisation, {
  foreignKey: 'createdByOrganisationId',
  as: 'createdByOrganisation',
});

Incident.hasMany(CoordinationTask, {
  foreignKey: 'relatedIncidentId',
  as: 'coordinationTasks',
});
CoordinationTask.belongsTo(Incident, {
  foreignKey: 'relatedIncidentId',
  as: 'relatedIncident',
});

export {
  User,
  Organisation,
  Incident,
  AssistanceRequest,
  ASSISTANCE_STAGES,
  RequestProgressHistory,
  Resource,
  Notification,
  CoordinationTask,
};
