import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export const ASSISTANCE_STAGES = [
  'Request Submitted',
  'Report Received',
  'Verification',
  'Organisation Assigned',
  'Team Dispatched',
  'Team Arrived',
  'Assistance Provided',
  'Request Completed',
];

class AssistanceRequest extends Model {}

AssistanceRequest.init(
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
    requestId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    citizenId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    requestCategory: {
      type: DataTypes.ENUM(
        'Rescue',
        'Medical assistance',
        'Food',
        'Drinking water',
        'Shelter',
        'Transportation',
        'Other assistance',
      ),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    urgency: {
      type: DataTypes.ENUM('Critical', 'High', 'Medium', 'Low'),
      allowNull: false,
      defaultValue: 'Medium',
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    contactNumber: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    assignedOrganisationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'organisations',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    currentStatus: {
      type: DataTypes.ENUM(...ASSISTANCE_STAGES),
      defaultValue: 'Request Submitted',
    },
    isDemo: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'AssistanceRequest',
    tableName: 'assistance_requests',
    timestamps: true,
    createdAt: 'createdDate',
    updatedAt: 'updatedAt',
  },
);

export default AssistanceRequest;
