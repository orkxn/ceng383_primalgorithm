// Small inline icon set (24×24, stroke = currentColor). No icon library needed.
const PATHS = {
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  pause: <><rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" /></>,
  prev: <><path d="M17 6l-8 6 8 6z" fill="currentColor" stroke="none" /><path d="M7 6v12" /></>,
  next: <><path d="M7 6l8 6-8 6z" fill="currentColor" stroke="none" /><path d="M17 6v12" /></>,
  reset: <><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" /><path d="M4 4v4.5h4.5" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" /></>,
  moon: <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.6 6.6 0 0 0 10.7 10.7z" />,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  lock: <><rect x="5" y="11" width="14" height="9.5" rx="2" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></>,
  shuffle: <><path d="M16 4h4v4M4 20 20 4M20 16v4h-4M14.5 14.5 20 20M4 4l5 5" /></>,
  hint: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  layers: <><path d="M12 3 3 8l9 5 9-5z" /><path d="M3 13l9 5 9-5" /></>,
  graph: <><circle cx="5" cy="6" r="2.2" /><circle cx="19" cy="8" r="2.2" /><circle cx="9" cy="18" r="2.2" /><path d="M7 6.6l9.9 1M6.1 8l2.2 7.9M10.8 16.8 17.4 9.6" /></>,
};

export default function Icon({ name, size = 16, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PATHS[name]}
    </svg>
  );
}

// The brand mark: a tiny spanning tree.
export const Logo = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M5 17.5 11 7M11 7l8 4M11 7v0M5 17.5l7.5 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    <circle cx="11" cy="7" r="3" fill="currentColor" />
    <circle cx="5" cy="17.5" r="2.5" fill="currentColor" />
    <circle cx="19" cy="11" r="2.5" fill="currentColor" />
    <circle cx="12.5" cy="19" r="2.2" fill="currentColor" opacity=".55" />
  </svg>
);
