import { Incident, User } from '../models/index.js';
import { generateReadableId } from '../utils/idGenerator.js';
import { AppError } from '../utils/AppError.js';
import { getIO } from '../config/socket.js';
import { formatIncident, parsePositiveIntId } from '../utils/formatters.js';

const CITIZEN_INCLUDE = {
  model: User,
  as: 'citizen',
  attributes: ['id', 'fullName', 'phone', 'district'],
};

export async function createIncident(req, res, next) {
  try {
    const data = req.validatedBody;
    const photoPaths = (req.files || []).map(
      (file) => `/uploads/${file.filename}`,
    );

    const incident = await Incident.create({
      incidentId: generateReadableId('INC'),
      citizenId: req.user.id,
      disasterType: data.disasterType,
      description: data.description,
      severity: data.severity,
      location: data.location,
      district: data.district || req.user.district || 'Unspecified',
      latitude: data.latitude,
      longitude: data.longitude,
      peopleAffected: data.peopleAffected,
      requiredAssistance: data.requiredAssistance,
      photoPaths,
      contactNumber: data.contactNumber,
    });

    const populated = await Incident.findByPk(incident.id, {
      include: [CITIZEN_INCLUDE],
    });

    const io = getIO();
    if (io) {
      io.to('role:organisation').emit('incident:created', {
        incidentId: incident.incidentId,
        severity: incident.severity,
        district: incident.district,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Incident report submitted successfully.',
      incident: formatIncident(populated),
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllIncidents(req, res, next) {
  try {
    const where = {};
    if (req.query.severity) where.severity = req.query.severity;
    if (req.query.district) where.district = req.query.district;
    if (req.query.status) where.currentStatus = req.query.status;

    const rows = await Incident.findAll({
      where,
      include: [CITIZEN_INCLUDE],
      order: [['reportedDate', 'DESC']],
    });

    const incidents = rows.map(formatIncident);

    res.json({
      success: true,
      count: incidents.length,
      incidents,
    });
  } catch (error) {
    next(error);
  }
}

export async function getIncidentById(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'incident ID');
    const row = await Incident.findByPk(id, {
      include: [CITIZEN_INCLUDE],
    });

    if (!row) {
      throw new AppError('Incident not found.', 404);
    }

    res.json({ success: true, incident: formatIncident(row) });
  } catch (error) {
    next(error);
  }
}

export async function getIncidentsBySeverity(req, res, next) {
  try {
    const { severity } = req.params;
    const valid = ['Critical', 'High', 'Medium', 'Low'];
    const matched = valid.find(
      (level) => level.toLowerCase() === severity.toLowerCase(),
    );

    if (!matched) {
      throw new AppError(
        'Invalid severity filter. Use Critical, High, Medium, or Low.',
        400,
      );
    }

    const rows = await Incident.findAll({
      where: { severity: matched },
      include: [CITIZEN_INCLUDE],
      order: [['reportedDate', 'DESC']],
    });

    const incidents = rows.map(formatIncident);

    res.json({
      success: true,
      severity: matched,
      count: incidents.length,
      incidents,
    });
  } catch (error) {
    next(error);
  }
}

export async function getIncidentsByDistrict(req, res, next) {
  try {
    const { district } = req.params;
    const rows = await Incident.findAll({
      where: { district },
      include: [CITIZEN_INCLUDE],
      order: [['reportedDate', 'DESC']],
    });

    const incidents = rows.map(formatIncident);

    res.json({
      success: true,
      district,
      count: incidents.length,
      incidents,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateIncident(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'incident ID');
    const incident = await Incident.findByPk(id);
    if (!incident) {
      throw new AppError('Incident not found.', 404);
    }

    const isOwner = incident.citizenId === req.user.id;
    const isOrganisation = req.user.role === 'organisation';

    if (!isOwner && !isOrganisation) {
      throw new AppError(
        'You are not authorised to update this incident.',
        403,
      );
    }

    await incident.update(req.validatedBody);

    res.json({
      success: true,
      message: 'Incident updated successfully.',
      incident: formatIncident(incident),
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyIncident(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'incident ID');
    const incident = await Incident.findByPk(id);
    if (!incident) {
      throw new AppError('Incident not found.', 404);
    }

    await incident.update({
      verificationStatus: 'Verified',
      currentStatus: 'Verified',
      rejectionReason: '',
    });

    res.json({
      success: true,
      message: 'Incident verified successfully.',
      incident: formatIncident(incident),
    });
  } catch (error) {
    next(error);
  }
}

export async function rejectIncident(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'incident ID');
    const incident = await Incident.findByPk(id);
    if (!incident) {
      throw new AppError('Incident not found.', 404);
    }

    const reason = req.validatedBody?.reason || 'Marked invalid during review';
    await incident.update({
      verificationStatus: 'Rejected',
      currentStatus: 'Rejected',
      rejectionReason: reason,
    });

    res.json({
      success: true,
      message: 'Incident rejected.',
      incident: formatIncident(incident),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateIncidentStatus(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'incident ID');
    const incident = await Incident.findByPk(id);
    if (!incident) {
      throw new AppError('Incident not found.', 404);
    }

    const { currentStatus, severity } = req.validatedBody;
    const updates = { currentStatus };
    if (severity) updates.severity = severity;

    await incident.update(updates);

    res.json({
      success: true,
      message: 'Incident status updated.',
      incident: formatIncident(incident),
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteIncident(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'incident ID');
    const incident = await Incident.findByPk(id);
    if (!incident) {
      throw new AppError('Incident not found.', 404);
    }

    const isOwner = incident.citizenId === req.user.id;
    const isOrganisation = req.user.role === 'organisation';

    if (!isOwner && !isOrganisation) {
      throw new AppError(
        'You are not authorised to delete this incident.',
        403,
      );
    }

    await incident.destroy();
    res.json({
      success: true,
      message: 'Incident deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
