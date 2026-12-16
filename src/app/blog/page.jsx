import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import JsonLd from "../../components/JsonLd";
import { blogPosts } from "../../content/blog";
import { buildMetadata, breadcrumbJsonLd } from "../../lib/site";

export const metadata = buildMetadata({
  title: "Medical Equipment and Healthcare Technology Blog",
  description:
    "Biozaz guides for ultrasound selection, healthcare IT, diagnostic imaging, procurement, and preventive maintenance in Pakistan.",
  path: "/blog"
});

const categories = ["All", "Ultrasound", "Healthcare IT", "Procurement", "Maintenance", "Diagnostic Imaging"];

export default function BlogPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" }
  ];

  return (
    <main id="main-content" className="container-page pt-28 pb-20">
      <Breadcrumbs items={breadcrumbs} />
      <section className="card border border-line bg-white p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-teal">Biozaz Blog</p>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink mt-3">
          Medical Equipment and Healthcare Technology Guides
        </h1>
        <p className="text-muted mt-5 max-w-3xl leading-relaxed">
          Practical, Pakistan-focused guides for hospitals, clinics, and diagnostic centers evaluating
          ultrasound systems, healthcare IT, procurement, and maintenance. Each guide is informational and should be confirmed against your clinical and site requirements.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c} className="rounded-full border border-line bg-canvas px-3 py-1.5 text-sm text-muted">{c}</span>
          ))}
        </div>
      </section>

      {categories.filter((c) => c !== "All").map((cat) => {
        const posts = blogPosts.filter((p) => p.category === cat);
        if (posts.length === 0) return null;
        return (
          <section key={cat} className="mt-10">
            <h2 className="text-2xl font-semibold text-ink">{cat}</h2>
            <div className="grid md:grid-cols-2 gap-6 mt-4">
              {posts.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="card border border-line bg-white p-6 transition hover:shadow-md">
                  <p className="text-sm font-semibold text-brand-teal">{post.category}</p>
                  <h3 className="text-2xl font-semibold text-ink mt-2">{post.title}</h3>
                  <p className="text-muted mt-3">{post.description}</p>
                  <p className="mt-4 text-xs text-slate-500">Published <time dateTime={post.date}>{new Date(`${post.date}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time></p>
                  <span className="inline-flex mt-4 text-brand-teal font-semibold">Read article</span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      <section className="mt-12 card p-6">
        <h2 className="text-xl font-semibold text-ink">More resources</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Link href="/resources/glossary" className="text-brand-teal font-semibold underline">Medical imaging glossary</Link>
          <Link href="/products" className="text-brand-teal font-semibold underline">Products</Link>
          <Link href="/solutions" className="text-brand-teal font-semibold underline">Solution guides</Link>
          <Link href="/quote" className="text-brand-teal font-semibold underline">Request a quote</Link>
          <Link href="/demo" className="text-brand-teal font-semibold underline">Book a demo</Link>
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
