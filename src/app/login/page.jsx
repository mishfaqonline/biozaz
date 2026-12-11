import ClientLoginForm from "../../components/ClientLoginForm";
import { buildMetadata } from "../../lib/site";

export const metadata = buildMetadata({
  title: "Login",
  description: "Secure Biozaz client login.",
  path: "/login",
  index: false
});

export default function LoginPage() {
  return (
    <main id="main-content" className="min-h-screen bg-surface pt-28 px-4 pb-16">
      <ClientLoginForm />
    </main>
  );
}
