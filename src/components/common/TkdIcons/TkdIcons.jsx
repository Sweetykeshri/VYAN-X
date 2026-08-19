/**
 * TkdIcons — Taekwondo-themed SVG icon set
 * All icons are pure inline SVG, zero external deps.
 * Default size: 24×24. Pass size, color, className, style as needed.
 */

/* ── Base wrapper ── */
const Svg = ({ size = 24, color = 'currentColor', children, ...rest }) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24"
    fill="none" stroke={color} strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
);

/* ── Roundhouse kick silhouette ── */
export const TkdKickIcon = (props) => (
  <Svg {...props}>
    {/* head */}
    <circle cx="12" cy="3" r="1.8" />
    {/* torso */}
    <line x1="12" y1="4.8" x2="12" y2="12" />
    {/* kicking leg — high roundhouse arc */}
    <path d="M12 12 Q16 8 20 4" strokeWidth="1.8" />
    {/* kicking foot */}
    <path d="M19 3.5 L21 3 L20.5 5" />
    {/* support leg */}
    <line x1="12" y1="12" x2="10" y2="18" />
    <line x1="10" y1="18" x2="9" y2="21" />
    {/* guard arm up */}
    <path d="M12 8 Q9 6 7 5" />
    {/* lead arm */}
    <path d="M12 8 Q15 9 16 11" />
  </Svg>
);

/* ── Black belt / belt rank ── */
export const TkdBeltIcon = (props) => (
  <Svg {...props}>
    {/* belt body */}
    <rect x="2" y="10" width="20" height="4" rx="2" />
    {/* center knot */}
    <rect x="10" y="9" width="4" height="6" rx="1" />
    {/* left tail */}
    <path d="M2 12 L2 15 M2 15 L5 21" strokeWidth="1.4" />
    {/* right tail */}
    <path d="M22 12 L22 15 M22 15 L19 21" strokeWidth="1.4" />
    {/* rank stripes */}
    <line x1="14.5" y1="9.2" x2="14.5" y2="14.8" strokeWidth="1" />
    <line x1="16"   y1="9.2" x2="16"   y2="14.8" strokeWidth="1" />
  </Svg>
);

/* ── Sparring / two fighters ── */
export const TkdSparringIcon = (props) => (
  <Svg {...props}>
    {/* fighter left — head */}
    <circle cx="6" cy="3.5" r="1.6" />
    {/* fighter left — torso + kick */}
    <line x1="6" y1="5.1" x2="6" y2="12" />
    <path d="M6 12 Q10 9 14 7" strokeWidth="1.7" />
    {/* fighter left — support */}
    <line x1="6" y1="12" x2="4.5" y2="18" />
    {/* fighter right — head */}
    <circle cx="18" cy="3.5" r="1.6" />
    {/* fighter right — torso + guard */}
    <line x1="18" y1="5.1" x2="18" y2="12" />
    <path d="M18 8 Q15 7 13 8" />
    {/* fighter right — legs */}
    <line x1="18" y1="12" x2="17" y2="18" />
    <line x1="17" y1="18" x2="16.5" y2="21" />
    {/* impact burst between them */}
    <path d="M13 7 L14 6 L13.5 8" strokeWidth="1" />
  </Svg>
);

/* ── Taekwondo board break ── */
export const TkdBreakIcon = (props) => (
  <Svg {...props}>
    {/* board left half */}
    <rect x="1" y="8" width="9" height="8" rx="1" />
    {/* board right half */}
    <rect x="14" y="8" width="9" height="8" rx="1" />
    {/* crack / break gap */}
    <path d="M10 8 L11.5 12 L10 16" strokeWidth="1.2" />
    <path d="M14 8 L12.5 12 L14 16" strokeWidth="1.2" />
    {/* impact lines */}
    <line x1="12" y1="2"  x2="12" y2="6"  strokeWidth="1.4" />
    <line x1="9"  y1="3"  x2="10.5" y2="6" strokeWidth="1" />
    <line x1="15" y1="3"  x2="13.5" y2="6" strokeWidth="1" />
  </Svg>
);

