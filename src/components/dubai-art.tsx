/**
 * Hand-drawn Dubai background art. Everything here is inline SVG using
 * `currentColor`, so it costs no network requests, stays crisp at any size and
 * flips automatically between light and dark themes via the `ink` token.
 */

type ArtProps = { className?: string };

/**
 * Composite Dubai skyline, left to right: palms, Emirates Towers, Burj Al Arab,
 * Museum of the Future, Burj Khalifa, Dubai Frame, Marina towers, an observation
 * wheel and a mosque.
 */
export function DubaiSkyline({ className }: ArtProps) {
  return (
    <svg
      viewBox="0 0 1440 340"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      className={className}
      fill="currentColor"
    >
      {/* ── Low-rise cluster, far left ── */}
      <path d="M0 340V286h34v-22h26v-30h30v52h24v34z" />
      <path d="M108 340V244h30v-16h28v112z" />
      <path d="M176 340V262h22v-18h20v-26h24v122z" />

      {/* ── Emirates Towers: triangular caps ── */}
      <path d="M258 340V196h36v144z" />
      <path d="M258 196l18-58 18 58z" />
      <path d="M304 340V226h30v114z" />
      <path d="M304 226l15-46 15 46z" />

      {/* ── Burj Al Arab: the sail ── */}
      <path d="M362 340V104q26-16 46 6 44 50 54 230z" />
      <path d="M362 104l-14-58h6l12 56z" />
      <path d="M356 78h30v6h-30z" />

      {/* ── Museum of the Future: tilted torus on a plinth ── */}
      <path d="M508 340l6-46h34l6 46z" />
      <g transform="rotate(-14 531 246)">
        <path
          fillRule="evenodd"
          d="M475 246a56 50 0 10112 0 56 50 0 10-112 0zm34 0a22 18 0 1044 0 22 18 0 10-44 0z"
        />
      </g>

      {/* ── Burj Khalifa: stepped spire ── */}
      <path d="M640 340v-88h10v-56h8v-46h8v-40h8v-38h8L690 4l2 68h8v38h8v40h8v46h8v56h10v88z" />

      {/* ── Dubai Frame ── */}
      <path d="M756 340V126h92v214h-26V158h-40v182z" />

      {/* ── Marina cluster with a twisted tower ── */}
      <path d="M880 340V214h28v126z" />
      <path d="M916 340V178q14 26 0 52 14 26 0 52 14 26 0 52v6z" />
      <path d="M916 178h26v162h-26z" />
      <path d="M952 340V236h24v-14h22v118z" />
      <path d="M1006 340V258h30v82z" />

      {/* ── Resort arch ── */}
      <path
        fillRule="evenodd"
        d="M1058 340V206h30v134zm70 0V206h30v134zm-40-134h-30v-24q30-34 70-34t70 34v24h-30q0-30-40-30t-40 30z"
      />

      {/* ── Observation wheel ── */}
      <g fill="none" stroke="currentColor" strokeWidth="4">
        <circle cx="1244" cy="228" r="58" />
        <circle cx="1244" cy="228" r="8" />
        <path d="M1244 170v116M1186 228h116M1203 187l82 82M1285 187l-82 82" strokeWidth="2.5" />
        <path d="M1244 228l-26 112M1244 228l26 112" />
      </g>

      {/* ── Mosque: dome and minarets ── */}
      <path d="M1330 340v-64h94v64z" />
      <path d="M1352 276q0-52 25-52t25 52z" />
      <path d="M1375 224l2-16 2 16z" />
      <path d="M1332 276v-70h11v70z" />
      <path d="M1332 206q0-16 5.5-16t5.5 16z" />
      <path d="M1411 276v-70h11v70z" />
      <path d="M1411 206q0-16 5.5-16t5.5 16z" />
      <path d="M1430 340v-54h10v54z" />

      {/* ── Palms in the foreground ── */}
      <Palm x={44} y={340} scale={1.15} />
      <Palm x={92} y={340} scale={0.85} />
      <Palm x={1298} y={340} scale={1} />
    </svg>
  );
}

/** A single palm silhouette, anchored at the base of its trunk. */
function Palm({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-3 0q4-34 1-62l6-1q3 29-1 63z" />
      <path d="M4 -62q22-14 40-6-16-2-38 12z" />
      <path d="M4 -63q18-24 40-24-20 6-36 28z" />
      <path d="M2 -64q2-26 18-40-10 18-12 42z" />
      <path d="M0 -64q-14-24-34-28 18 8 30 30z" />
      <path d="M0 -62q-22-12-40-4 18-2 38 10z" />
      <path d="M-1 -63q-8-24-26-32 14 12 22 34z" />
    </g>
  );
}

/** Layered desert dunes for the foot of a section. */
export function DesertDunes({ className }: ArtProps) {
  return (
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      aria-hidden
      className={className}
      fill="currentColor"
    >
      <path opacity="0.5" d="M0 92q220-70 430-16t430-22q210-58 580 6v100H0z" />
      <path opacity="0.75" d="M0 124q260-56 520-6t480-30q240-44 440 12v60H0z" />
      <path d="M0 150q300-34 640 2t800-18v26H0z" />
    </svg>
  );
}

/** Repeating eight-point khatam star — traditional Islamic geometric tiling. */
export function ArabesquePattern({
  className,
  id = "khatam",
}: ArtProps & { id?: string }) {
  return (
    <svg aria-hidden className={className}>
      <defs>
        <pattern id={id} width="104" height="104" patternUnits="userSpaceOnUse">
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            transform="translate(52 52)"
          >
            <rect x="-25" y="-25" width="50" height="50" />
            <rect x="-25" y="-25" width="50" height="50" transform="rotate(45)" />
            <circle r="7" />
          </g>
          <g fill="currentColor">
            <circle cx="0" cy="0" r="1.4" />
            <circle cx="104" cy="0" r="1.4" />
            <circle cx="0" cy="104" r="1.4" />
            <circle cx="104" cy="104" r="1.4" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Soft desert sun, for the top corner of the hero. */
export function SunGlow({ className, id = "sun-core" }: ArtProps & { id?: string }) {
  return (
    <svg viewBox="0 0 400 400" aria-hidden className={className}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="45%" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="200" fill={`url(#${id})`} />
      <circle cx="200" cy="200" r="58" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

/** Traditional dhow under sail — used as a small accent. */
export function Dhow({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 220 160" aria-hidden className={className} fill="currentColor">
      <path d="M14 128q40 18 96 18t96-18q-28 22-96 22t-96-22z" />
      <path d="M28 118h164q-14 16-82 16t-82-16z" />
      <path d="M104 116V16l-58 100z" />
      <path d="M112 116V40l44 76z" />
      <path d="M103 16h4v102h-4z" />
    </svg>
  );
}
