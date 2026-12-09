import mysql from 'mysql2/promise';

const globalForMysql = globalThis;

export function getMysqlPool() {
  const { MYSQL_HOST, MYSQL_PORT, MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD } = process.env;
  const missing = [
    ['MYSQL_HOST', MYSQL_HOST],
    ['MYSQL_DATABASE', MYSQL_DATABASE],
    ['MYSQL_USER', MYSQL_USER],
    ['MYSQL_PASSWORD', MYSQL_PASSWORD],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length) {
    throw new Error(`Missing database configuration: ${missing.join(', ')}`);
  }

  if (!globalForMysql.shebaMysqlPool) {
    globalForMysql.shebaMysqlPool = mysql.createPool({
      host: MYSQL_HOST,
      port: Number(MYSQL_PORT || 3306),
      database: MYSQL_DATABASE,
      user: MYSQL_USER,
      password: MYSQL_PASSWORD,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  return globalForMysql.shebaMysqlPool;
}
