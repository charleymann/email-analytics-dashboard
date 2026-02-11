import sequelize from '../config/database';
import User from './User';
import Campaign from './Campaign';
import Integration from './Integration';

// Define relationships here if needed
// Example: User.hasMany(Campaign);

const models = {
  User,
  Campaign,
  Integration,
  sequelize,
};

export default models;
export { User, Campaign, Integration, sequelize };
