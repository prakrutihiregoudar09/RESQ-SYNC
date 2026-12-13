import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { ASSISTANCE_STAGES } from './AssistanceRequest.js';

class RequestProgressHistory extends Model {}

RequestProgressHistory.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    assistanceRequestId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'assistance_requests',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    stage: {
      type: DataTypes.ENUM(...ASSISTANCE_STAGES),
      allowNull: false,
    },
    note: {
      type: DataTypes.STRING(255),
      defaultValue: '',
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: 'RequestProgressHistory',
    tableName: 'request_progress_history',
    timestamps: false,
  },
);

export default RequestProgressHistory;
