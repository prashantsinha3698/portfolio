/**
 * perfTier.ts — Device performance tier detection.
 * Mirrors the loehx.com strategy: hardwareConcurrency + deviceMemory -> low/medium/high.
 */

export type PerfTier = "low" | "medium" | "high";

let gpu: boolean | null = null;

/**
 * Whether a graphics card draws WebGL here. Without one the browser draws every 3D frame on the
 * processor, which freezes the page for seconds, however many cores the machine has.
 */
export function hasGpu(): boolean {
  if (typeof window === "undefined") return false;
  if (gpu === null) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      // Some browsers pass the check above and only admit it in the renderer's name.
      const info = gl?.getExtension("WEBGL_debug_renderer_info");
      const name = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : "";
      gpu = !!gl && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      gpu = false;
    }
  }
  return gpu;
}

export function detectPerfTier(): PerfTier {
  if (typeof window === "undefined") return "medium";
  try {
    const param = new URLSearchParams(window.location.search).get("perf");
    if (param === "low" || param === "medium" || param === "high") return param;
    const stored = localStorage.getItem("site-perf-tier");
    if (stored === "low" || stored === "medium" || stored === "high") return stored;
  } catch (_) {}

  if (!hasGpu()) return "low";

  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as any).deviceMemory ?? 4;
  let score = 0;
  if (cores >= 8) score += 2; else if (cores >= 4) score += 1; else score -= 1;
  if (mem >= 8) score += 2; else if (mem >= 4) score += 1; else score -= 1;
  if (score >= 3) return "high";
  if (score >= 0) return "medium";
  return "low";
}

export function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return "ontouchstart" in window || navigator.maxTouchPoints > 0;
}
