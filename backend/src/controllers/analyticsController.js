import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Incident, Resource } from '../models/index.js';

/**
 * Returns structured dashboard metrics from MySQL formatted for Recharts on the React frontend.
 */
export async function getAnalyticsDashboard(_req, res, next) {
  try {
    const [
      totalIncidents,
      criticalIncidents,
      pendingReports,
      activeRescueOperations,
      completedOperations,
      byTypeRaw,
      bySeverityRaw,
      byDistrictRaw,
      resourceRaw,
    ] = await Promise.all([
      Incident.count(),
      Incident.count({ where: { severity: 'Critical' } }),
      Incident.count({ where: { verificationStatus: 'Pending' } }),
      Incident.count({
        where: { currentStatus: { [Op.in]: ['Assigned', 'In Progress'] } },
      }),
      Incident.count({ where: { currentStatus: 'Resolved' } }),
      Incident.findAll({
        attributes: [
          'disasterType',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        ],
        group: ['disasterType'],
        order: [[sequelize.literal('count'), 'DESC']],
        raw: true,
      }),
      Incident.findAll({
        attributes: [
          'severity',
          [sequelize.fn('COUNT', sequelize.col('id')), 'value'],
        ],
        group: ['severity'],
        raw: true,
      }),
      Incident.findAll({
        attributes: [
          'district',
          [sequelize.fn('COUNT', sequelize.col('id')), 'incidents'],
        ],
        group: ['district'],
        order: [[sequelize.literal('incidents'), 'DESC']],
        raw: true,
      }),
      Resource.findAll({
        attributes: [
          'resourceCategory',
          [sequelize.fn('SUM', sequelize.col('quantity')), 'totalQuantity'],
          [
            sequelize.fn('SUM', sequelize.col('availableQuantity')),
            'availableQuantity',
          ],
        ],
        group: ['resourceCategory'],
        order: [['resourceCategory', 'ASC']],
        raw: true,
      }),
    ]);

    res.json({
      success: true,
      summary: {
        totalIncidents,
        criticalIncidents,
        pendingReports,
        activeRescueOperations,
        completedOperations,
      },
      charts: {
        incidentsByDisasterType: byTypeRaw.map((item) => ({
          name: item.disasterType || 'Other',
          count: Number(item.count),
        })),
        incidentsBySeverity: bySeverityRaw.map((item) => ({
          name: item.severity || 'Unknown',
          value: Number(item.value),
        })),
        districtDistribution: byDistrictRaw.map((item) => ({
          district: item.district || 'Unspecified',
          incidents: Number(item.incidents),
        })),
        resourceAvailability: resourceRaw.map((item) => ({
          category: item.resourceCategory,
          totalQuantity: Number(item.totalQuantity),
          availableQuantity: Number(item.availableQuantity),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
}
