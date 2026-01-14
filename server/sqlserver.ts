import sql from 'mssql';

const config: sql.config = {
  server: process.env.SQLSERVER_HOST || '10.92.0.100',
  port: parseInt(process.env.SQLSERVER_PORT || '1433', 10),
  authentication: {
    type: 'default',
    options: {
      userName: process.env.SQLSERVER_USER || 'Sankhya',
      password: process.env.SQLSERVER_PASSWORD || '12fae23',
    },
  },
  database: process.env.SQLSERVER_DATABASE || 'SANKHYA_PROD',
  options: {
    encrypt: false,
    trustServerCertificate: true,
  }
};

let pool: sql.ConnectionPool | null = null;

export async function getPool(): Promise<sql.ConnectionPool> {
  if (pool && pool.connected) {
    return pool;
  }

  pool = new sql.ConnectionPool(config);
  await pool.connect();
  console.log('[SQL Server] Connected successfully');
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.close();
    pool = null;
    console.log('[SQL Server] Connection closed');
  }
}

export async function testConnection(): Promise<boolean> {
  try {
    const testPool = new sql.ConnectionPool(config);
    await testPool.connect();
    const result = await testPool.request().query('SELECT 1 as test');
    await testPool.close();
    console.log('[SQL Server] Test connection successful');
    return true;
  } catch (error) {
    console.error('[SQL Server] Test connection failed:', error);
    return false;
  }
}
