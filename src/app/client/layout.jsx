import { buildMetadata } from "../../lib/site";

export const metadata = buildMetadata({
  title: "Client Portal",
  description: "Secure Biozaz client portal.",
  path: "/client",
  index: false
});

export default function ClientLayout({ children }) {
  return children;
}
