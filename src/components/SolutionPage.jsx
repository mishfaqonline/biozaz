import Link from "next/link";
import Breadcrumbs from "./Breadcrumbs";
import JsonLd from "./JsonLd";
import Button from "./ui/Button";
import { solutionList } from "../content/solutions";
import { blogPosts } from "../content/blog";
import { glossaryTerms } from "../content/glossary";
import { breadcrumbJsonLd, faqJsonLd } from "../lib/site";

export default function SolutionPage({ solution }) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Solutions", path: "/solutions" },
    { name: solution.name, path: solution.path }
  ];
  const related = solutionList.filter((item) => item.slug !== solution.slug).slice(0, 3);
  const relatedGuides = blogPosts.filter((p) => (p.relatedSolutions || []).includes(solution.path) || (p.relatedCategory === "/healthcare-it" && solution.eyebrow?.includes("Healthcare"))).slice(0, 3);
  const relatedTerms = glossaryTerms.filter((t) => t.relatedSolution === solution.path).slice(0, 4);
  const extraFaqs = [
    { question: `Who is ${solution.name} for?`, answer: `${solution.name} is relevant for hospitals, clinics, and diagnostic centers that need a practical workflow for this area. The right fit depends on your clinical scope, users, and existing systems.` },
    { question: `How do I get a quote or demo for ${solution.name}?`, answer: `Share your requirements with Biozaz through the quote or demo form. Include your workflow, site constraints, and timeline so the team can recommend the right next steps.` },
    { question: `What support should I confirm before deployment?`, answer: `Confirm training, warranty terms, service contacts, backup responsibilities, and acceptance testing before go-live. Written scope reduces handoff issues.` }
  ];
  const faqs = [...solution.faqs, ...extraFaqs].slice(0, 6);

  return (
    <main id="main-content" className="max-w-6xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />

      <section className="card p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">{solution.eyebrow}</p>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3">{solution.h1}</h1>
        {solution.directAnswer ? <p className="mt-5 max-w-3xl text-base md:text-lg text-slate-700 leading-relaxed">{solution.directAnswer}</p> : null}
        <div className="mt-6 space-y-5 text-slate-700 leading-relaxed">
          {solution.intro.map((paragraph) => (<p key={paragraph}>{paragraph}</p>))}
        </div>
        <div className="flex flex-wrap gap-3 mt-8">
          <Button as={Link} href="/quote" variant="primary">Request a quote</Button>
          <Button as={Link} href="/demo" variant="secondary">Book a demo</Button>
          <Button as={Link} href="/contact" variant="secondary">Discuss your workflow</Button>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-6 mt-10">
        {solution.sections.map((section) => (
          <article key={section.title} className="card p-6">
            <h2 className="text-2xl font-bold text-slate-900">{section.title}</h2>
            <p className="text-slate-700 mt-3 leading-relaxed">{section.body}</p>
          </article>
        ))}
      </section>

      <section className="card p-8 md:p-10 mt-12">
        <h2 className="text-3xl font-bold text-slate-900">Frequently Asked Questions</h2>
        <div className="mt-6 space-y-5">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-lg font-bold text-slate-900">{faq.question}</h3>
              <p className="text-slate-700 mt-2">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-2xl font-bold text-slate-900">Related guides</h2>
          <ul className="mt-4 space-y-2">
            {relatedGuides.map((post) => (<li key={post.slug}><Link href={`/blog/${post.slug}`} className="text-sky-700 font-semibold underline">{post.title}</Link></li>))}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="text-2xl font-bold text-slate-900">Related glossary terms</h2>
          <ul className="mt-4 space-y-2">
            {relatedTerms.map((t) => (<li key={t.slug}><Link href={`/resources/glossary#${t.slug}`} className="text-sky-700 font-semibold underline">{t.term}</Link><span className="text-slate-600 text-sm"> — {t.whyItMatters}</span></li>))}
          </ul>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-3xl font-bold text-slate-900">Related Solutions</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {related.map((item) => (
            <Link key={item.slug} href={item.path} className="card p-6 hover:shadow-md transition">
              <p className="text-sm font-semibold text-sky-700">{item.eyebrow}</p>
              <h3 className="text-xl font-bold text-slate-900 mt-2">{item.name}</h3>
              <p className="text-slate-600 mt-3 text-sm">{item.description}</p>
            </Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <Link href="/healthcare-it" className="text-sky-700 font-semibold underline">Healthcare IT overview</Link>
          <Link href="/products?category=Healthcare%20IT" className="text-sky-700 font-semibold underline">Healthcare IT products</Link>
          <Link href="/ultrasound" className="text-sky-700 font-semibold underline">Ultrasound systems</Link>
          <Link href="/solutions" className="text-sky-700 font-semibold underline">All solution guides</Link>
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={faqJsonLd(faqs)} />
    </main>
  );
}
