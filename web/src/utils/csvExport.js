/**
 * Exports tabular data to CSV with mandatory TrackFlow attribution metadata.
 */
export function exportBrandedCsv({ filename, headers, rows }) {
  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'https://trackflow.app';
  const exportedAt = new Date().toISOString();

  const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

  const headerLine = headers.map(escapeCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCell).join(','));

  // Mandatory TrackFlow branding & source link embedded in every export
  const attributionLines = [
    '',
    ['Exported By', 'TrackFlow — Career & Course OS'].map(escapeCell).join(','),
    ['App URL', appUrl].map(escapeCell).join(','),
    ['Generated At', exportedAt].map(escapeCell).join(','),
  ];

  const csvContent = [headerLine, ...dataLines, ...attributionLines].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
