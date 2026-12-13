import { AppError } from './AppError.js';

/**
 * Validates and parses a positive integer route parameter (:id).
 */
export function parsePositiveIntId(rawId, label = 'ID') {
  const num = Number(rawId);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`Invalid ${label} format provided.`, 400);
  }
  return num;
}

/**
 * Formats an Incident Sequelize instance so API responses stay compatible with the frontend.
 */
export function formatIncident(incidentRow) {
  const plain = incidentRow.toJSON();
  if (plain.citizen) {
    plain.citizenId = plain.citizen;
    delete plain.citizen;
  }
  if (!Array.isArray(plain.photoPaths)) {
    plain.photoPaths = [];
  }
  return plain;
}

/**
 * Formats an AssistanceRequest Sequelize instance with populated citizen, assignedOrganisation, and stageHistory.
 */
export function formatAssistanceRequest(requestRow) {
  const plain = requestRow.toJSON();
  if (plain.citizen) {
    plain.citizenId = plain.citizen;
    delete plain.citizen;
  }
  plain.assignedOrganisation = plain.assignedOrganisation || null;
  return plain;
}

/**
 * Formats a Resource Sequelize instance with nested organisation info when loaded.
 */
export function formatResource(resourceRow) {
  const plain = resourceRow.toJSON();
  if (plain.organisation) {
    plain.organisationId = plain.organisation;
    delete plain.organisation;
  }
  return plain;
}

/**
 * Formats a CoordinationTask Sequelize instance for frontend display.
 */
export function formatCoordinationTask(taskRow) {
  const plain = taskRow.toJSON();
  plain.assignedOrganisation = plain.assignedOrganisation || null;
  plain.createdByOrganisation = plain.createdByOrganisation || null;
  plain.relatedIncident = plain.relatedIncident || null;
  return plain;
}
