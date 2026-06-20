const dotenv = require('dotenv');

dotenv.config();

const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mean_shop',
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:4200',
  adminName: process.env.ADMIN_NAME || 'Store Admin',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@shopcart.local',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@123'
};

module.exports = config;
