import { redirect } from 'next/navigation';

// /superadmin is a bookmark, not a page. The dashboard's own layout decides
// whether to show it or bounce to login.
export default function SuperAdminIndex() {
  redirect('/superadmin/dashboard');
}
