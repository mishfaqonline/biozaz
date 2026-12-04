import { buildMetadata } from "../../lib/site";

export const metadata = buildMetadata({
  title: "Admin",
  description: "Secure Biozaz administration area.",
  path: "/admin",
  index: false
});

export default function AdminLayout({ children }) {
  return children;
}
