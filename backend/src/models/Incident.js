import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class Incident extends Model {}

Incident.init(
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
    incidentId: {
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
    disasterType: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    severity: {
      type: DataTypes.ENUM('Critical', 'High', 'Medium', 'Low'),
      allowNull: false,
      defaultValue: 'Medium',
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    district: {
      type: DataTypes.STRING(100),
      defaultValue: 'Unspecified',
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: false,
      get() {
        const val = this.getDataValue('latitude');
        return val === null ? null : Number(val);
      },
    },
    longitude: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: false,
      get() {
        const val = this.getDataValue('longitude');
        return val === null ? null : Number(val);
      },
    },
    peopleAffected: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    requiredAssistance: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    photoPaths: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    contactNumber: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    verificationStatus: {
      type: DataTypes.ENUM('Pending', 'Verified', 'Rejected'),
      defaultValue: 'Pending',
    },
    currentStatus: {
      type: DataTypes.ENUM(
        'Pending',
        'Verified',
        'Assigned',
        'In Progress',
        'Resolved',
        'Rejected',
      ),
      defaultValue: 'Pending',
    },
    rejectionReason: {
      type: DataTypes.STRING(255),
      defaultValue: '',
    },
    reportedDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    isDemo: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'Incident',
    tableName: 'incidents',
    timestamps: true,
  },
);

export default Incident;
