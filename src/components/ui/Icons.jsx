/* ==========================================================================
   Icon set — inline SVG, single stroke weight, currentColor throughout.
   No icon library: a dozen 24px glyphs is not worth a dependency, and
   inlining keeps them themeable and free of a network round-trip.
   ========================================================================== */

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const Svg = ({ size = 22, children, ...rest }) => (
  <svg width={size} height={size} {...base} {...rest}>
    {children}
  </svg>
);

/* The brand mark — a soft heart. Filled, not stroked, so it reads at 20px. */
export const HeartMark = ({ size = 38, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
    {...rest}
  >
    <path
      d="M24 41.5S6.5 31.2 6.5 19.4C6.5 13.1 11.3 8.5 17 8.5c3.9 0 6.1 1.9 7 3.6.9-1.7 3.1-3.6 7-3.6 5.7 0 10.5 4.6 10.5 10.9C41.5 31.2 24 41.5 24 41.5Z"
      fill="currentColor"
    />
    <circle cx="17.5" cy="18" r="2.6" fill="#fff" opacity=".82" />
  </svg>
);

export const Heart = (p) => (
  <Svg {...p}>
    <path d="M20.8 8.6a5 5 0 0 0-8.8-2.1A5 5 0 0 0 3.2 8.6c0 5.3 8.8 10.4 8.8 10.4s8.8-5.1 8.8-10.4Z" />
  </Svg>
);

export const Broken = (p) => (
  <Svg {...p}>
    <path d="M20.8 8.6a5 5 0 0 0-8.8-2.1A5 5 0 0 0 3.2 8.6c0 5.3 8.8 10.4 8.8 10.4s8.8-5.1 8.8-10.4Z" />
    <path d="m12 5.6-2 4 3 2.2-2.4 4.1" />
  </Svg>
);

export const Home = (p) => (
  <Svg {...p}>
    <path d="M3.5 10.4 12 3.8l8.5 6.6" />
    <path d="M5.6 9v10.2h12.8V9" />
    <path d="M10 19.2v-5.4h4v5.4" />
  </Svg>
);

export const People = (p) => (
  <Svg {...p}>
    <circle cx="9" cy="8.2" r="3.3" />
    <path d="M2.9 19.6c0-3.2 2.7-5.5 6.1-5.5s6.1 2.3 6.1 5.5" />
    <path d="M16.4 5.4a3.3 3.3 0 0 1 0 6.1" />
    <path d="M17.9 14.6c2 .7 3.3 2.5 3.3 5" />
  </Svg>
);

export const Sparkle = (p) => (
  <Svg {...p}>
    <path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.7L12 18l-1.7-5.6L4.8 10.7 10.3 9Z" />
    <path d="M18.6 3.4v3M20.1 4.9h-3" />
  </Svg>
);

export const Lock = (p) => (
  <Svg {...p}>
    <rect x="4.4" y="10.2" width="15.2" height="10.4" rx="3" />
    <path d="M8.2 10.2V7.4a3.8 3.8 0 0 1 7.6 0v2.8" />
    <circle cx="12" cy="15.1" r="1.3" />
  </Svg>
);

export const Shield = (p) => (
  <Svg {...p}>
    <path d="M12 3.2 19 5.6v5.6c0 4.4-3 7.4-7 9.6-4-2.2-7-5.2-7-9.6V5.6Z" />
    <path d="m9.2 12 2 2 3.6-3.8" />
  </Svg>
);

export const Chat = (p) => (
  <Svg {...p}>
    <path d="M20.4 12.2a7.9 7.9 0 0 1-8.5 7.9L5 21.2l1.1-6.5a7.9 7.9 0 0 1 6-11.6 7.9 7.9 0 0 1 8.3 9.1Z" />
  </Svg>
);

export const Clock = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M12 7.2V12l3.2 2" />
  </Svg>
);

export const Video = (p) => (
  <Svg {...p}>
    <rect x="2.8" y="6.2" width="12.6" height="11.6" rx="3" />
    <path d="m15.4 11 5.8-3.2v8.4L15.4 13Z" />
  </Svg>
);

export const Check = (p) => (
  <Svg {...p}>
    <path d="m5 12.6 4.4 4.4L19 7.4" />
  </Svg>
);

export const CheckSmall = ({ size = 14, ...p }) => (
  <Svg size={size} strokeWidth={2.6} {...p}>
    <path d="m5 12.6 4.4 4.4L19 7.4" />
  </Svg>
);

export const Copy = (p) => (
  <Svg {...p}>
    <rect x="8.6" y="8.6" width="11.6" height="11.6" rx="2.6" />
    <path d="M15.4 5.4a2.6 2.6 0 0 0-2.6-2.6H6.4a2.6 2.6 0 0 0-2.6 2.6v6.4a2.6 2.6 0 0 0 2.6 2.6" />
  </Svg>
);

export const Upload = (p) => (
  <Svg {...p}>
    <path d="M12 15.6V4.4" />
    <path d="m7.6 8.8 4.4-4.4 4.4 4.4" />
    <path d="M4.4 15.2v2.6a2.6 2.6 0 0 0 2.6 2.6h10a2.6 2.6 0 0 0 2.6-2.6v-2.6" />
  </Svg>
);

export const Image = (p) => (
  <Svg {...p}>
    <rect x="3.4" y="4.6" width="17.2" height="14.8" rx="3" />
    <circle cx="8.6" cy="9.8" r="1.7" />
    <path d="m4.4 17.2 4.8-4.6 3.4 3.2 3-2.6 4 3.8" />
  </Svg>
);

export const Trash = (p) => (
  <Svg {...p}>
    <path d="M4.6 6.6h14.8" />
    <path d="M9.2 6.6V4.9a1.5 1.5 0 0 1 1.5-1.5h2.6a1.5 1.5 0 0 1 1.5 1.5v1.7" />
    <path d="M6.6 6.6 7.5 19a1.8 1.8 0 0 0 1.8 1.6h5.4A1.8 1.8 0 0 0 16.5 19l.9-12.4" />
  </Svg>
);

export const ArrowRight = (p) => (
  <Svg {...p}>
    <path d="M4.6 12h14.2" />
    <path d="m13.4 6.6 5.4 5.4-5.4 5.4" />
  </Svg>
);

export const ArrowLeft = (p) => (
  <Svg {...p}>
    <path d="M19.4 12H5.2" />
    <path d="m10.6 6.6-5.4 5.4 5.4 5.4" />
  </Svg>
);

export const Alert = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M12 7.8v4.6M12 15.8v.2" />
  </Svg>
);

export const Info = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M12 11.2v5M12 7.9v.2" />
  </Svg>
);

export const Mail = (p) => (
  <Svg {...p}>
    <rect x="3" y="5.4" width="18" height="13.2" rx="3" />
    <path d="m4 7.6 7.1 4.8a1.6 1.6 0 0 0 1.8 0L20 7.6" />
  </Svg>
);

export const Calendar = (p) => (
  <Svg {...p}>
    <rect x="3.6" y="5.4" width="16.8" height="15" rx="3" />
    <path d="M3.6 10h16.8M8.4 3.4v3.6M15.6 3.4v3.6" />
  </Svg>
);

/* Maps a topic's `icon` key to its component. */
export const TOPIC_ICONS = {
  heart: Heart,
  broken: Broken,
  home: Home,
  people: People,
  sparkle: Sparkle,
};
