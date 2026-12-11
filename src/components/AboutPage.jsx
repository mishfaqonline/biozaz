import React from "react";
import Link from "next/link";
import { Monitor, Waves } from "lucide-react";
import Button from "./ui/Button";
import Card from "./ui/Card";

const focusAreas = [
  {
    title: "Ultrasound and Imaging",
    body: "Portable and department ultrasound systems, diagnostic imaging devices and the accessories needed for daily clinical workflows.",
    href: "/ultrasound",
    icon: <Waves className="w-10 h-10 text-sky-600 mx-auto mb-4" />
  },
  {
    title: "Healthcare IT",
    body: "PACS, DICOM viewers and imaging workflow tools, with planning for storage, integration and authorized access.",
    href: "/healthcare-it",
    icon: <Monitor className="w-10 h-10 text-sky-600 mx-auto mb-4" />
  }
];

const AboutPage = () => (
  <main id="main-content" className="max-w-6xl mx-auto pt-24 pb-20 px-4">
    <div className="text-center mb-12">
      <p className="eyebrow">About Biozaz</p>
      <h1 className="section-heading mt-3">Medical Equipment and Healthcare Technology</h1>
      <p className="section-subtitle max-w-2xl mx-auto">
        We supply imaging equipment and healthcare IT tools, and help teams match them to clinical
        and operational requirements.
      </p>
    </div>

    <Card className="p-8 md:p-12 mb-12">
      <h2 className="text-2xl md:text-3xl font-bold mb-4 text-slate-900">What We Do</h2>
      <p className="lead">
        Biozaz works with hospitals, clinics and diagnostic centres on product selection,
        configuration and service coordination. Our focus is on equipment and software that fit the
        way clinical teams already work.
      </p>
    </Card>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
      {focusAreas.map((area) => (
        <Link
          key={area.href}
          href={area.href}
          className="card p-8 text-center transition transform hover:-translate-y-1 hover:shadow-md"
        >
          {area.icon}
          <h2 className="text-2xl font-bold mb-3 text-slate-900">{area.title}</h2>
          <p className="text-slate-600 leading-relaxed">{area.body}</p>
        </Link>
      ))}
    </div>

    <Card className="p-8 md:p-12 mb-12">
      <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">Our History</h2>
      <p className="text-slate-600 leading-relaxed">
        BIOZAZ (Pvt) Ltd is a Pakistan-based company headquartered in Karachi, working with medical
        devices and IT solutions for healthcare providers. Our catalogue includes portable
        ultrasound systems, diagnostic imaging devices and related technologies. Our IT services
        cover PACS, web applications and hospital management systems.
      </p>
      <div className="mt-6 flex flex-wrap gap-4 text-sm">
        <Link href="/products" className="link-inline">Browse products</Link>
        <Link href="/solutions" className="link-inline">Solution guides</Link>
      </div>
    </Card>

    <Card className="p-8 md:p-10 text-center">
      <h2 className="text-2xl font-bold text-slate-900">Work with us</h2>
      <p className="text-slate-600 mt-3 max-w-2xl mx-auto">
        Tell us your clinical scope, infrastructure and integration needs. We can help evaluate
        options and prepare a quotation.
      </p>
      <div className="flex flex-wrap justify-center gap-3 mt-6">
        <Button as={Link} href="/quote" variant="primary">Request a quote</Button>
        <Button as={Link} href="/contact" variant="secondary">Contact the team</Button>
      </div>
    </Card>
  </main>
);

export default AboutPage;
