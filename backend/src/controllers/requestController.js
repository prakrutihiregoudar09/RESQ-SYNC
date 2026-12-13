import { sequelize } from '../config/database.js';
import {
  ASSISTANCE_STAGES,
  AssistanceRequest,
  Organisation,
  RequestProgressHistory,
  User,
} from '../models/index.js';
import { generateReadableId } from '../utils/idGenerator.js';
import { AppError } from '../utils/AppError.js';
import { getIO } from '../config/socket.js';
import {
  formatAssistanceRequest,
  parsePositiveIntId,
} from '../utils/formatters.js';

const REQUEST_INCLUDES = [
  {
    model: User,
    as: 'citizen',
    attributes: ['id', 'fullName', 'phone', 'district'],
  },
  {
    model: Organisation,
    as: 'assignedOrganisation',
    attributes: ['id', 'organisationName', 'organisationType', 'district', 'contactNumber'],
  },
  {
    model: RequestProgressHistory,
    as: 'stageHistory',
  },
];

export async function submitAssistanceRequest(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const data = req.validatedBody;

    const requestRow = await AssistanceRequest.create(
      {
        requestId: generateReadableId('REQ'),
        citizenId: req.user.id,
        requestCategory: data.requestCategory,
        description: data.description,
        urgency: data.urgency,
        location: data.location,
        contactNumber: data.contactNumber,
        currentStatus: 'Request Submitted',
      },
      { transaction },
    );

    await RequestProgressHistory.create(
      {
        assistanceRequestId: requestRow.id,
        stage: 'Request Submitted',
        note: 'Submitted by citizen',
      },
      { transaction },
    );

    await transaction.commit();

    const populated = await AssistanceRequest.findByPk(requestRow.id, {
      include: REQUEST_INCLUDES,
      order: [[{ model: RequestProgressHistory, as: 'stageHistory' }, 'id', 'ASC']],
    });

    res.status(201).json({
      success: true,
      message: 'Assistance request submitted.',
      request: formatAssistanceRequest(populated),
    });
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }
    next(error);
  }
}

export async function getMyAssistanceRequests(req, res, next) {
  try {
    const rows = await AssistanceRequest.findAll({
      where: { citizenId: req.user.id },
      include: REQUEST_INCLUDES,
      order: [
        ['createdDate', 'DESC'],
        [{ model: RequestProgressHistory, as: 'stageHistory' }, 'id', 'ASC'],
      ],
    });

    const requests = rows.map(formatAssistanceRequest);

    res.json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllAssistanceRequests(req, res, next) {
  try {
    const where = {};
    if (req.query.category) where.requestCategory = req.query.category;
    if (req.query.urgency) where.urgency = req.query.urgency;

    const rows = await AssistanceRequest.findAll({
      where,
      include: REQUEST_INCLUDES,
      order: [
        ['createdDate', 'DESC'],
        [{ model: RequestProgressHistory, as: 'stageHistory' }, 'id', 'ASC'],
      ],
    });

    const requests = rows.map(formatAssistanceRequest);

    res.json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAssistanceRequestById(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'request ID');
    const row = await AssistanceRequest.findByPk(id, {
      include: REQUEST_INCLUDES,
      order: [[{ model: RequestProgressHistory, as: 'stageHistory' }, 'id', 'ASC']],
    });

    if (!row) {
      throw new AppError('Assistance request not found.', 404);
    }

    if (req.user.role === 'citizen' && row.citizenId !== req.user.id) {
      throw new AppError(
        'Access denied. You can only view your own assistance requests.',
        403,
      );
    }

    res.json({
      success: true,
      request: formatAssistanceRequest(row),
    });
  } catch (error) {
    next(error);
  }
}

export async function assignOrganisationToRequest(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const id = parsePositiveIntId(req.params.id, 'request ID');
    const { organisationId, note } = req.validatedBody;

    const organisation = await Organisation.findByPk(organisationId);
    if (!organisation) {
      await transaction.rollback();
      throw new AppError('Target organisation not found.', 404);
    }

    const requestRow = await AssistanceRequest.findByPk(id);
    if (!requestRow) {
      await transaction.rollback();
      throw new AppError('Assistance request not found.', 404);
    }

    await requestRow.update(
      {
        assignedOrganisationId: organisation.id,
        currentStatus: 'Organisation Assigned',
      },
      { transaction },
    );

    await RequestProgressHistory.create(
      {
        assistanceRequestId: requestRow.id,
        stage: 'Organisation Assigned',
        note: note || `Assigned to ${organisation.organisationName}`,
      },
      { transaction },
    );

    await transaction.commit();

    const populated = await AssistanceRequest.findByPk(requestRow.id, {
      include: REQUEST_INCLUDES,
      order: [[{ model: RequestProgressHistory, as: 'stageHistory' }, 'id', 'ASC']],
    });

    const io = getIO();
    if (io) {
      io.to(`user:${requestRow.citizenId}`).emit('request:updated', {
        requestId: requestRow.requestId,
        currentStatus: requestRow.currentStatus,
      });
    }

    res.json({
      success: true,
      message: 'Organisation assigned to assistance request.',
      request: formatAssistanceRequest(populated),
    });
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }
    next(error);
  }
}

