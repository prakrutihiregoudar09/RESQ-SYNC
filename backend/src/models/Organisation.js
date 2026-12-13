import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class Organisation extends Model {}

Organisation.init(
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
    organisationName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    organisationType: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    officialEmail: {
      type: DataTypes.STRING(160),
      allowNull: false,
      unique: true,
    },
    contactNumber: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    registrationId: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    district: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    operationalStatus: {
      type: DataTypes.ENUM('Active', 'Busy', 'Standby', 'Inactive'),
      defaultValue: 'Active',
    },
    accreditationDetails: {
      type: DataTypes.STRING(255),
      defaultValue: 'Standard Emergency Response Registration',
    },
    isDemo: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'Organisation',
    tableName: 'organisations',
    timestamps: true,
  },
);

export default Organisation;
