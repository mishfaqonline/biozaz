import Link from "next/link";
import ProductsSection from "./ProductsSection";
import Breadcrumbs from "./Breadcrumbs";
import JsonLd from "./JsonLd";
import { allProducts } from "../assets/products";
import { blogPosts } from "../content/blog";
import { breadcrumbJsonLd, faqJsonLd } from "../lib/site";

export default function CategoryPage({ category }) {
  const products = allProducts.filter((product) => product.category === category.productCategory);
  const relatedPosts = blogPosts.filter(
    (post) => post.relatedCategory === category.path || post.relatedProductsCategory === category.productCategory
  );
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: category.name, path: category.path }
  ];

  return (
    <main id="main-content" className="max-w-6xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />

      <section className="card p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">
          Biozaz Category
        </p>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3">{category.h1}</h1>
        <div className="mt-6 space-y-5 text-slate-700 leading-relaxed">
          {category.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-6 mt-10">
        {category.sections.map((section) => (
          <article key={section.title} className="card p-6">
            <h2 className="text-2xl font-bold text-slate-900">{section.title}</h2>
            <p className="text-slate-700 mt-3 leading-relaxed">{section.body}</p>
          </article>
        ))}
      </section>

      <section className="mt-12">
        <ProductsSection products={products} />
      </section>

      <section className="card p-8 md:p-10 mt-12">
        <h2 className="text-3xl font-bold text-slate-900">Frequently Asked Questions</h2>
        <div className="mt-6 space-y-5">
          {category.faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-lg font-bold text-slate-900">{faq.question}</h3>
              <p className="text-slate-700 mt-2">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-3xl font-bold text-slate-900">Related Resources</h2>
        {category.relatedLinks?.length > 0 && (
          <div className="flex flex-wrap gap-4 mt-4 text-sm">
            {category.relatedLinks.map((link) => (
              <Link key={link.path} href={link.path} className="text-sky-700 font-semibold underline">
                {link.name}
              </Link>
            ))}
          </div>
        )}
        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {relatedPosts.slice(0, 3).map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="card p-6 hover:shadow-md transition">
              <p className="text-sm font-semibold text-sky-700">{post.category}</p>
              <h3 className="text-xl font-bold text-slate-900 mt-2">{post.title}</h3>
              <p className="text-slate-600 mt-3 text-sm">{post.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={faqJsonLd(category.faqs)} />
    </main>
  );
}
