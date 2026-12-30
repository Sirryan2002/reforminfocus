import { polyfill } from 'interweave-ssr';

/**
 * Interweave parses article HTML with the browser's DOM, which doesn't exist
 * on the server, so without this it renders an empty article body there:
 * readers saw the text only after JavaScript ran, and search engines and AI
 * agents that don't run it saw none. interweave-ssr gives it a parser on the
 * server. Call from getServerSideProps (server-only code) before rendering.
 */
export function enableServerHtmlRendering(): void {
  polyfill();
}
