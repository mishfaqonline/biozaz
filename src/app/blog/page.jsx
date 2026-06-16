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
    <main className="max-w-6xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <section className="card p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Biozaz Blog</p>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3">
          Medical Equipment and Healthcare Technology Guides
        </h1>
        <p className="text-slate-700 mt-5 max-w-3xl leading-relaxed">
          Practical articles for hospitals, clinics, imaging centers, and aesthetic practices
          evaluating medical equipment, ultrasound systems, healthcare IT, diagnostic imaging, and
          maintenance planning.
        </p>
      </section>

      <section className="grid md:grid-cols-2 gap-6 mt-10">
        {blogPosts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="card p-6 hover:shadow-md transition">
            <p className="text-sm font-semibold text-sky-700">{post.category}</p>
            <h2 className="text-2xl font-bold text-slate-900 mt-2">{post.title}</h2>
            <p className="text-slate-600 mt-3">{post.description}</p>
            <span className="inline-flex mt-5 text-sky-700 font-semibold">Read article</span>
          </Link>
        ))}
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
