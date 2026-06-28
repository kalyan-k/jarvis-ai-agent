import { google } from 'googleapis';
import { getAuthenticatedClient } from './oauth.service.js';
import { env } from '../../config/env.js';
import type { SheetData, SheetRow } from '../../types/index.js';

async function getSheetsClient(userId: string) {
  const auth = await getAuthenticatedClient(userId);
  return google.sheets({ version: 'v4', auth });
}

export const sheetsService = {
  async readSheet(
    userId: string,
    spreadsheetId = env.GOOGLE_SHEET_ID,
    sheetName = env.SHEET_NAME,
    range?: string,
  ): Promise<SheetData> {
    const sheets = await getSheetsClient(userId);
    const fullRange = range ? `${sheetName}!${range}` : sheetName;

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: fullRange,
    });

    const values = (response.data.values as string[][] | null | undefined) ?? [];
    const headers = values.length > 0 ? values[0] : [];

    return {
      spreadsheetId,
      sheetName,
      values,
      headers,
      range: response.data.range ?? fullRange,
    };
  },

  async getAsRows(
    userId: string,
    spreadsheetId = env.GOOGLE_SHEET_ID,
    sheetName = env.SHEET_NAME,
  ): Promise<SheetRow[]> {
    const data = await sheetsService.readSheet(userId, spreadsheetId, sheetName);
    if (data.values.length < 2) return [];

    const [headers, ...rows] = data.values;
    return rows.map((row, index) => ({
      rowIndex: index + 2, // 1-indexed + header row
      data: Object.fromEntries(headers.map((h, i) => [h, row[i] ?? ''])),
    }));
  },

  async appendRows(
    userId: string,
    values: string[][],
    spreadsheetId = env.GOOGLE_SHEET_ID,
    sheetName = env.SHEET_NAME,
  ): Promise<void> {
    const sheets = await getSheetsClient(userId);
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: sheetName,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values },
    });
  },

  async updateCell(
    userId: string,
    cell: string,
    value: string,
    spreadsheetId = env.GOOGLE_SHEET_ID,
    sheetName = env.SHEET_NAME,
  ): Promise<void> {
    const sheets = await getSheetsClient(userId);
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!${cell}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: [[value]] },
    });
  },

  async writeRange(
    userId: string,
    range: string,
    values: string[][],
    spreadsheetId = env.GOOGLE_SHEET_ID,
    sheetName = env.SHEET_NAME,
  ): Promise<void> {
    const sheets = await getSheetsClient(userId);
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!${range}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values },
    });
  },

  async getSheetNames(
    userId: string,
    spreadsheetId = env.GOOGLE_SHEET_ID,
  ): Promise<string[]> {
    const sheets = await getSheetsClient(userId);
    const response = await sheets.spreadsheets.get({ spreadsheetId });
    return (response.data.sheets ?? []).map((s) => s.properties?.title ?? '');
  },
};
