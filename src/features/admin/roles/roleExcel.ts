import type { ToastSeverity } from '@/components/Toast';
import { findHeaderRow, firstRowPreview, pickSpreadsheetRows, shareXlsxTemplate } from '@/utils/excelFile';

/** Builds roles_template.xlsx (Role Name, Department, Reporting Manager) and opens the share sheet. */
export function downloadRolesTemplate() {
  return shareXlsxTemplate({
    rows: [
      ['Role Name', 'Department', 'Reporting Manager'],
      ['e.g. Senior Manager', 'Finance', 'John Smith'],
      ['e.g. Team Lead', 'Engineering', 'Jane Doe'],
    ],
    columnWidths: [22, 20, 22],
    sheetName: 'Roles',
    fileName: 'roles_template.xlsx',
  });
}

export type RoleRow = {
  roleName: string;
  department: string;
  reportingManager: string;
  routines: never[];
  kpiTemplates: never[];
};

export type RoleFileResult =
  { kind: 'cancelled' } | { kind: 'error'; message: string; severity: ToastSeverity } | { kind: 'ok'; rows: RoleRow[] };

/** Lets the user pick an .xlsx / .xls / .csv and reads its "Role Name" / "Department" / "Reporting Manager" columns. */
export async function pickAndParseRolesFile(): Promise<RoleFileResult> {
  const picked = await pickSpreadsheetRows({ allowCsv: true });
  if (picked.kind === 'cancelled') return picked;
  if (picked.kind === 'error')
    return { kind: 'error', message: picked.message ?? 'Failed to read file.', severity: 'error' };
  const rows = picked.rows;
  if (rows.length < 2) return { kind: 'error', message: 'File has no data rows.', severity: 'warning' };
  const found = findHeaderRow(rows, 'Role Name');
  const nameIdx = found ? found.col('Role Name') : -1;
  const deptIdx = found ? found.col('Department') : -1;
  const rmIdx = found ? found.col('Reporting Manager') : -1;
  if (!found || nameIdx === -1)
    return {
      kind: 'error',
      message: `Column "Role Name" not found in file.${firstRowPreview(rows) ? ` First row has: ${firstRowPreview(rows)}` : ''}`,
      severity: 'error',
    };
  const parsed = rows
    .slice(found.index + 1)
    .map((row) => ({
      roleName: String(row[nameIdx] ?? '').trim(),
      department: deptIdx !== -1 ? String(row[deptIdx] ?? '').trim() : '',
      reportingManager: rmIdx !== -1 ? String(row[rmIdx] ?? '').trim() : '',
      routines: [] as never[],
      kpiTemplates: [] as never[],
    }))
    .filter((r) => r.roleName);
  if (parsed.length === 0) return { kind: 'error', message: 'No valid rows found in file.', severity: 'warning' };
  return { kind: 'ok', rows: parsed };
}
