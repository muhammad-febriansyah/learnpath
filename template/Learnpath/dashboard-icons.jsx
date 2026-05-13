/* Icon set for the admin dashboard. Stroke-only line icons, currentColor.
   Exported on window so other babel scripts can reuse. */

const Icon = ({ d, children, size = 20, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
       strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}>
    {d ? <path d={d} /> : children}
  </svg>
);

const IconDashboard = (p) => <Icon {...p}><rect x="3" y="3" width="8" height="10" rx="2"/><rect x="13" y="3" width="8" height="6" rx="2"/><rect x="13" y="11" width="8" height="10" rx="2"/><rect x="3" y="15" width="8" height="6" rx="2"/></Icon>;
const IconBook     = (p) => <Icon {...p}><path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2V5Z"/><path d="M18 17H6"/><path d="M9 7h6"/></Icon>;
const IconUsers    = (p) => <Icon {...p}><circle cx="9" cy="9" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="8" r="2.6"/><path d="M16 14a5 5 0 0 1 5 5"/></Icon>;
const IconCap      = (p) => <Icon {...p}><path d="M2 9 12 4l10 5-10 5L2 9Z"/><path d="M6 11v5a6 6 0 0 0 12 0v-5"/><path d="M20 9v6"/></Icon>;
const IconList     = (p) => <Icon {...p}><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></Icon>;
const IconWallet   = (p) => <Icon {...p}><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2" fill="currentColor" stroke="none"/></Icon>;
const IconBadge    = (p) => <Icon {...p}><circle cx="12" cy="9" r="5"/><path d="M8.5 13 7 21l5-3 5 3-1.5-8"/></Icon>;
const IconChart    = (p) => <Icon {...p}><path d="M4 20V8"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/></Icon>;
const IconCog      = (p) => <Icon {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></Icon>;
const IconSearch   = (p) => <Icon {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></Icon>;
const IconBell     = (p) => <Icon {...p}><path d="M6 8a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></Icon>;
const IconChevron  = (p) => <Icon {...p}><path d="m6 9 6 6 6-6"/></Icon>;
const IconChevR    = (p) => <Icon {...p}><path d="m9 6 6 6-6 6"/></Icon>;
const IconChevL    = (p) => <Icon {...p}><path d="m15 6-6 6 6 6"/></Icon>;
const IconSparkle  = (p) => <Icon {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></Icon>;
const IconBolt     = (p) => <Icon {...p}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></Icon>;
const IconRank     = (p) => <Icon {...p}><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v6a5 5 0 0 1-10 0V4Z"/><path d="M17 5h3v3a3 3 0 0 1-3 3"/><path d="M7 5H4v3a3 3 0 0 0 3 3"/></Icon>;
const IconPanel    = (p) => <Icon {...p}><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></Icon>;
const IconPlus     = (p) => <Icon {...p}><path d="M12 5v14"/><path d="M5 12h14"/></Icon>;
const IconArrowUp  = (p) => <Icon {...p}><path d="m5 12 7-7 7 7"/><path d="M12 5v14"/></Icon>;
const IconArrowDn  = (p) => <Icon {...p}><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></Icon>;
const IconUpRight  = (p) => <Icon {...p}><path d="M7 17 17 7"/><path d="M8 7h9v9"/></Icon>;
const IconHelp     = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7"/><circle cx="12" cy="17" r=".7" fill="currentColor" stroke="none"/></Icon>;
const IconDot      = (p) => <Icon {...p}><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/></Icon>;
const IconFilter   = (p) => <Icon {...p}><path d="M3 5h18"/><path d="M6 12h12"/><path d="M10 19h4"/></Icon>;
const IconDownload = (p) => <Icon {...p}><path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/></Icon>;
const IconPlay     = (p) => <Icon {...p}><path d="M7 5v14l12-7L7 5Z"/></Icon>;
const IconClock    = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></Icon>;
const IconLogout   = (p) => <Icon {...p}><path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="m16 8 4 4-4 4"/><path d="M20 12H9"/></Icon>;
const IconSun      = (p) => <Icon {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></Icon>;
const IconMessage  = (p) => <Icon {...p}><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-5l-4 4v-4H6a2 2 0 0 1-2-2V5Z"/></Icon>;
const IconCheckSm  = (p) => <Icon {...p}><path d="m5 12 5 5 9-11"/></Icon>;

/* Small "LP" mark distilled from the uploaded logo */
function LogoMark({ className = "" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g fill="currentColor">
        <rect x="10" y="10" width="9" height="44" rx="1.5"/>
        <path d="M30 10h10a12 12 0 0 1 0 24H30v-9h9a3 3 0 1 0 0-6h-9v-9Z"/>
        <rect x="19" y="46" width="6" height="8"/>
        <rect x="25" y="40" width="6" height="14"/>
        <rect x="31" y="34" width="6" height="20"/>
      </g>
      <path d="M14 50 C 22 36, 30 28, 42 22" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"/>
      <path d="M37 19l6 1 1 6" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

Object.assign(window, {
  IconDashboard, IconBook, IconUsers, IconCap, IconList, IconWallet, IconBadge,
  IconChart, IconCog, IconSearch, IconBell, IconChevron, IconChevR, IconChevL,
  IconSparkle, IconBolt, IconRank, IconPanel, IconPlus,
  IconArrowUp, IconArrowDn, IconUpRight, IconHelp, IconDot, IconFilter,
  IconDownload, IconPlay, IconClock, IconLogout, IconSun, IconMessage, IconCheckSm,
  LogoMark,
});
