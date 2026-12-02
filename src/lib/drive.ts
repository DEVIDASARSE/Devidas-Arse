/** Extracts the file ID from any Google Drive share link (or accepts a bare ID). */
export function driveId(input?: string | null): string | null {
  if (!input) return null;
  const m = input.match(/\/d\/([\w-]{10,})/) ?? input.match(/[?&]id=([\w-]{10,})/) ?? input.match(/^([\w-]{20,})$/);
  return m ? m[1] : null;
}
export const drivePreview = (id: string) => `https://drive.google.com/file/d/${id}/preview`;
/** Small, cacheable thumbnail (works when the file is shared as "Anyone with the link"). */
export const driveThumb = (id: string, w = 640) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
