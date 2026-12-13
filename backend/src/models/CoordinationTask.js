import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class CoordinationTask extends Model {}

CoordinationTask.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    _id: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.getDataValue('id');
      },
    },
    taskTitle: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    assignedOrganisationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'organisations',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    createdByOrganisationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'organisations',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    relatedIncidentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'incidents',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    priority: {
      type: DataTypes.ENUM('Critical', 'High', 'Medium', 'Low'),
      defaultValue: 'Medium',
    },
    status: {
      type: DataTypes.ENUM('Assigned', 'In Progress', 'Completed'),
      defaultValue: 'Assigned',
    },
    isDemo: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'CoordinationTask',
    tableName: 'coordination_tasks',
    timestamps: true,
    createdAt: 'createdDate',
    updatedAt: 'updatedAt',
  },
);

export default CoordinationTask;
