import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import ProductsSection from "../../../components/ProductsSection";
import { allProducts } from "../../../assets/products";
import { blogPosts, getBlogPost } from "../../../content/blog";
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

  const relatedProducts = allProducts.filter(
    (product) => product.category === post.relatedProductsCategory
  );
  const relatedPosts = blogPosts.filter((item) => item.slug !== post.slug).slice(0, 3);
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
    // No verified revision date exists for these posts, so dateModified is intentionally omitted.
    author: { "@type": "Organization", name: organization.legalName, url: buildAbsoluteUrl("/") },
    publisher: {
      "@type": "Organization",
      name: organization.legalName,
      url: buildAbsoluteUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: buildAbsoluteUrl("/icon-512.png"),
        width: 512,
        height: 512
      }
    },
    url: articleUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl }
  };

  return (
    <main id="main-content" className="max-w-6xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <article className="card border border-line bg-white p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-teal">
          {post.category}
        </p>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink mt-3">{post.title}</h1>
        <p className="text-muted mt-4">{post.description}</p>
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
          <span>By {brand.displayName} Editorial Team</span>
          <span>
            Published{" "}
            <time dateTime={post.date}>
              {new Date(`${post.date}T00:00:00Z`).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                timeZone: "UTC"
              })}
            </time>
          </span>
          {/* No verified last-updated date recorded for this article. */}
        </div>
        <div className="mt-8 space-y-8">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-2xl font-semibold text-ink">{section.heading}</h2>
              <p className="text-slate-700 mt-3 leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={post.relatedCategory} className="btn-secondary px-5 py-3">
            View related category
          </Link>
          <Link href="/contact" className="btn-primary px-5 py-3">
            Discuss requirements
          </Link>
        </div>
      </article>

      <section className="card p-8 md:p-10 mt-10">
        <h2 className="text-3xl font-semibold text-ink">Article FAQs</h2>
        <div className="mt-6 space-y-5">
          {post.faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-lg font-semibold text-ink">{faq.question}</h3>
              <p className="text-slate-700 mt-2">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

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
