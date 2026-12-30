/**
 * JSON for a <script type="application/ld+json"> tag. JSON.stringify alone
 * doesn't escape "<", so a title containing "</script>" could close the tag
 * and inject HTML. Escaping <, > and & (plus the two JS line separators)
 * keeps the JSON identical once parsed.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
