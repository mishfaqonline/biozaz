import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Building2,
  ClipboardCheck,
  Monitor,
  Settings2,
  Stethoscope,
  Waves,
  Wrench
} from "lucide-react";
import Slider from "./Slider";
import ProductsSection from "./ProductsSection";
import HomeSupportAndRatings from "./HomeSupportAndRatings";
import { allimages } from "../assets/img";
import SectionHeader from "./ui/SectionHeader";
import Button from "./ui/Button";
import Card from "./ui/Card";
import { organization } from "../lib/site";

const services = [
  {
    title: "Ultrasound Systems",
    desc: "Portable and console ultrasound options for general imaging, cardiology, obstetrics, and point-of-care workflows.",
    href: "/ultrasound",
    icon: Waves,
    cta: "Explore ultrasound systems"
  },
  {
    title: "Healthcare IT",
    desc: "PACS, DICOM viewing, and imaging workflow software for hospitals, clinics, and diagnostic centres.",
    href: "/healthcare-it",
    icon: Monitor,
    cta: "Explore healthcare IT solutions"
  },
  {
    title: "PACS & DICOM",
    desc: "Planning guidance for archive, viewing, access, and imaging workflow integration.",
    href: "/solutions/pacs",
    icon: Settings2,
    cta: "Discover PACS solutions"
  },
  {
    title: "Diagnostic Equipment",
    desc: "Imaging and visualization technology selected around clinical scope, site readiness, and support needs.",
    href: "/diagnostic-equipment",
    icon: Activity,
    cta: "Browse diagnostic equipment"
  }
];

const approach = [
  {
    title: "Assess",
    body: "Review clinical scope, patient volume, site constraints, and existing systems before comparing options.",
    icon: ClipboardCheck
  },
  {
    title: "Configure",
    body: "Match equipment, software, connectivity, and accessories to the workflow your team plans to use.",
    icon: Settings2
  },
  {
    title: "Support",
    body: "Confirm training, warranty terms, and service contacts during procurement planning.",
    icon: Wrench
  }
];

const audiences = [
  { label: "Hospitals", icon: Building2 },
  { label: "Diagnostic centres", icon: Activity },
  { label: "Clinics", icon: Stethoscope }
];

const faqs = [
  {
    question: "What does Biozaz supply?",
    answer:
      "Biozaz supplies medical equipment and healthcare technology including ultrasound systems, PACS and DICOM viewer solutions, and diagnostic imaging software."
  },
  {
    question: "Who does Biozaz serve?",
    answer:
      "Biozaz serves hospitals, clinics, diagnostic centers, mobile imaging providers, and healthcare teams that need practical medical technology."
  },
  {
    question: "Can I request a quote for a specific product?",
    answer:
      "Yes. Use the request quote or demo form and include the product or workflow you are evaluating. The Biozaz team can follow up with relevant product details."
  },
  {
    question: "Does Biozaz provide healthcare IT solutions?",
    answer:
      "Biozaz offers healthcare IT options including PACS and DICOM viewer workflows designed to support imaging access, review, and clinical operations."
  }
]

