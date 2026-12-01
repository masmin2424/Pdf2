// A duplex scan has two pages per sheet of paper: the recto (front) and the
// verso (back). Page 1 = sheet 1 recto, page 2 = sheet 1 verso, and so on.

export function sheetCountOf(pageCount: number): number {
  return Math.ceil(pageCount / 2);
}

/** Page numbers of a sheet (1-based); verso is null when the scan ends on a recto. */
export function pagesOfSheet(sheet: number, pageCount: number): { recto: number; verso: number | null } {
  const recto = sheet * 2 - 1;
  const verso = recto + 1;
  return { recto, verso: verso <= pageCount ? verso : null };
}
