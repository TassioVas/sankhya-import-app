import sql from 'mssql';
import { getPool } from './sqlserver';
import { ExcelRow, shouldInsertValue } from './excelProcessor';

export interface InsertResult {
  totalRecords: number;
  successCount: number;
  errorCount: number;
  errors: Array<{ row: number; month: number; error: string }>;
}

const MONTHS = [
  'JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO',
  'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'
];

/**
 * Get RECDESP value based on account code
 * 1 if account starts with 3, -1 otherwise
 */
function getRecdesp(codctactb: string): number {
  return codctactb.startsWith('3') ? 1 : -1;
}

/**
 * Get timestamp for a specific month in 2026
 */
function getMonthTimestamp(month: number): Date {
  // month is 0-based (0 = January)
  return new Date(2026, month, 1, 0, 0, 0);
}

/**
 * Insert data into TCBMET table
 */
export async function insertTcbmetData(
  rows: ExcelRow[],
  onProgress?: (current: number, total: number) => void
): Promise<InsertResult> {
  const pool = await getPool();
  const result: InsertResult = {
    totalRecords: 0,
    successCount: 0,
    errorCount: 0,
    errors: [],
  };

  try {
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex];
      const monthlyValues = row.monthlyValues;

      for (let monthIndex = 0; monthIndex < monthlyValues.length; monthIndex++) {
        const valor = monthlyValues[monthIndex];

        // Skip zero values
        if (!shouldInsertValue(valor)) {
          continue;
        }

        result.totalRecords++;

        try {
          const dtref = getMonthTimestamp(monthIndex);
          const recdesp = getRecdesp(row.codctactb);
          const dhalter = new Date();

          const request = pool.request();
          request.input('CODEMP', sql.Numeric(18, 0), row.empresa);
          request.input('CODCTACTB', sql.VarChar(50), row.codctactb);
          request.input('CODPROJ', sql.Numeric(18, 0), 0);
          request.input('CODCENCUS', sql.Numeric(18, 0), 0);
          request.input('NUPERIODOCTB', sql.Numeric(18, 0), 0);
          request.input('DTREF', sql.DateTime, dtref);
          request.input('PREVISTO', sql.Numeric(18, 2), valor);
          request.input('REALIZADO', sql.Numeric(18, 2), 0);
          request.input('DHALTER', sql.DateTime, dhalter);
          request.input('RECDESP', sql.Numeric(18, 0), recdesp);

          await request.query(`
            INSERT INTO TCBMET (
              CODEMP, CODCTACTB, CODPROJ, CODCENCUS, NUPERIODOCTB,
              DTREF, PREVISTO, REALIZADO, DHALTER, RECDESP
            ) VALUES (
              @CODEMP, @CODCTACTB, @CODPROJ, @CODCENCUS, @NUPERIODOCTB,
              @DTREF, @PREVISTO, @REALIZADO, @DHALTER, @RECDESP
            )
          `);

          result.successCount++;
        } catch (error) {
          result.errorCount++;
          result.errors.push({
            row: rowIndex + 4, // +4 because we start from row 4 in Excel
            month: monthIndex + 1,
            error: error instanceof Error ? error.message : 'Erro desconhecido',
          });
          console.error(
            `[TCBMET] Error inserting row ${rowIndex + 4}, month ${monthIndex + 1}:`,
            error
          );
        }
      }

      // Call progress callback
      if (onProgress) {
        onProgress(rowIndex + 1, rows.length);
      }
    }
  } catch (error) {
    console.error('[TCBMET] Fatal error during insertion:', error);
    throw error;
  }

  return result;
}

/**
 * Check if TCBMET table exists and is accessible
 */
export async function checkTableExists(): Promise<boolean> {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_NAME = 'TCBMET'
    `);
    return result.recordset.length > 0;
  } catch (error) {
    console.error('[TCBMET] Error checking table:', error);
    return false;
  }
}
