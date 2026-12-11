import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import type { DepartmentPayload } from '@/features/admin/departments/departmentShared';
import { findHeaderRow, firstRowPreview, pickSpreadsheetBytes } from '@/utils/excelFile';

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const XLS_MIME = 'application/vnd.ms-excel';

const HEADER_STYLE = {
  fill: { patternType: 'solid', fgColor: { rgb: '185FA5' } },
  font: { color: { rgb: 'FFFFFF' }, bold: true, sz: 11 },
  alignment: { horizontal: 'center', vertical: 'center' },
};

const loadXlsx = () => import('xlsx-js-style');

/**
 * Builds the same departments_template.xlsx as the web (blue header row, one
 * example row) and opens the share sheet so it can be saved to Files/Drive or
 * sent on.
 */
export async function downloadDepartmentsTemplate() {
  const XLSX = await loadXlsx();
  const ws = XLSX.utils.aoa_to_sheet([
    ['Department Name', 'Parent Department', 'Description', 'Mission / Goals', 'Purpose'],
    [
      'e.g. Engineering',
      'Corporate Services',
      'Brief description of the department',
      'Drive innovation and product excellence',
      'Build and maintain core platform',
    ],
  ]);
  ws['!cols'] = [{ wch: 22 }, { wch: 22 }, { wch: 36 }, { wch: 36 }, { wch: 36 }];
  for (let c = 0; c < 5; c++) {
    const ref = XLSX.utils.encode_cell({ r: 0, c });
    const cell = ws[ref] as { s?: unknown } | undefined;
    if (cell) cell.s = HEADER_STYLE;
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Departments');
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;

  const file = new File(Paths.cache, 'departments_template.xlsx');
  if (file.exists) file.delete();
  file.create();
  await file.write(new Uint8Array(buf));

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device');
  }
  await Sharing.shareAsync(file.uri, {
    mimeType: XLSX_MIME,
    UTI: 'org.openxmlformats.spreadsheetml.sheet',
    dialogTitle: 'Departments template',
  });
}

export type ParseResult =
  | { kind: 'cancelled' }
  | { kind: 'error'; message: string; severity: 'error' | 'warning' }
  | { kind: 'ok'; rows: DepartmentPayload[] };

/** Lets the user pick an .xlsx/.xls file and reads departments from it, as the web does. */
export async function pickAndParseDepartmentsFile(): Promise<ParseResult> {
  const picked = await pickSpreadsheetBytes();
  if (picked.kind === 'cancelled') return picked;
  if (picked.kind === 'error')
    return { kind: 'error', message: picked.message ?? 'Failed to read the file', severity: 'error' };

  try {
    const XLSX = await loadXlsx();
    const bytes = picked.bytes;
    const wb = XLSX.read(bytes, { type: 'array' });
    const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[wb.SheetNames[0]], { header: 1 });

    if (rows.length < 2) return { kind: 'error', message: 'No data rows found in the file', severity: 'warning' };

    const found = findHeaderRow(rows, 'Department Name');
    const nameIdx = found ? found.col('Department Name') : -1;
    const parentIdx = found ? found.col('Parent Department') : -1;
    const descIdx = found ? found.col('Description') : -1;
    const goalsIdx = found ? found.col('Mission / Goals') : -1;
    const purposeIdx = found ? found.col('Purpose') : -1;

    if (!found || nameIdx === -1) {
      return {
        kind: 'error',
        message: `Column "Department Name" not found in file.${firstRowPreview(rows) ? ` First row has: ${firstRowPreview(rows)}` : ''}`,
        severity: 'error',
      };
    }

    const cell = (row: unknown[], idx: number) => (idx !== -1 ? String(row[idx] ?? '').trim() : '');
    const parsed = rows
      .slice(found.index + 1)
      .map((row) => ({
        departmentName: cell(row, nameIdx),
        parentDepartment: cell(row, parentIdx),
        parentDepartmentId: null,
        description: cell(row, descIdx),
        missionsGoals: cell(row, goalsIdx),
        purpose: cell(row, purposeIdx),
      }))
      .filter((d) => d.departmentName);

    if (parsed.length === 0) return { kind: 'error', message: 'No valid rows found in file.', severity: 'warning' };
    return { kind: 'ok', rows: parsed };
  } catch {
    return { kind: 'error', message: 'Failed to read file.', severity: 'error' };
  }
}

/**
 * Orders rows so a parent is created before the departments that report to it
 * (same loop as the web).
 */
export function orderByParent(parsed: DepartmentPayload[]) {
  const pending = [...parsed];
  const ordered: DepartmentPayload[] = [];
  while (pending.length) {
    const pendingNames = new Set(pending.map((d) => d.departmentName));
    const ready = pending.filter(
      (d) => !d.parentDepartment || d.parentDepartment === d.departmentName || !pendingNames.has(d.parentDepartment),
    );
    const batch = ready.length ? ready : [pending[0]];
    batch.forEach((d) => {
      ordered.push(d);
      pending.splice(pending.indexOf(d), 1);
    });
  }
  return ordered;
}
