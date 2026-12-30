export const MAX_SEARCH_LENGTH = 100;

/**
 * Builds the PostgREST `or` filter for a search term. The term is user input,
 * so it must not be able to add filter conditions of its own (commas,
 * parentheses, dots) or act as an ILIKE wildcard (%, _).
 *
 * 1. Escape ILIKE wildcards with a backslash so they match literally.
 * 2. Wrap the pattern in double quotes, PostgREST's way of quoting a value,
 *    escaping any backslashes and quotes inside it.
 */
export function buildSearchFilter(term: string, columns = ['title', 'excerpt', 'content']): string {
  const likeEscaped = term.replace(/[\\%_]/g, '\\$&');
  const quoted = `"%${likeEscaped.replace(/["\\]/g, '\\$&')}%"`;
  return columns.map(column => `${column}.ilike.${quoted}`).join(',');
}
