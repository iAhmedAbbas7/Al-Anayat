import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import sharp from "sharp";

import type { HeroCopy } from "@/content/types";
import { site } from "@/content/site";

const ASSETS = join(process.cwd(), "src", "assets");

const INK = "#050a12";
const BRAND_300 = "#7ac8ec";
const BRAND_400 = "#3fb0e2";
const STEEL_300 = "#bfc5c8";
const STEEL_400 = "#a3aaac";
const STEEL_500 = "#879093";

const STREAMS = [
  "M-50 220 C 300 140, 520 300, 820 210 S 1300 120, 1650 240",
  "M-50 300 C 260 250, 560 380, 880 300 S 1320 210, 1650 330",
  "M-50 380 C 340 330, 600 470, 940 390 S 1360 300, 1650 420",
  "M-50 460 C 280 430, 620 540, 980 470 S 1380 400, 1650 500",
  "M-50 540 C 320 520, 660 610, 1020 550 S 1400 480, 1650 580",
] as const;

const CORNERS = [
  { key: "top-left", style: { top: 18, left: 18, borderTopWidth: 1, borderLeftWidth: 1 } },
  { key: "top-right", style: { top: 18, right: 18, borderTopWidth: 1, borderRightWidth: 1 } },
  { key: "bottom-left", style: { bottom: 18, left: 18, borderBottomWidth: 1, borderLeftWidth: 1 } },
  {
    key: "bottom-right",
    style: { bottom: 18, right: 18, borderBottomWidth: 1, borderRightWidth: 1 },
  },
] as const;

const BACKDROP = [
  {
    key: "grid",
    backgroundImage:
      "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
    backgroundSize: "48px 48px",
  },
  {
    key: "vignette",
    backgroundImage: `radial-gradient(circle at 72% 42%, transparent 0%, ${INK} 68%)`,
  },
  {
    key: "glow",
    backgroundImage: "radial-gradient(circle at 80% 32%, rgba(24,152,208,0.3) 0%, transparent 44%)",
  },
] as const;

const PHOTO_BOX = { width: 320, height: 268 } as const;

const mono = (fontSize: number, letterSpacing: number) =>
  ({ fontFamily: "Geist Mono", fontSize, letterSpacing, textTransform: "uppercase" }) as const;

const readAsset = (path: string) => readFile(join(ASSETS, path));

