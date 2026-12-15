import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/** The card WhatsApp, Facebook and others draw when mangalyam.my is shared. */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";
export const alt = "Mangalyam — Indian wedding and event e-invitations in Malaysia";

async function font(file: string) {
  try {
    return await readFile(path.join(process.cwd(), "public", "og-fonts", file));
  } catch {
    return null;
  }
}

/** The wordmark as a data URL: the image renderer cannot fetch from the site itself. */
async function logo(): Promise<string | null> {
  try {
    const png = await readFile(path.join(process.cwd(), "public", "brand", "logo-gold.png"));
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function Image() {
  const [serif, italic, sans, mark] = await Promise.all([
    font("cormorant-garamond-latin-500-normal.woff"),
    font("cormorant-garamond-latin-500-italic.woff"),
    font("jost-latin-500-normal.woff"),
    logo(),
  ]);
  const fonts = [
    serif && { name: "Cormorant", data: serif, weight: 500 as const, style: "normal" as const },
    italic && { name: "Cormorant", data: italic, weight: 500 as const, style: "italic" as const },
    sans && { name: "Jost", data: sans, weight: 500 as const, style: "normal" as const },
  ].filter(Boolean) as { name: string; data: Buffer; weight: 500; style: "normal" | "italic" }[];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          background: "radial-gradient(ellipse 70% 70% at 50% 40%, #6a1529 0%, #2a0711 60%, #190409 100%)", color: "#FAF5EA",
        }}
      >
        <div style={{ position: "absolute", top: 28, left: 28, right: 28, bottom: 28, border: "2px solid rgba(201,162,39,.7)", borderRadius: 24, display: "flex" }} />
        <div style={{ fontFamily: "Jost", fontSize: 26, letterSpacing: 8, color: "#EBD79B", textTransform: "uppercase" }}>Vanakkam</div>
        {mark ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mark} alt="Mangalyam" width={620} height={128} style={{ marginTop: 22, marginBottom: 14 }} />
        ) : (
          <div style={{ fontFamily: "Cormorant", fontSize: 132, marginTop: 10, letterSpacing: 2 }}>Mangalyam</div>
        )}
        <div style={{ fontFamily: "Cormorant", fontStyle: "italic", fontSize: 46, color: "#EBD79B", marginTop: 6 }}>
          E-invitations for every celebration
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 44, fontFamily: "Jost", fontSize: 26 }}>
          {["Design it free", "Share on WhatsApp", "Track every RSVP"].map((t) => (
            <div key={t} style={{ padding: "10px 24px", borderRadius: 99, border: "2px solid rgba(235,215,155,.55)", display: "flex" }}>{t}</div>
          ))}
        </div>
        <div style={{ position: "absolute", bottom: 52, fontFamily: "Jost", fontSize: 24, letterSpacing: 3, color: "#EBD79B" }}>mangalyam.my</div>
      </div>
    ),
    { ...size, fonts },
  );
}
