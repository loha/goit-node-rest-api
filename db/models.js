import { Sequelize, DataTypes } from 'sequelize';
import { sequelizeConfig } from '../config/database.js';

const sequelize = new Sequelize(sequelizeConfig);

// Test the connection
try {
  await sequelize.authenticate();
  console.log('Database connection successful');
} catch (error) {
  console.error('Database connection error:', error.message);
  process.exit(1);
}

export const Contact = sequelize.define(
  'contact',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    favorite: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    timestamps: true,
    tableName: 'contacts',
  }
);

export default sequelize;