async function pngDataUri(path: string, width: number): Promise<string> {
  const png = await sharp(await readAsset(path))
    .resize({ width, withoutEnlargement: true })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function productPhoto(slug: string) {
  "use cache";
  cacheLife("max");
  const { data, info } = await sharp(await readAsset(`images/products/${slug}.webp`))
    .resize({
      width: PHOTO_BOX.width * 2,
      height: PHOTO_BOX.height * 2,
      fit: "inside",
      withoutEnlargement: true,
    })
    .png()
    .toBuffer({ resolveWithObject: true });
  const scale = Math.min(PHOTO_BOX.width / info.width, PHOTO_BOX.height / info.height);
  return {
    src: `data:image/png;base64,${data.toString("base64")}`,
    width: Math.round(info.width * scale),
    height: Math.round(info.height * scale),
  };
}

const [archivo, geist, geistMono, logo] = await Promise.all([
  readAsset("fonts/archivo-semibold-semiexpanded.ttf"),
  readAsset("fonts/geist-regular.ttf"),
  readAsset("fonts/geist-mono-medium.ttf"),
  pngDataUri("images/brand/logo.webp", 560),
]);

export const shareImageSize = { width: 1200, height: 630 };

export const shareImageContentType = "image/png";

interface ShareCard {
  readonly eyebrow: string;
  readonly title: string;
  readonly summary: string;
  readonly product?: {
    readonly slug: string;
    readonly reference: string;
    readonly family: string;
  };
}

export const heroShareCard = ({ kicker, headline, highlight, lead }: HeroCopy): ShareCard => ({
  eyebrow: kicker,
  title: `${headline} ${highlight}`,
  summary: lead,
});

export const shareImageAlt = (subject: string) => `${site.name}: ${subject}`;

export function heroShareImage(copy: HeroCopy) {
  const card = heroShareCard(copy);
  return {
    alt: shareImageAlt(card.title),
    render: () => renderShareImage(card),
  };
}

export async function renderShareImage({ eyebrow, title, summary, product }: ShareCard) {
  const photo = product ? await productPhoto(product.slug) : null;

  return new ImageResponse(
    <div
      style={{
        position: "relative",
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: INK,
        color: "white",
        fontFamily: "Geist",
      }}
    >
      {BACKDROP.map(({ key, ...layer }) => (
        <div key={key} style={{ position: "absolute", inset: 0, display: "flex", ...layer }} />
      ))}
      {photo ? null : (
        <svg
          width="1200"
          height="630"
          viewBox="0 0 1600 760"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: "absolute", inset: 0, opacity: 0.5 }}
        >
          <defs>
            <linearGradient id="stream" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor={BRAND_400} stopOpacity="0" />
              <stop offset="0.45" stopColor={BRAND_400} stopOpacity="1" />
              <stop offset="1" stopColor={BRAND_300} stopOpacity="0" />
            </linearGradient>
          </defs>
          {STREAMS.map((d) => (
            <path key={d} d={d} fill="none" stroke="url(#stream)" strokeWidth="1.6" />
          ))}
        </svg>
      )}

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "56px 64px 48px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              width: 262,
              height: 46,
              backgroundImage: `url(${logo})`,
              backgroundSize: "100% 100%",
            }}
          />
          <div style={{ display: "flex", color: STEEL_400, ...mono(16, 2.6) }}>
            {site.url.replace(/^https:\/\/www\./, "")}
          </div>
        </div>

        <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 56 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 9,
                  height: 9,
                  backgroundColor: BRAND_400,
                  transform: "rotate(45deg)",
                }}
              />
              <div style={{ display: "flex", color: BRAND_300, ...mono(18, 2.9) }}>{eyebrow}</div>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontFamily: "Archivo",
                fontSize: photo ? 62 : 70,
                lineHeight: 1.04,
                letterSpacing: -1.6,
                textWrap: "balance",
                maxWidth: photo ? 600 : 960,
              }}
            >
              {title}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontSize: 26,
                lineHeight: 1.42,
                color: STEEL_300,
                maxWidth: photo ? 580 : 900,
              }}
            >
              {summary}
            </div>
          </div>

          {product && photo ? (
            <div
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 412,
                height: 412,
                borderRadius: 28,
                border: "1px solid rgba(255,255,255,0.1)",
                backgroundImage:
                  "radial-gradient(60% 55% at 50% 46%, rgba(63,176,226,0.22), transparent 72%), linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.015))",
              }}
            >
              {CORNERS.map((corner) => (
                <div
                  key={corner.key}
                  style={{
                    position: "absolute",
                    width: 20,
                    height: 20,
                    borderColor: "rgba(63,176,226,0.5)",
                    borderStyle: "solid",
                    borderWidth: 0,
                    ...corner.style,
                  }}
                />
              ))}
              <div
                style={{
                  position: "absolute",
                  top: 26,
                  left: 30,
                  right: 30,
                  display: "flex",
                  justifyContent: "space-between",
                  ...mono(14, 2.2),
                }}
              >
                <span style={{ color: BRAND_300 }}>Ref {product.reference}</span>
                <span style={{ color: STEEL_400 }}>{product.family}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  width: photo.width,
                  height: photo.height,
                  marginTop: 18,
                  backgroundImage: `url(${photo.src})`,
                  backgroundSize: "100% 100%",
                }}
              />
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 22,
            borderTop: "1px solid rgba(255,255,255,0.1)",
            color: STEEL_500,
            ...mono(15, 2.4),
          }}
        >
          <span>Air humidification · Ventilation · Waste collection</span>
          <span>Since {site.foundingYear}</span>
        </div>
      </div>
    </div>,
    {
      ...shareImageSize,
      fonts: [
        { name: "Archivo", data: archivo, weight: 600, style: "normal" },
        { name: "Geist", data: geist, weight: 400, style: "normal" },
        { name: "Geist Mono", data: geistMono, weight: 500, style: "normal" },
      ],
    },
  );
}
