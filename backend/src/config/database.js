import mysql from 'mysql2/promise';
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

function getDbConfig(overrides = {}) {
  return {
    host: overrides.host || process.env.DB_HOST || 'localhost',
    port: Number(overrides.port || process.env.DB_PORT || 3306),
    database: overrides.database || process.env.DB_NAME || 'resq_sync',
    username: overrides.username || process.env.DB_USER || 'root',
    password:
      overrides.password !== undefined
        ? overrides.password
        : (process.env.DB_PASSWORD ?? ''),
  };
}

const initialConfig = getDbConfig();

export const sequelize = new Sequelize(
  initialConfig.database,
  initialConfig.username,
  initialConfig.password,
  {
    host: initialConfig.host,
    port: initialConfig.port,
    dialect: 'mysql',
    logging: false,
    define: {
      underscored: false,
    },
  },
);

/**
 * Safely creates the MySQL database if it does not already exist,
 * authenticates Sequelize, and creates missing tables without dropping existing data.
 */
export async function connectDatabase(overrides = {}) {
  const cfg = getDbConfig(overrides);

  try {
    // 1. Ensure the target database exists before Sequelize connects to it
    const rawConnection = await mysql.createConnection({
      host: cfg.host,
      port: cfg.port,
      user: cfg.username,
      password: cfg.password,
    });

    const safeDbName = cfg.database.replace(/`/g, '');
    await rawConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
    );
    await rawConnection.end();

    // 2. Sync Sequelize runtime config if overrides were passed (e.g. tests)
    const configChanged =
      sequelize.config.host !== cfg.host ||
      sequelize.config.port !== cfg.port ||
      sequelize.config.database !== cfg.database ||
      sequelize.config.username !== cfg.username ||
      sequelize.config.password !== cfg.password;

    sequelize.config.host = cfg.host;
    sequelize.config.port = cfg.port;
    sequelize.config.database = cfg.database;
    sequelize.config.username = cfg.username;
    sequelize.config.password = cfg.password;
    sequelize.connectionManager.config = {
      ...sequelize.connectionManager.config,
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      username: cfg.username,
      password: cfg.password,
    };

    if (configChanged) {
      sequelize.connectionManager.initPools();
    }

    // 3. Authenticate and create tables safely (CREATE TABLE IF NOT EXISTS)
    await sequelize.authenticate();
    await sequelize.sync();

    console.log(
      `MySQL connected successfully (database: ${cfg.database} at ${cfg.host}:${cfg.port})`,
    );
    return sequelize;
  } catch (error) {
    console.error('MySQL connection failed:', error.message);
    console.error(
      'Please verify MySQL is running and check DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD in backend/.env.',
    );
    throw error;
  }
}
