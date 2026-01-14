import XLSX from 'xlsx';
import { Buffer } from 'buffer';

export interface ExcelRow {
  empresa: number;
  codctactb: string;
  monthlyValues: number[];
}

export interface ExcelSheetInfo {
  name: string;
  rowCount: number;
}

/**
 * Parse Excel file and extract sheet information
 */
export function parseExcelFile(fileBuffer: Buffer): ExcelSheetInfo[] {
  try {
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    return workbook.SheetNames.map(name => {
      const sheet = workbook.Sheets[name];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
      return {
        name,
        rowCount: rows.length,
      };
    });
  } catch (error) {
    console.error('[Excel Parser] Error parsing file:', error);
    throw new Error('Falha ao processar arquivo Excel');
  }
}

/**
 * Extract data from specific sheet starting from row 4 (index 3)
 * Columns: 3 (EMPRESA), 4 (CODCTACTB), 21-32 (monthly values Jan-Dec)
 */
export function extractSheetData(fileBuffer: Buffer, sheetName: string): ExcelRow[] {
  try {
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheet = workbook.Sheets[sheetName];

    if (!sheet) {
      throw new Error(`Aba "${sheetName}" não encontrada`);
    }

    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
    const data: ExcelRow[] = [];

    // Start from row 4 (index 3)
    for (let i = 3; i < rows.length; i++) {
      const row = rows[i];

      if (!Array.isArray(row)) continue;

      // Column 3 (index 3) = EMPRESA, Column 4 (index 4) = CODCTACTB
      const empresa = parseFloat(String(row[3] || 0));
      const codctactb = String(row[4] || '').trim();

      // Skip if EMPRESA is 0 or CODCTACTB is empty
      if (empresa === 0 || !codctactb) {
        continue;
      }

      // Extract monthly values from columns 21-32 (indices 20-31)
      const monthlyValues: number[] = [];
      for (let j = 20; j < 32; j++) {
        const value = parseFloat(String(row[j] || 0));
        monthlyValues.push(value);
      }

      data.push({
        empresa,
        codctactb,
        monthlyValues,
      });
    }

    return data;
  } catch (error) {
    console.error('[Excel Processor] Error extracting data:', error);
    throw error instanceof Error ? error : new Error('Falha ao extrair dados da planilha');
  }
}

/**
 * Validate row data before insertion
 */
export function validateRow(row: ExcelRow): boolean {
  return row.empresa > 0 && row.codctactb.length > 0;
}

/**
 * Check if monthly value should be inserted (non-zero)
 */
export function shouldInsertValue(value: number): boolean {
  return value !== 0;
}
