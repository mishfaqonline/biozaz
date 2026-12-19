import Link from "next/link";
import { blogPosts } from "../../content/blog";
import { solutionList } from "../../content/solutions";
import { categoryList } from "../../content/categories";
import { glossaryTerms } from "../../content/glossary";
import { buildMetadata, buildAbsoluteUrl } from "../../lib/site";
import JsonLd from "../../components/JsonLd";

export const metadata = buildMetadata({
  title: "HTML Sitemap | Biozaz",
  description: "Browse all public Biozaz pages: products, solutions, guides, glossary, and company information.",
  path: "/sitemap"
});

const groups = [
  { title: "Main pages", links: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Biozaz" },
    { href: "/products", label: "Products" },
    { href: "/solutions", label: "Solutions" },
    { href: "/blog", label: "Blog guides" },
    { href: "/resources/glossary", label: "Glossary" },
    { href: "/contact", label: "Contact" },
    { href: "/quote", label: "Request a quote" },
    { href: "/demo", label: "Book a demo" },
    { href: "/resources/editorial-policy", label: "Editorial policy" },
    { href: "/privacy", label: "Privacy policy" },
    { href: "/terms", label: "Terms" },
  ]},
  { title: "Categories", links: categoryList.map((c) => ({ href: c.path, label: c.name })) },
  { title: "Solutions", links: solutionList.map((s) => ({ href: s.path, label: s.name })) },
  { title: "Guides", links: blogPosts.map((p) => ({ href: `/blog/${p.slug}`, label: p.title })) },
  { title: "Glossary terms", links: glossaryTerms.map((t) => ({ href: `/resources/glossary#${t.slug}`, label: t.term })) },
];

export default function HtmlSitemapPage() {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Biozaz HTML Sitemap",
    url: buildAbsoluteUrl("/sitemap"),
  };
  return (
    <main id="main-content" className="max-w-6xl mx-auto pt-24 pb-20 px-4">
      <section className="card p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Sitemap</p>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3">All Biozaz pages</h1>
        <p className="mt-5 max-w-3xl text-slate-700 leading-relaxed">Browse every public page on Biozaz, including medical equipment categories, healthcare IT solutions, buying guides, and glossary terms.</p>
      </section>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {groups.map((g) => (
          <section key={g.title} className="card p-6">
            <h2 className="text-2xl font-bold text-slate-900">{g.title}</h2>
            <ul className="mt-4 space-y-2">
              {g.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="text-sky-700 font-semibold underline">{l.label}</Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <JsonLd data={itemList} />
    </main>
  );
}
