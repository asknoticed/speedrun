import { ImageResponse } from "next/og";
import { loadLocalFont } from "@/app/lib/og/fonts";
import { OG_IMAGE_SIZE, OG_IMAGE_CONTENT_TYPE } from "@/app/lib/og/generic-image";

const TITLE = "how to get noticed by a16z";
const SUBTITLE = "an open directory of 835 speedrun alumni, partners, scouts and team.";

export const alt = TITLE;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const runtime = "nodejs";

export default async function Image() {
  const instrumentSerif = await loadLocalFont(
    "fonts/InstrumentSerif-Regular.ttf",
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0a0a",
          backgroundImage:
            "radial-gradient(ellipse at 30% 20%, rgba(196,181,160,0.16) 0%, transparent 60%)",
          padding: "60px 80px",
        }}
      >
        <div
          style={{
            fontFamily: "Instrument Serif",
            fontSize: 96,
            fontWeight: 400,
            letterSpacing: "-0.02em",
            textAlign: "center",
            lineHeight: 1.2,
            maxWidth: 1060,
            textTransform: "lowercase",
            backgroundImage:
              "linear-gradient(180deg, #f0ede8 0%, #a09a94 100%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            color: "transparent",
            display: "flex",
          }}
        >
          {TITLE}
        </div>
        <div
          style={{
            fontFamily: "Instrument Serif",
            fontSize: 42,
            fontWeight: 400,
            color: "#6b6560",
            lineHeight: 1.4,
            textAlign: "center",
            maxWidth: 640,
            marginTop: 32,
            display: "flex",
          }}
        >
          {SUBTITLE}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 40,
            fontFamily: "Instrument Serif",
            fontSize: 30,
            color: "#6b6560",
            display: "flex",
          }}
        >
          asknoticed.com
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        {
          name: "Instrument Serif",
          data: instrumentSerif,
          style: "normal",
          weight: 400,
        },
      ],
    },
  );
}
