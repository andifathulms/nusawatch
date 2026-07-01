"use client";

/** Export the SVG chart inside `targetId` as a PNG. Dependency-free:
 *  serializes the SVG, resolves CSS custom properties (var(--x)) against the
 *  document root, and rasterizes onto a 2x canvas with the app background. */
function resolveCssVars(svg: string): string {
  const root = getComputedStyle(document.documentElement);
  return svg.replace(/var\((--[a-zA-Z0-9-]+)\)/g, (_, name) => {
    return root.getPropertyValue(name).trim() || "#000";
  });
}

export function PngExportButton({
  targetId,
  filename,
  label = "PNG",
}: {
  targetId: string;
  filename: string;
  label?: string;
}) {
  const onClick = () => {
    const container = document.getElementById(targetId);
    const svg = container?.querySelector("svg");
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    const clone = svg.cloneNode(true) as SVGElement;
    clone.setAttribute("width", String(w));
    clone.setAttribute("height", String(h));
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

    const serialized = resolveCssVars(new XMLSerializer().serializeToString(clone));
    const bg =
      getComputedStyle(document.documentElement).getPropertyValue("--void").trim() ||
      "#08080b";

    const svgUrl = URL.createObjectURL(
      new Blob([serialized], { type: "image/svg+xml;charset=utf-8" }),
    );
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = w * scale;
      canvas.height = h * scale;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(scale, scale);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
      }
      URL.revokeObjectURL(svgUrl);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = filename.endsWith(".png") ? filename : `${filename}.png`;
        a.click();
        URL.revokeObjectURL(a.href);
      });
    };
    img.src = svgUrl;
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:border-signal-blue hover:text-text-primary"
      title="Download chart as PNG"
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
      </svg>
      {label}
    </button>
  );
}
