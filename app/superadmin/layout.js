export const metadata = {
  title: 'Platform — Cliniclé',
  // Internal-only. Nothing under /superadmin should ever surface in search,
  // including the login form that reveals the area exists.
  robots: { index: false, follow: false },
};

/**
 * No auth here on purpose — /superadmin/login lives inside this segment and
 * has to stay reachable. The guard sits in the (dash) group's layout, which
 * wraps every page except login.
 *
 * dir="ltr" pins the superadmin UI to left-to-right regardless of the locale
 * cookie. This surface is English-only, and an English table rendered inside
 * the Arabic RTL shell would read backwards. The utilities underneath stay
 * logical (ps-/pe-/text-start), so this attribute is the single place the
 * direction is decided.
 */
export default function SuperAdminLayout({ children }) {
  return (
    <div dir="ltr" className="min-h-dvh">
      {children}
    </div>
  );
}
