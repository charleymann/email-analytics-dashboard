import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';

export interface IntegrationAttributes {
  id?: number;
  provider: 'mailchimp' | 'activecampaign' | 'keap' | 'lawmatics' | 'zapier';
  apiKey: string;
  apiUrl?: string;
  serverPrefix?: string;
  isActive: boolean;
  lastSyncAt?: Date;
  syncFrequency: number;
  metadata?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

class Integration extends Model<IntegrationAttributes> implements IntegrationAttributes {
  public id!: number;
  public provider!: 'mailchimp' | 'activecampaign' | 'keap' | 'lawmatics' | 'zapier';
  public apiKey!: string;
  public apiUrl!: string;
  public serverPrefix!: string;
  public isActive!: boolean;
  public lastSyncAt!: Date;
  public syncFrequency!: number;
  public metadata!: any;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Integration.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    provider: {
      type: DataTypes.ENUM('mailchimp', 'activecampaign', 'keap', 'lawmatics', 'zapier'),
      allowNull: false,
      unique: true,
    },
    apiKey: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    apiUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    serverPrefix: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    lastSyncAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    syncFrequency: {
      type: DataTypes.INTEGER,
      defaultValue: 3600,
      comment: 'Sync frequency in seconds',
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'integrations',
    timestamps: true,
  }
);

export default Integration;
