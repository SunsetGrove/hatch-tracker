"use client"; // Error boundaries must be Client Components

/**
 * Root-level error boundary. Next.js auto-generates a default one when
 * this file is absent, but the auto-generated `_global-error` page fails
 * to prerender on this Next.js 16 / React 19 combo (a
 * `Cannot read properties of null (reading 'useContext')` error thrown
 * from inside Next's own default boundary component during `next build`,
 * reproduced even before any Phase B/C/D/E code existed). Providing an
 * explicit `global-error.tsx` replaces the broken default and lets
 * `next build` complete.
 */
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  return (
    <html lang="en">
      <body>
        <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
          <h2>Something went wrong</h2>
          <p style={{ color: "#666" }}>
            An unexpected error occurred. Please refresh the page.
          </p>
          {process.env.NODE_ENV !== "production" && (
            <pre style={{ whiteSpace: "pre-wrap", color: "#b91c1c" }}>
              {error.message}
            </pre>
          )}
        </div>
      </body>
    </html>
  );
}
