import Image from "next/image";
import type { CSSProperties } from "react";

type LogoWatermarkProps = {
  side: "left" | "right";
  top?: CSSProperties["top"];
  bottom?: CSSProperties["bottom"];
  size?: CSSProperties["width"];
  rotate?: number;
  tint?: boolean;
  opacity?: number;
};

type WatermarkStyle = CSSProperties & {
  "--logo-watermark-size": CSSProperties["width"];
  "--logo-watermark-opacity": number;
  "--logo-watermark-rotation": string;
};

export function LogoWatermark({
  side,
  top,
  bottom,
  size = "clamp(360px, 42vw, 720px)",
  rotate = -12,
  tint = true,
  opacity = 0.07,
}: LogoWatermarkProps) {
  const style: WatermarkStyle = {
    "--logo-watermark-size": size,
    "--logo-watermark-opacity": tint ? opacity : 0.06,
    "--logo-watermark-rotation": `${rotate}deg`,
    ...(side === "left" ? { left: "-12%" } : { right: "-12%" }),
    ...(top !== undefined || bottom !== undefined
      ? { top, bottom }
      : { top: "50%", transform: "translateY(-50%)" }),
  };

  const maskStyle: CSSProperties = {
    maskImage: "url('/images/logo-mark-trimmed.png')",
    maskSize: "contain",
    maskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskImage: "url('/images/logo-mark-trimmed.png')",
    WebkitMaskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    backgroundColor: "#0F9D8A",
  };

  return (
    <div aria-hidden="true" className="logo-watermark select-none" style={style}>
      <div className="logo-watermark-blob logo-watermark-blob-teal" />
      <div className="logo-watermark-blob logo-watermark-blob-blue" />
      {tint ? (
        <div className="logo-watermark-logo" style={maskStyle} />
      ) : (
        <Image
          src="/images/logo-mark-trimmed.png"
          alt=""
          fill
          loading="lazy"
          sizes="(max-width: 767px) 320px, (max-width: 1700px) 42vw, 720px"
          className="logo-watermark-logo object-contain"
        />
      )}
    </div>
  );
}