const HomePage = () => (
  <main id="main-content" className="page-shell">
    <section className="border-b border-line bg-white">
      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:items-center lg:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Medical equipment & healthcare IT</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Medical Equipment &amp; Healthcare IT Solutions in Pakistan
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
            Biozaz is a Pakistan-based medical equipment and healthcare IT supplier. We help hospitals, clinics, and diagnostic centres evaluate and procure ultrasound systems, PACS and DICOM viewer workflows, and diagnostic imaging technology with practical configuration and support planning.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button as={Link} href="/quote" variant="primary">
              Request a quote
            </Button>
            <Button as={Link} href="/products" variant="secondary">
              Browse products
            </Button>
            <Button as={Link} href="/demo" variant="ghost" className="justify-start sm:justify-center">
              Book a demo <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {audiences.map(({ label, icon: Icon }) => (
              <div key={label} className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-2 text-sm text-muted">
                <Icon className="h-4 w-4 text-brand-teal" aria-hidden="true" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:pl-4">
          <Slider images={allimages} />
          <p className="mt-3 text-sm text-muted">
            Product images shown for reference. Configuration and availability should be confirmed with our team.
          </p>
        </div>
      </div>
    </section>

    <section id="services" className="container-page py-16 sm:py-20">
      <SectionHeader
        eyebrow="What we supply"
        title="Solutions for imaging and clinical workflows"
        subtitle="Explore equipment and healthcare IT categories relevant to diagnostic imaging environments."
        align="left"
      />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {services.map((service) => {
          const Icon = service.icon;
          return (
            <Link key={service.href} href={service.href} className="card group block p-6 transition-colors hover:border-brand-teal/40">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-brand-mist text-brand-teal">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-ink">{service.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{service.desc}</p>
              <span className="mt-4 inline-flex items-center text-sm font-semibold text-brand-teal">
                {service.cta} <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>

    <section className="border-y border-line bg-white">
      <ProductsSection />
    </section>

    <section id="approach" className="container-page py-16 sm:py-20">
      <SectionHeader
        eyebrow="How we work"
        title="A practical procurement process"
        subtitle="A clear evaluation path from requirements to deployment planning."
        align="left"
      />
      <div className="grid gap-5 md:grid-cols-3">
        {approach.map((step) => {
          const Icon = step.icon;
          return (
            <Card key={step.title} className="p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-brand-mist text-brand-teal">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl font-semibold text-ink">{step.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
            </Card>
          );
        })}
      </div>
    </section>

    <section className="border-y border-line bg-brand-mist/40">
      <div className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-start">
        <div>
          <SectionHeader
            eyebrow="About Biozaz"
            title="Healthcare technology with practical support"
            subtitle="BIOZAZ (Pvt) Ltd is a Pakistan-based company headquartered in Karachi, supplying medical equipment and healthcare IT solutions."
            align="left"
            className="mb-6"
          />
          <p className="text-base leading-7 text-muted">
            Our work spans ultrasound systems, diagnostic imaging equipment, PACS, DICOM viewing, and related
            healthcare IT planning. We focus on helping teams understand options, fit, and implementation considerations
            before purchase.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button as={Link} href="/about" variant="secondary">About the company</Button>
            <Button as={Link} href="/solutions" variant="ghost">View solution guides</Button>
          </div>
        </div>
        <Card className="p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-ink">Plan your next enquiry</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Share your clinical use case, site requirements, and any existing systems. We can help you identify suitable
            products and next steps.
          </p>
          <ul className="mt-5 space-y-3 text-sm text-muted">
            <li className="flex gap-3"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />Product selection and configuration discussion</li>
            <li className="flex gap-3"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />Healthcare IT workflow and integration planning</li>
            <li className="flex gap-3"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />Quotation and demo requests</li>
          </ul>
          <div className="mt-6 space-y-2 text-sm text-slate-700">
            <p><span className="font-semibold text-ink">Phone:</span> <a className="text-sky-700 underline" href={`tel:${organization.telephone.replace(/[^+\d]/g, "")}`}>{organization.telephone}</a></p>
            <p><span className="font-semibold text-ink">WhatsApp:</span> <a className="text-sky-700 underline" href={`https://wa.me/${organization.whatsapp}?text=${encodeURIComponent("Hello Biozaz")}`} target="_blank" rel="noreferrer">+{organization.whatsapp}</a></p>
            <p><span className="font-semibold text-ink">Email:</span> <a className="text-sky-700 underline" href={`mailto:${organization.email}`}>{organization.email}</a></p>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button as={Link} href="/quote" variant="primary">Request a quote</Button>
            <Button as={Link} href="/contact" variant="secondary">Contact Biozaz</Button>
          </div>
        </Card>
      </div>
    </section>

    <section className="container-page py-16 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeader
            eyebrow="Support"
            title="Track support and review feedback"
            subtitle="Existing clients can check ticket status, and visitors can review feedback submitted through the Biozaz portal."
            align="left"
            className="mb-6"
          />
          <HomeSupportAndRatings />
        </div>
        <div>
          <SectionHeader
            eyebrow="Common questions"
            title="Before you enquire"
            subtitle="A quick overview for hospitals, clinics, and diagnostic centres."
            align="left"
            className="mb-6"
          />
          <div className="space-y-4">
            {faqs.map((faq) => (
              <Card key={faq.question} as="details" className="group p-5">
                <summary className="cursor-pointer list-none pr-6">
                  <h3 className="inline text-base font-semibold text-ink">{faq.question}</h3>
                </summary>
                <p className="mt-3 text-sm leading-6 text-muted">{faq.answer}</p>
              </Card>
            ))}
          </div>
          <Card className="mt-6 p-6">
            <h2 className="text-lg font-semibold text-ink">Need a product or workflow recommendation?</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Tell us what you need to evaluate. We’ll respond through the contact details you provide.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button as={Link} href="/demo" variant="secondary">Book a demo</Button>
              <Button as={Link} href="/contact" variant="ghost">Contact the team</Button>
            </div>
          </Card>
        </div>
      </div>
    </section>

    <section className="border-t border-line bg-white">
      <div className="container-page py-16 sm:py-20">
        <SectionHeader
          eyebrow="Guides and resources"
          title="Popular guides for buyers and clinical teams"
          subtitle="Practical, Pakistan-focused resources on ultrasound, healthcare IT, procurement, and maintenance."
          align="left"
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {[
            { href: "/blog/how-to-choose-an-ultrasound-machine-for-clinic-hospital-pakistan", title: "Choose an ultrasound machine in Pakistan", desc: "Clinical fit, probes, service, and total cost checklist." },
            { href: "/blog/medical-equipment-warranty-amc-after-sales-service-pakistan", title: "Warranty, AMC and after-sales service", desc: "What to confirm before you buy medical equipment." },
            { href: "/blog/lis-ris-pacs-explained-for-labs-and-diagnostic-centers", title: "LIS, RIS and PACS explained", desc: "How lab and imaging systems work together." },
            { href: "/blog/how-to-request-a-quote-and-demo-for-medical-equipment", title: "How to request a quote and demo", desc: "Prepare the right details for a useful proposal." }
          ].map((item) => (
            <Link key={item.href} href={item.href} className="card group block p-6 transition-colors hover:border-brand-teal/40">
              <h2 className="text-lg font-semibold text-ink">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{item.desc}</p>
              <span className="mt-4 inline-flex items-center text-sm font-semibold text-brand-teal">Read guide <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <Link href="/blog" className="text-brand-teal font-semibold underline">All guides</Link>
          <Link href="/resources/glossary" className="text-brand-teal font-semibold underline">Glossary</Link>
          <Link href="/resources/editorial-policy" className="text-brand-teal font-semibold underline">Editorial policy</Link>
        </div>
      </div>
    </section>
  </main>
);

export default HomePage;

