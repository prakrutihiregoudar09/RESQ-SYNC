import { Organisation } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { parsePositiveIntId } from '../utils/formatters.js';

const PUBLIC_ORG_ATTRIBUTES = [
  'id',
  'organisationName',
  'organisationType',
  'district',
  'state',
  'operationalStatus',
  'accreditationDetails',
  'contactNumber',
];

export async function listOrganisations(_req, res, next) {
  try {
    const organisations = await Organisation.findAll({
      attributes: PUBLIC_ORG_ATTRIBUTES,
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

export async function getOrganisationById(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'organisation ID');
    const organisation = await Organisation.findByPk(id, {
      attributes: PUBLIC_ORG_ATTRIBUTES,
    });

    if (!organisation) {
      throw new AppError('Organisation not found.', 404);
    }

    res.json({
      success: true,
      organisation,
    });
  } catch (error) {
    next(error);
  }
}
