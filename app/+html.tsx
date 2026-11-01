import {
  ScrollViewStyleReset,
  useServerDocumentContext,
} from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function RootHtml({ children }: PropsWithChildren) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } =
    useServerDocumentContext();
  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#FFFFFF" />
        <meta
          name="description"
          content="Paninda — a home for neighborhood stores in the Philippines. Explore the early app preview."
        />
        <ScrollViewStyleReset />
        {headNodes}
        <style>{`
    body { background: #FFFFFF; }
    dialog::backdrop { background: rgba(32,39,35,0.48); }
    ::selection { background: #DCEBE2; color: #202723; }
    :focus-visible { outline: 3px solid #202723 !important; outline-offset: 3px; }
    a, button { -webkit-tap-highlight-color: transparent; }
    a:hover { text-decoration-thickness: 2px; }
    [role="button"][aria-label^="View "]:hover { background-color: #F3F5F4; }
    input { caret-color: #246647; }
    * { scrollbar-color: #68716C #FFFFFF; }
  `}</style>
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
