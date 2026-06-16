import ClientLoginForm from "../../components/ClientLoginForm";

export const metadata = {
  title: "Login | Biozaz",
  description: "Secure Biozaz client login.",
  robots: { index: false, follow: false }
};

export default function LoginPage() {
  return (
    <section className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-teal-50 pt-24 px-4">
      <ClientLoginForm />
    </section>
  );
}
