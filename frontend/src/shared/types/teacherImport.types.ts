export type TeacherImportStrategy = 'SKIP' | 'UPDATE';

export type TeacherImportReport = {
  dryRun: boolean;
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  items: {
    rowNumber: number;
    fullName: string;
    position: string | null;
    action: 'CREATE' | 'UPDATE' | 'SKIP' | 'ERROR';
    teacherId: number | null;
    reason: string | null;
    errors: string[];
    warnings: string[];
  }[];
};
