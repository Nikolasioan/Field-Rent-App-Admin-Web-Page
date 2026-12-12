/**
 * A link from user content (a venue's website) only if it is plain http(s). Anything else
 * (javascript:, data:, a relative path) is shown as text, never as a link.
 */
export function safeExternalUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
