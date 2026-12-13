import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Organisation, Resource } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { formatResource, parsePositiveIntId } from '../utils/formatters.js';

function verifyResourceOwnership(resource, user) {
  if (
    !user.organisationId ||
    Number(resource.organisationId) !== Number(user.organisationId)
  ) {
    throw new AppError(
      'Access denied. You can only manage resources belonging to your own organisation.',
      403,
    );
  }
}

export async function addResource(req, res, next) {
  try {
    if (!req.user.organisationId) {
      throw new AppError(
        'Organisation profile is required to add resources.',
        403,
      );
    }

    const data = req.validatedBody;
    const availableQuantity =
      data.availableQuantity !== undefined
        ? data.availableQuantity
        : data.quantity;

    const availabilityStatus =
      data.availabilityStatus ||
      (availableQuantity <= data.minThreshold ? 'Low Stock' : 'Available');

    const resource = await Resource.create({
      resourceName: data.resourceName,
      resourceCategory: data.resourceCategory,
      quantity: data.quantity,
      availableQuantity,
      minThreshold: data.minThreshold,
      unit: data.unit,
      organisationId: req.user.organisationId,
      location: data.location,
      availabilityStatus,
    });

    res.status(201).json({
      success: true,
      message: 'Resource added successfully.',
      resource: formatResource(resource),
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllResources(req, res, next) {
  try {
    const where = {};
    if (req.query.category) where.resourceCategory = req.query.category;
    if (req.query.status) where.availabilityStatus = req.query.status;

    const rows = await Resource.findAll({
      where,
      include: [
        {
          model: Organisation,
          as: 'organisation',
          attributes: ['id', 'organisationName', 'district'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    const resources = rows.map(formatResource);

    res.json({
      success: true,
      count: resources.length,
      resources,
    });
  } catch (error) {
    next(error);
  }
}

export async function getResourcesByOrganisation(req, res, next) {
  try {
    const orgId = req.params.organisationId
      ? parsePositiveIntId(req.params.organisationId, 'organisation ID')
      : req.user.organisationId;

    if (!orgId) {
      throw new AppError('Organisation ID is required.', 400);
    }

    const rows = await Resource.findAll({
      where: { organisationId: orgId },
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      count: rows.length,
      resources: rows.map(formatResource),
    });
  } catch (error) {
    next(error);
  }
}

export async function getLowStockResources(req, res, next) {
  try {
    const lowStockCondition = {
      [Op.or]: [
        { availabilityStatus: 'Low Stock' },
        sequelize.where(
          sequelize.col('Resource.availableQuantity'),
          '<=',
          sequelize.col('Resource.minThreshold'),
        ),
      ],
    };

    const where =
      req.query.mine === 'true' && req.user.organisationId
        ? {
            [Op.and]: [
              { organisationId: req.user.organisationId },
              lowStockCondition,
            ],
          }
        : lowStockCondition;

    const rows = await Resource.findAll({
      where,
      include: [
        {
          model: Organisation,
          as: 'organisation',
          attributes: ['id', 'organisationName', 'district'],
        },
      ],
    });

    const resources = rows.map(formatResource);

    res.json({
      success: true,
      count: resources.length,
      resources,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateResourceQuantity(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'resource ID');
    const resource = await Resource.findByPk(id);
    if (!resource) {
      throw new AppError('Resource not found.', 404);
    }

    verifyResourceOwnership(resource, req.user);

    const { quantity, availableQuantity } = req.validatedBody;
    const nextAvailable =
      availableQuantity !== undefined ? availableQuantity : quantity;

    let nextStatus = resource.availabilityStatus;
    if (nextAvailable <= resource.minThreshold) {
      nextStatus = 'Low Stock';
    } else if (resource.availabilityStatus === 'Low Stock') {
      nextStatus = 'Available';
    }

    await resource.update({
      quantity,
      availableQuantity: nextAvailable,
      availabilityStatus: nextStatus,
    });

    res.json({
      success: true,
      message: 'Resource quantity updated.',
      resource: formatResource(resource),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateResourceAvailability(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'resource ID');
    const resource = await Resource.findByPk(id);
    if (!resource) {
      throw new AppError('Resource not found.', 404);
    }

    verifyResourceOwnership(resource, req.user);
    await resource.update({
      availabilityStatus: req.validatedBody.availabilityStatus,
    });

    res.json({
      success: true,
      message: 'Resource availability updated.',
      resource: formatResource(resource),
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteResource(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'resource ID');
    const resource = await Resource.findByPk(id);
    if (!resource) {
      throw new AppError('Resource not found.', 404);
    }

    verifyResourceOwnership(resource, req.user);
    await resource.destroy();

    res.json({
      success: true,
      message: 'Resource deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
