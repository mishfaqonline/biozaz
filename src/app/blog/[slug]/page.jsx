import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import ProductsSection from "../../../components/ProductsSection";
import { allProducts } from "../../../assets/products";
import { blogPosts, getBlogPost } from "../../../content/blog";
import { solutionList } from "../../../content/solutions";
import { glossaryTerms } from "../../../content/glossary";
import {
  buildMetadata,
  breadcrumbJsonLd,
  faqJsonLd,
  buildAbsoluteUrl,
  defaultOpenGraphImage,
  brand,
  organization
} from "../../../lib/site";

export const generateStaticParams = () => blogPosts.map((post) => ({ slug: post.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return buildMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    type: "article"
  });
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const relatedProducts = allProducts
    .filter((product) => product.category === post.relatedProductsCategory)
    .slice(0, 3);
  const relatedPosts = blogPosts.filter((item) => item.slug !== post.slug).slice(0, 3);
  const relatedSolutions = solutionList.filter((s) => (post.relatedSolutions || []).includes(s.path)).slice(0, 3);
  const relatedTerms = glossaryTerms.filter((t) => (post.relatedGlossary || []).includes(t.term)).slice(0, 4);
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` }
  ];
  const articleUrl = buildAbsoluteUrl(`/blog/${post.slug}`);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    image: [post.image ? buildAbsoluteUrl(post.image) : defaultOpenGraphImage],
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: { "@type": "Organization", name: post.author || `${organization.legalName} Editorial Team`, url: buildAbsoluteUrl("/") },
    publisher: {
      "@type": "Organization",
      name: organization.legalName,
      url: buildAbsoluteUrl("/"),
      logo: { "@type": "ImageObject", url: buildAbsoluteUrl("/icon-512.png"), width: 512, height: 512 }
    },
    url: articleUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl }
  };

  return (
    <main id="main-content" className="max-w-6xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <article className="card border border-line bg-white p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-teal">{post.category}</p>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink mt-3">{post.title}</h1>
        <p className="text-muted mt-4 text-lg leading-relaxed">{post.description}</p>
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
          <span>By {post.author || `${brand.displayName} Editorial Team`}</span>
          <span>Published <time dateTime={post.date}>{new Date(`${post.date}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time></span>
          {post.updated ? <span>Last updated <time dateTime={post.updated}>{new Date(`${post.updated}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time></span> : null}
        </div>

        {post.keyTakeaways?.length ? (
          <section className="mt-8 rounded-xl border border-brand-teal/20 bg-brand-mist/40 p-6">
            <h2 className="text-xl font-semibold text-ink">Key takeaways</h2>
            <ul className="mt-3 space-y-2 text-slate-700">
              {post.keyTakeaways.map((item) => (<li key={item} className="flex gap-2"><span aria-hidden="true" className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal" /> <span>{item}</span></li>))}
            </ul>
          </section>
        ) : null}

        <div className="mt-8 space-y-8">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-2xl font-semibold text-ink">{section.heading}</h2>
              <p className="text-slate-700 mt-3 leading-relaxed">{section.body}</p>
              {section.bullets?.length ? (
                <ul className="mt-3 list-disc pl-6 space-y-1 text-slate-700">
                  {section.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              ) : null}
              {section.table ? (
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full border-collapse text-sm">
                    <thead><tr className="border-b border-line">{section.table.headers.map((h) => <th key={h} className="py-2 pr-4 text-left font-semibold text-ink">{h}</th>)}</tr></thead>
                    <tbody>{section.table.rows.map((row, i) => (<tr key={i} className="border-b border-line/60 align-top">{row.map((cell, j) => <td key={j} className="py-2 pr-4 text-slate-700">{cell}</td>)}</tr>))}</tbody>
                  </table>
                </div>
              ) : null}
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/quote" className="btn-primary px-5 py-3">Request a quote</Link>
          <Link href="/demo" className="btn-secondary px-5 py-3">Book a demo</Link>
          <Link href={post.relatedCategory} className="btn-secondary px-5 py-3">View related category</Link>
        </div>
      </article>

      <section className="card p-8 md:p-10 mt-10">
        <h2 className="text-3xl font-semibold text-ink">Frequently asked questions</h2>
        <div className="mt-6 space-y-5">
          {post.faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-lg font-semibold text-ink">{faq.question}</h3>
              <p className="text-slate-700 mt-2">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {(relatedSolutions.length > 0 || relatedTerms.length > 0) ? (
        <section className="mt-10 grid gap-6 md:grid-cols-2">
          {relatedSolutions.length > 0 ? (
            <div className="card p-6">
              <h2 className="text-2xl font-semibold text-ink">Related solutions</h2>
              <ul className="mt-4 space-y-2">{relatedSolutions.map((s) => <li key={s.slug}><Link href={s.path} className="text-brand-teal font-semibold hover:underline">{s.name}</Link><span className="text-slate-600 text-sm"> — {s.description}</span></li>)}</ul>
            </div>
          ) : null}
          {relatedTerms.length > 0 ? (
            <div className="card p-6">
              <h2 className="text-2xl font-semibold text-ink">Related glossary terms</h2>
              <ul className="mt-4 space-y-2">{relatedTerms.map((t) => <li key={t.term}><Link href={`/resources/glossary#${t.slug}`} className="text-brand-teal font-semibold hover:underline">{t.term}</Link><span className="text-slate-600 text-sm"> — {t.definition.slice(0, 90)}...</span></li>)}</ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <ProductsSection products={relatedProducts} />

      <section className="mt-12">
        <h2 className="text-3xl font-semibold text-ink">Related Articles</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {relatedPosts.map((related) => (
            <Link key={related.slug} href={`/blog/${related.slug}`} className="card p-6 hover:shadow-md transition">
              <p className="text-sm font-semibold text-brand-teal">{related.category}</p>
              <h3 className="text-xl font-semibold text-ink mt-2">{related.title}</h3>
              <p className="text-muted mt-3 text-sm">{related.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={faqJsonLd(post.faqs)} />
    </main>
  );
}
