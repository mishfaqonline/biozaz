import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import JsonLd from "../../components/JsonLd";
import { blogPosts } from "../../content/blog";
import { buildMetadata, breadcrumbJsonLd } from "../../lib/site";

export const metadata = buildMetadata({
  title: "Medical Equipment and Healthcare Technology Blog",
  description:
    "Biozaz guides for ultrasound selection, healthcare IT, diagnostic imaging, medical equipment procurement, and preventive maintenance.",
  path: "/blog"
});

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
          Practical articles for hospitals, clinics, and imaging centers evaluating medical
          equipment, ultrasound systems, healthcare IT, diagnostic imaging, and maintenance planning.
        </p>
      </section>

      <section className="grid md:grid-cols-2 gap-6 mt-10">
        {blogPosts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="card border border-line bg-white p-6 transition hover:shadow-md">
            <p className="text-sm font-semibold text-brand-teal">{post.category}</p>
            <h2 className="text-2xl font-semibold text-ink mt-2">{post.title}</h2>
            <p className="text-muted mt-3">{post.description}</p>
            <p className="mt-4 text-xs text-slate-500">
              Published{" "}
              <time dateTime={post.date}>
                {new Date(`${post.date}T00:00:00Z`).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC"
                })}
              </time>
            </p>
            <span className="inline-flex mt-4 text-brand-teal font-semibold">Read article</span>
          </Link>
        ))}
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
