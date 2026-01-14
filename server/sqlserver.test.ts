import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { testConnection, closePool } from './sqlserver';

describe('SQL Server Connection', () => {
  afterAll(async () => {
    await closePool();
  });

  it('should connect to SQL Server successfully', async () => {
    const connected = await testConnection();
    expect(connected).toBe(true);
  });
});