/* ── Taekwondo head-kick target ── */
export const TkdTargetIcon = (props) => (
  <Svg {...props}>
    {/* outer ring */}
    <circle cx="12" cy="12" r="10" />
    {/* inner ring */}
    <circle cx="12" cy="12" r="6" />
    {/* centre dot */}
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    {/* kick approach line */}
    <path d="M2 20 Q6 14 10 11" strokeWidth="1.6" strokeDasharray="2 2" />
    {/* foot */}
    <path d="M8.5 12.5 L10.5 11 L10 13" strokeWidth="1.2" />
  </Svg>
);

/* ── Athlete / fighter stance ── */
export const TkdAthleteIcon = (props) => (
  <Svg {...props}>
    {/* head */}
    <circle cx="12" cy="3.5" r="2" />
    {/* torso */}
    <line x1="12" y1="5.5" x2="12" y2="13" />
    {/* arms in guard */}
    <path d="M12 7 Q8  5 7  7" />
    <path d="M12 7 Q16 5 17 7" />
    {/* left leg forward stance */}
    <line x1="12" y1="13" x2="9"  y2="18" />
    <line x1="9"  y1="18" x2="8.5"y2="21" />
    {/* right leg back stance */}
    <line x1="12" y1="13" x2="15" y2="17" />
    <line x1="15" y1="17" x2="15.5" y2="21" />
  </Svg>
);

/* ── WTF/WT logo-inspired octagon ── */
export const TkdOctagonIcon = (props) => (
  <Svg {...props}>
    {/* octagon */}
    <polygon points="9,2 15,2 21,7 21,15 15,22 9,22 3,15 3,7" />
    {/* inner TKD T shape */}
    <line x1="8"  y1="9"  x2="16" y2="9"  strokeWidth="1.8" />
    <line x1="12" y1="9"  x2="12" y2="16" strokeWidth="1.8" />
  </Svg>
);

/* ── Kick speed / motion lines ── */
export const TkdSpeedIcon = (props) => (
  <Svg {...props}>
    {/* three horizontal speed lines */}
    <line x1="2"  y1="8"  x2="14" y2="8"  />
    <line x1="2"  y1="12" x2="18" y2="12" strokeWidth="2" />
    <line x1="2"  y1="16" x2="12" y2="16" />
    {/* arrowhead */}
    <path d="M14 9.5 L19 12 L14 14.5" />
  </Svg>
);

/* ── Medal / achievement ── */
export const TkdMedalIcon = (props) => (
  <Svg {...props}>
    {/* ribbon top */}
    <path d="M9 2 L12 6 L15 2" />
    {/* ribbon straps */}
    <line x1="10" y1="2" x2="9"  y2="8" />
    <line x1="14" y1="2" x2="15" y2="8" />
    {/* medal circle */}
    <circle cx="12" cy="16" r="6" />
    {/* star inside */}
    <path d="M12 11.5 L13.2 14.2 L16 14.6 L14 16.5 L14.5 19.3 L12 17.9 L9.5 19.3 L10 16.5 L8 14.6 L10.8 14.2 Z"
      strokeWidth="1" fill="none" />
  </Svg>
);

/* ── Training / dojo ── */
export const TkdDojoIcon = (props) => (
  <Svg {...props}>
    {/* floor mat rectangle */}
    <rect x="2" y="14" width="20" height="7" rx="1.5" />
    {/* mat lines */}
    <line x1="8"  y1="14" x2="8"  y2="21" strokeWidth="1" />
    <line x1="16" y1="14" x2="16" y2="21" strokeWidth="1" />
    {/* athlete on mat */}
    <circle cx="12" cy="7" r="2" />
    <line x1="12" y1="9" x2="12" y2="14" />
    <path d="M12 10 Q8 8 7 10" />
    <path d="M12 10 Q16 8 17 10" />
  </Svg>
);

/* ── Poomsae / forms pattern ── */
export const TkdPoomsaeIcon = (props) => (
  <Svg {...props}>
    {/* directional pattern — 十 shape with arrows, representing kata paths */}
    <line x1="12" y1="2"  x2="12" y2="22" />
    <line x1="2"  y1="12" x2="22" y2="12" />
    {/* arrow tips */}
    <path d="M9 5 L12 2 L15 5"  strokeWidth="1.2" />
    <path d="M9 19 L12 22 L15 19" strokeWidth="1.2" />
    <path d="M5 9 L2 12 L5 15"  strokeWidth="1.2" />
    <path d="M19 9 L22 12 L19 15" strokeWidth="1.2" />
    {/* centre circle */}
    <circle cx="12" cy="12" r="2.5" fill="none" />
  </Svg>
);
