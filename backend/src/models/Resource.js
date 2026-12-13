import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

class Resource extends Model {}

Resource.init(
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
    resourceName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    resourceCategory: {
      type: DataTypes.ENUM(
        'Rescue boats',
        'Food packets',
        'Drinking water',
        'Medical kits',
        'Temporary shelters',
        'Rescue vehicles',
        'Other resources',
      ),
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    availableQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    minThreshold: {
      type: DataTypes.INTEGER,
      defaultValue: 10,
    },
    unit: {
      type: DataTypes.STRING(40),
      defaultValue: 'units',
    },
    organisationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'organisations',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    availabilityStatus: {
      type: DataTypes.ENUM('Available', 'Low Stock', 'Deployed', 'Unavailable'),
      defaultValue: 'Available',
    },
    isDemo: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'Resource',
    tableName: 'resources',
    timestamps: true,
  },
);

export default Resource;
