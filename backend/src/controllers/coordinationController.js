import { Op } from 'sequelize';
import {
  AssistanceRequest,
  CoordinationTask,
  Incident,
  Organisation,
  Resource,
} from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import {
  formatAssistanceRequest,
  formatCoordinationTask,
  parsePositiveIntId,
} from '../utils/formatters.js';

const SAFE_ORG_ATTRIBUTES = [
  'id',
  'organisationName',
  'organisationType',
  'district',
  'state',
  'operationalStatus',
  'accreditationDetails',
];

const TASK_INCLUDES = [
  {
    model: Organisation,
    as: 'assignedOrganisation',
    attributes: ['id', 'organisationName', 'district'],
  },
  {
    model: Organisation,
    as: 'createdByOrganisation',
    attributes: ['id', 'organisationName', 'district'],
  },
  {
    model: Incident,
    as: 'relatedIncident',
    attributes: ['id', 'incidentId', 'disasterType', 'severity', 'location'],
  },
];

export async function listCoordinationOrganisations(_req, res, next) {
  try {
    const organisations = await Organisation.findAll({
      attributes: SAFE_ORG_ATTRIBUTES,
      order: [['organisationName', 'ASC']],
    });

    res.json({
      success: true,
      count: organisations.length,
      organisations,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCoordinationOrganisationDetails(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'organisation ID');
    const organisation = await Organisation.findByPk(id, {
      attributes: SAFE_ORG_ATTRIBUTES,
    });

    if (!organisation) {
      throw new AppError('Organisation not found.', 404);
    }

    const resources = await Resource.findAll({
      where: { organisationId: organisation.id },
      attributes: [
        'id',
        'resourceName',
        'resourceCategory',
        'availableQuantity',
        'unit',
        'availabilityStatus',
        'location',
      ],
    });

    res.json({
      success: true,
      organisation,
      resources,
    });
  } catch (error) {
    next(error);
  }
}

export async function createCoordinationTask(req, res, next) {
  try {
    if (!req.user.organisationId) {
      throw new AppError('Organisation profile is required.', 403);
    }

    const data = req.validatedBody;
    const targetOrg = await Organisation.findByPk(data.assignedOrganisation);
    if (!targetOrg) {
      throw new AppError('Assigned organisation not found.', 404);
    }

    const created = await CoordinationTask.create({
      taskTitle: data.taskTitle,
      description: data.description || '',
      assignedOrganisationId: targetOrg.id,
      createdByOrganisationId: req.user.organisationId,
      relatedIncidentId: data.relatedIncident || null,
      priority: data.priority,
    });

    const populated = await CoordinationTask.findByPk(created.id, {
      include: TASK_INCLUDES,
    });

    res.status(201).json({
      success: true,
      message: 'Coordination task created.',
      task: formatCoordinationTask(populated),
    });
  } catch (error) {
    next(error);
  }
}

export async function assignCoordinationTask(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'task ID');
    const targetOrg = await Organisation.findByPk(
      req.validatedBody.assignedOrganisation,
    );
    if (!targetOrg) {
      throw new AppError('Target organisation not found.', 404);
    }

    const task = await CoordinationTask.findByPk(id);
    if (!task) {
      throw new AppError('Coordination task not found.', 404);
    }

    await task.update({ assignedOrganisationId: targetOrg.id });

    const populated = await CoordinationTask.findByPk(task.id, {
      include: TASK_INCLUDES,
    });

    res.json({
      success: true,
      message: 'Task assigned to organisation.',
      task: formatCoordinationTask(populated),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCoordinationTaskStatus(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'task ID');
    const task = await CoordinationTask.findByPk(id);
    if (!task) {
      throw new AppError('Coordination task not found.', 404);
    }

    const userOrgId = Number(req.user.organisationId);
    const isAssigned = Number(task.assignedOrganisationId) === userOrgId;
    const isCreator = Number(task.createdByOrganisationId) === userOrgId;

    if (!isAssigned && !isCreator) {
      throw new AppError(
        'Access denied. Only the creating or assigned organisation can update task status.',
        403,
      );
    }

    await task.update({ status: req.validatedBody.status });

    const populated = await CoordinationTask.findByPk(task.id, {
      include: TASK_INCLUDES,
    });

    res.json({
      success: true,
      message: 'Task status updated.',
      task: formatCoordinationTask(populated),
    });
  } catch (error) {
    next(error);
  }
}

export async function getTasksForOrganisation(req, res, next) {
  try {
    const orgId = req.params.organisationId
      ? parsePositiveIntId(req.params.organisationId, 'organisation ID')
      : req.user.organisationId;

    if (!orgId) {
      throw new AppError('Organisation ID is required.', 400);
    }

    const where = req.params.organisationId
      ? { assignedOrganisationId: orgId }
      : {
          [Op.or]: [
            { assignedOrganisationId: orgId },
            { createdByOrganisationId: orgId },
          ],
        };

    const rows = await CoordinationTask.findAll({
      where,
      include: TASK_INCLUDES,
      order: [['createdDate', 'DESC']],
    });

    const tasks = rows.map(formatCoordinationTask);

    res.json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSharedAssistanceRequests(_req, res, next) {
  try {
    // Exclude sensitive personal citizen phone/email fields in shared inter-agency feed
    const rows = await AssistanceRequest.findAll({
      attributes: [
        'id',
        'requestId',
        'requestCategory',
        'description',
        'urgency',
        'location',
        'currentStatus',
        'assignedOrganisationId',
        'createdDate',
      ],
      include: [
        {
          model: Organisation,
          as: 'assignedOrganisation',
          attributes: ['id', 'organisationName', 'district'],
        },
      ],
      order: [['createdDate', 'DESC']],
    });

    const sharedRequests = rows.map(formatAssistanceRequest);

    res.json({
      success: true,
      count: sharedRequests.length,
      sharedRequests,
    });
  } catch (error) {
    next(error);
  }
}
