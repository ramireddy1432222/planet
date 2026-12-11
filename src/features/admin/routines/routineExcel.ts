import type { ToastSeverity } from '@/components/Toast';
import { findHeaderRow, firstRowPreview, pickSpreadsheetRows, shareXlsxTemplate } from '@/utils/excelFile';

/** Builds routines_template.xlsx (Activity Name, Department) and opens the share sheet. */
export function downloadRoutinesTemplate() {
  return shareXlsxTemplate({
    rows: [
      ['Activity Name', 'Department'],
      ['e.g. Reconcile ledgers', 'Finance'],
      ['e.g. Weekly standup', 'Engineering'],
    ],
    columnWidths: [28, 20],
    sheetName: 'Routines',
    fileName: 'routines_template.xlsx',
  });
}

export type RoutineRow = { name: string; department: string };

export type RoutineFileResult =
  | { kind: 'cancelled' }
  | { kind: 'error'; message: string; severity: ToastSeverity }
  | { kind: 'ok'; rows: RoutineRow[] };

/** Lets the user pick an .xlsx / .xls / .csv and reads its "Activity Name" / "Department" columns, as the web does. */
export async function pickAndParseRoutinesFile(): Promise<RoutineFileResult> {
  const picked = await pickSpreadsheetRows({ allowCsv: true });
  if (picked.kind === 'cancelled') return picked;
  if (picked.kind === 'error')
    return { kind: 'error', message: picked.message ?? 'Failed to read file.', severity: 'error' };

  const rows = picked.rows;
  if (rows.length < 2) return { kind: 'error', message: 'File has no data rows.', severity: 'warning' };

  const found = findHeaderRow(rows, 'Activity Name');
  const nameIdx = found ? found.col('Activity Name') : -1;
  const deptIdx = found ? found.col('Department') : -1;
  if (!found || nameIdx === -1)
    return {
      kind: 'error',
      message: `Column "Activity Name" not found in file.${firstRowPreview(rows) ? ` First row has: ${firstRowPreview(rows)}` : ''}`,
      severity: 'error',
    };

  const parsed = rows
    .slice(found.index + 1)
    .map((row) => ({
      name: String(row[nameIdx] ?? '').trim(),
      department: deptIdx !== -1 ? String(row[deptIdx] ?? '').trim() : '',
    }))
    .filter((r) => r.name);
  if (parsed.length === 0) return { kind: 'error', message: 'No valid rows found in file.', severity: 'warning' };

  return { kind: 'ok', rows: parsed };
}
