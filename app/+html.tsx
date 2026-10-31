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
        <meta name="theme-color" content="#FFF7EC" />
        <meta
          name="description"
          content="Paninda — a home for neighborhood stores in the Philippines. Explore the early app preview."
        />
        <ScrollViewStyleReset />
        {headNodes}
        <style>{`
    body { background: #FFF7EC; }
    dialog::backdrop { background: rgba(33,27,43,0.48); }
    ::selection { background: #FF8748; color: #211B2B; }
    :focus-visible { outline: 3px solid #211B2B !important; outline-offset: 3px; }
    a, button { -webkit-tap-highlight-color: transparent; }
    a:hover { text-decoration-thickness: 2px; }
    * { scrollbar-color: #746C77 #FFF7EC; }
  `}</style>
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
