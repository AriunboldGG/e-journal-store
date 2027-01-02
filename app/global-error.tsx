"use client";

// Shown when the root layout itself fails, so globals.css and its tokens are not
// loaded here; these literal values mirror the dark theme tokens on purpose.

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="mn">
      <body style={{ margin: 0, minHeight: "100vh", background: "#111214", color: "#F4F6FA", fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", padding: 24 }}>
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 28, margin: 0 }}>Алдаа гарлаа</h1>
          <p style={{ color: "#A5ABBA", lineHeight: 1.6 }}>Хуудсыг ачаалж чадсангүй. Дахин оролдоно уу.</p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 16, minHeight: 48, padding: "0 24px", borderRadius: 999, border: 0, background: "var(--primary, #8BE04E)", color: "var(--on-primary, #06140C)", fontWeight: 600, fontSize: 16, cursor: "pointer" }}
          >
            Дахин оролдох
          </button>
        </div>
      </body>
    </html>
  );
}
