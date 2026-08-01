// Hand-drawn rather than pulled from an icon library: only five glyphs are
// needed, and this keeps the stroke weight matched to the rest of the UI.
// All inherit currentColor, so active/inactive state is a text-colour change.
function Glyph({ children, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

// A single heartbeat trace — the calmest way to say "the clinic, right now".
export function OverviewIcon(props) {
  return (
    <Glyph {...props}>
      <path d="M3 12h3.5l2-5.5 3.5 11 2.5-7 1.5 3H21" />
    </Glyph>
  );
}

export function AppointmentsIcon(props) {
  return (
    <Glyph {...props}>
      <rect x="3.25" y="5" width="17.5" height="16" rx="3.5" />
      <path d="M8 3v4M16 3v4M3.25 10.5h17.5" />
    </Glyph>
  );
}

export function DoctorsIcon(props) {
  return (
    <Glyph {...props}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 20c0-3.4 2.9-5.75 6.5-5.75S18.5 16.6 18.5 20" />
    </Glyph>
  );
}

export function SettingsIcon(props) {
  return (
    <Glyph {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
      <circle cx="15" cy="7" r="2.1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="2.1" fill="currentColor" stroke="none" />
      <circle cx="16" cy="17" r="2.1" fill="currentColor" stroke="none" />
    </Glyph>
  );
}

export function SignOutIcon(props) {
  return (
    <Glyph {...props}>
      <path d="M12 3.5v8" />
      <path d="M17.5 6.6a7.5 7.5 0 1 1-11 0" />
    </Glyph>
  );
}
