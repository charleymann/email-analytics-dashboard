import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';

export interface CampaignAttributes {
  id?: number;
  externalId: string;
  provider: 'mailchimp' | 'activecampaign' | 'keap' | 'lawmatics';
  subject: string;
  previewText?: string;
  fromName: string;
  fromEmail: string;
  sendTime: Date;
  recipients: number;
  opens: number;
  uniqueOpens: number;
  clicks: number;
  uniqueClicks: number;
  bounces: number;
  unsubscribes: number;
  openRate: number;
  clickRate: number;
  bounceRate: number;
  unsubscribeRate: number;
  emailContent?: string;
  emailHtml?: string;
  emailText?: string;
  tags?: string[];
  segmentName?: string;
  listName?: string;
  analysisScore?: number;
  analysisData?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

class Campaign extends Model<CampaignAttributes> implements CampaignAttributes {
  public id!: number;
  public externalId!: string;
  public provider!: 'mailchimp' | 'activecampaign' | 'keap' | 'lawmatics';
  public subject!: string;
  public previewText!: string;
  public fromName!: string;
  public fromEmail!: string;
  public sendTime!: Date;
  public recipients!: number;
  public opens!: number;
  public uniqueOpens!: number;
  public clicks!: number;
  public uniqueClicks!: number;
  public bounces!: number;
  public unsubscribes!: number;
  public openRate!: number;
  public clickRate!: number;
  public bounceRate!: number;
  public unsubscribeRate!: number;
  public emailContent!: string;
  public emailHtml!: string;
  public emailText!: string;
  public tags!: string[];
  public segmentName!: string;
  public listName!: string;
  public analysisScore!: number;
  public analysisData!: any;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Campaign.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    externalId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    provider: {
      type: DataTypes.ENUM('mailchimp', 'activecampaign', 'keap', 'lawmatics'),
      allowNull: false,
    },
    subject: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    previewText: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    fromName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    fromEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    sendTime: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    recipients: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    opens: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    uniqueOpens: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    clicks: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    uniqueClicks: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    bounces: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    unsubscribes: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    openRate: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    clickRate: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    bounceRate: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    unsubscribeRate: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    emailContent: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    emailHtml: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    emailText: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    segmentName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    listName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    analysisScore: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    analysisData: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'campaigns',
    timestamps: true,
    indexes: [
      {
        fields: ['provider'],
      },
      {
        fields: ['sendTime'],
      },
      {
        fields: ['openRate'],
      },
      {
        fields: ['clickRate'],
      },
    ],
  }
);

export default Campaign;