export async function updateAssistanceRequestStatus(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const id = parsePositiveIntId(req.params.id, 'request ID');
    const { currentStatus, note } = req.validatedBody;

    const requestRow = await AssistanceRequest.findByPk(id);
    if (!requestRow) {
      await transaction.rollback();
      throw new AppError('Assistance request not found.', 404);
    }

    await requestRow.update({ currentStatus }, { transaction });
    await RequestProgressHistory.create(
      {
        assistanceRequestId: requestRow.id,
        stage: currentStatus,
        note: note || `Status updated to ${currentStatus}`,
      },
      { transaction },
    );

    await transaction.commit();

    const populated = await AssistanceRequest.findByPk(requestRow.id, {
      include: REQUEST_INCLUDES,
      order: [[{ model: RequestProgressHistory, as: 'stageHistory' }, 'id', 'ASC']],
    });

    const io = getIO();
    if (io) {
      io.to(`user:${requestRow.citizenId}`).emit('request:updated', {
        requestId: requestRow.requestId,
        currentStatus: requestRow.currentStatus,
      });
    }

    res.json({
      success: true,
      message: 'Assistance request status updated.',
      request: formatAssistanceRequest(populated),
    });
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }
    next(error);
  }
}

export async function trackAssistanceRequest(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'request ID');
    const requestRow = await AssistanceRequest.findByPk(id, {
      include: [
        {
          model: Organisation,
          as: 'assignedOrganisation',
          attributes: ['id', 'organisationName', 'organisationType', 'contactNumber'],
        },
        {
          model: RequestProgressHistory,
          as: 'stageHistory',
        },
      ],
      order: [[{ model: RequestProgressHistory, as: 'stageHistory' }, 'id', 'ASC']],
    });

    if (!requestRow) {
      throw new AppError('Assistance request not found.', 404);
    }

    if (req.user.role === 'citizen' && requestRow.citizenId !== req.user.id) {
      throw new AppError(
        'Access denied. You can only track your own requests.',
        403,
      );
    }

    const plain = requestRow.toJSON();
    const currentStageIndex = ASSISTANCE_STAGES.indexOf(plain.currentStatus);

    res.json({
      success: true,
      tracking: {
        requestId: plain.requestId,
        requestCategory: plain.requestCategory,
        assignedOrganisation: plain.assignedOrganisation || null,
        currentStatus: plain.currentStatus,
        currentStageIndex,
        stages: ASSISTANCE_STAGES,
        stageHistory: plain.stageHistory || [],
      },
    });
  } catch (error) {
    next(error);
  }
}
