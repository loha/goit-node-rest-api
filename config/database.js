import dotenv from 'dotenv';

dotenv.config();

export const sequelizeConfig = {
  database: process.env.DB_NAME || 'contacts_db',
  username: process.env.DB_USER || 'user',
  password: process.env.DB_PASSWORD || 'password',
  host: process.env.DB_HOST || 'postgres',
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
  logging: false,
  dialectOptions: {
    ssl: false,
  },
};
