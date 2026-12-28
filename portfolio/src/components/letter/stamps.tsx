import type { ReactNode } from "react";

/** The four pictures on the letter's stamps. The colours come from the stamp: --k outline, --a and --b accents, --p paper. */
const ART: Record<string, ReactNode> = {
  gauge: (
    <>
      <path d="M18 218A132 132 0 0 1 282 218Z" fill="var(--p)" />
      <path d="M44 218A106 106 0 0 1 203 126" fill="none" stroke="var(--b)" strokeWidth="24" />
      <path d="M213 133A106 106 0 0 1 256 218" fill="none" stroke="var(--a)" strokeWidth="24" />
      <g strokeWidth="5"><path d="M34 176l20 7M72 122l14 15M150 86v20M228 122l-14 15M266 176l-20 7" /></g>
      <path d="M140 210L222 140L160 224Z" fill="var(--k)" />
      <circle cx="150" cy="218" r="20" fill="var(--a)" />
      <path d="M-10 238H310V280H-10Z" fill="var(--k)" />
    </>
  ),
  assembly: (
    <>
      <rect x="86" y="28" width="128" height="78" fill="var(--p)" /><path d="M118 56v20M182 56v20" stroke="var(--a)" strokeWidth="13" strokeLinecap="round" />
      <rect x="70" y="122" width="160" height="82" fill="var(--a)" /><path d="M94 146h56M94 170h36" /><circle cx="196" cy="162" r="17" fill="var(--p)" />
      <rect x="20" y="126" width="34" height="74" fill="var(--b)" /><g strokeDasharray="10 9" fill="none"><rect x="246" y="126" width="34" height="74" /><rect x="88" y="220" width="46" height="60" /></g>
      <rect x="166" y="220" width="46" height="60" fill="var(--b)" />
    </>
  ),
  toolbox: (
    <>
      <path d="M98 100V58h104v42" fill="none" strokeWidth="13" /><rect x="26" y="100" width="248" height="150" fill="var(--a)" /><path d="M26 162h248" /><rect x="124" y="142" width="52" height="42" fill="var(--p)" />
      <path d="M56 100V32h22v68M222 100V44l14 -16l14 16v56" fill="var(--b)" />
    </>
  ),
  wings: (
    <>
      <path d="M78 138C20 130 4 84 8 40C52 48 84 74 96 112Z" fill="var(--a)" /><path d="M222 138C280 130 296 84 292 40C248 48 216 74 204 112Z" fill="var(--a)" />
      <path d="M30 70q34 12 52 44M270 70q-34 12 -52 44" fill="none" /><rect x="66" y="110" width="168" height="116" fill="var(--p)" /><path d="M66 110L150 176L234 110" fill="var(--b)" />
    </>
  ),
};

export default function StampArt({ name }: { name: string }) {
  return (
    <svg className="bk-art" viewBox="0 0 300 262" preserveAspectRatio="xMidYMax meet" stroke="var(--k)" strokeWidth="5.5" strokeLinejoin="round" fill="none" aria-hidden="true">
      {ART[name]}
    </svg>
  );
}
