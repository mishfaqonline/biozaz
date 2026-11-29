"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ClipboardCheck,
  Monitor,
  Server,
  Settings2,
  Waves,
  Wrench
} from "lucide-react";
import Slider from "./Slider";
import ProductsSection from "./ProductsSection";
import { allimages } from "../assets/img";
import SectionHeader from "./ui/SectionHeader";
import Button from "./ui/Button";
import Card from "./ui/Card";

const services = [
  {
    title: "Ultrasound Systems",
    desc: "Portable and department systems for general imaging, cardiology, obstetrics and point-of-care workflows.",
    href: "/ultrasound",
    icon: <Waves className="w-10 h-10 text-sky-600 mx-auto mb-4" />
  },
  {
    title: "Healthcare IT",
    desc: "PACS, DICOM viewers and imaging workflow tools for hospitals and diagnostic centres.",
    href: "/healthcare-it",
    icon: <Server className="w-10 h-10 text-sky-600 mx-auto mb-4" />
  },
  {
    title: "PACS & DICOM",
    desc: "Archive, viewing and integration planning for diagnostic imaging environments.",
    href: "/solutions/pacs",
    icon: <Monitor className="w-10 h-10 text-sky-600 mx-auto mb-4" />
  },
  {
    title: "Diagnostic Equipment",
    desc: "Imaging and visualization technology matched to clinical scope and facility needs.",
    href: "/diagnostic-equipment",
    icon: <Activity className="w-10 h-10 text-sky-600 mx-auto mb-4" />
  }
];

const approach = [
  {
    title: "Assess",
    body: "Confirm clinical scope, patient volume, connectivity and facility constraints before comparing options.",
    icon: <ClipboardCheck className="w-8 h-8 text-teal-600 mx-auto mb-3" />
  },
  {
    title: "Configure",
    body: "Match system capability, accessories and IT integration to the workflow your team actually uses.",
    icon: <Settings2 className="w-8 h-8 text-teal-600 mx-auto mb-3" />
  },
  {
    title: "Support",
    body: "Agree training, warranty terms and service contacts as part of procurement, not after delivery.",
    icon: <Wrench className="w-8 h-8 text-teal-600 mx-auto mb-3" />
  }
];

const HomePage = () => (
  <section className="pt-24 px-4 max-w-6xl mx-auto">
    <div className="flex flex-col md:flex-row items-center gap-12 mb-20">
      <div className="md:w-1/2 space-y-6 order-2 md:order-1 max-w-xl">
        <p className="eyebrow">Medical Equipment & Healthcare IT</p>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight text-center md:text-left">
          Imaging Equipment and Healthcare Technology
        </h1>
        <p className="lead text-center md:text-left">
          Ultrasound systems, PACS and DICOM workflows, and healthcare IT for clinical teams.
        </p>
        <p className="text-slate-600 text-base leading-relaxed text-center md:text-left">
          Biozaz supplies ultrasound and diagnostic imaging equipment alongside healthcare IT tools
          for PACS and DICOM viewing. We help hospitals, clinics and imaging centres compare systems
          against clinical scope, integration needs and service expectations.
        </p>
        <div className="flex flex-wrap gap-3 justify-center md:justify-start">
          <Button as={Link} href="/products" variant="primary" className="px-5 py-3">
            Browse products
          </Button>
          <Button as={Link} href="/quote" variant="secondary" className="px-5 py-3">
            Request a quote
          </Button>
        </div>
      </div>

      <div className="md:w-1/2 w-full order-1 md:order-2 p-4 rounded-2xl shadow-lg bg-white/90 border border-slate-200">
        <Slider images={allimages} />
      </div>
    </div>

    <div id="services" className="py-20">
      <SectionHeader
        title="What We Supply"
        subtitle="Equipment and software for imaging, archiving and clinical review workflows."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        {services.map((service) => (
          <Link
            key={service.href}
            href={service.href}
            className="card p-6 text-center transition transform hover:-translate-y-1 hover:shadow-md"
          >
            {service.icon}
            <h2 className="text-lg font-bold mb-2 text-slate-900">{service.title}</h2>
            <p className="text-slate-600 text-sm">{service.desc}</p>
          </Link>
        ))}
      </div>
    </div>

    <ProductsSection />

    <div id="approach" className="py-20">
      <SectionHeader
        title="How We Work"
        subtitle="A practical evaluation process before, during and after deployment."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {approach.map((step) => (
          <Card key={step.title} className="p-6 text-center">
            {step.icon}
            <h2 className="text-xl font-bold text-slate-900">{step.title}</h2>
            <p className="text-slate-600 mt-2 text-sm leading-relaxed">{step.body}</p>
          </Card>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
        <Link href="/solutions" className="link-inline">
          Read the solution guides
        </Link>
        <Link href="/contact" className="link-inline">
          Discuss a specific requirement
        </Link>
      </div>
    </div>

    <div id="about" className="py-16 border-t border-slate-200">
      <SectionHeader
        title="About Biozaz"
        subtitle="Medical devices and IT solutions for healthcare providers."
      />
      <Card className="p-8 md:p-12 mt-8">
        <p className="text-slate-700 leading-relaxed max-w-3xl">
          BIOZAZ (Pvt) Ltd is a Pakistan-based company headquartered in Karachi. Our catalogue
          includes portable ultrasound systems, diagnostic imaging devices and related technology.
          Our IT work covers PACS, web applications and hospital management systems.
        </p>
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <Link href="/about" className="link-inline">About the company</Link>
          <Link href="/solutions" className="link-inline">Solution guides</Link>
        </div>
      </Card>
    </div>

    <Card className="p-8 md:p-10 my-16 text-center">
      <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
        Need help choosing an imaging system or IT workflow?
      </h2>
      <p className="text-slate-600 mt-3 max-w-2xl mx-auto">
        Share your clinical scope, existing systems and infrastructure details. We can help map
        requirements and discuss suitable options.
      </p>
      <div className="flex flex-wrap justify-center gap-3 mt-6">
        <Button as={Link} href="/quote" variant="primary">Request a quote</Button>
        <Button as={Link} href="/contact" variant="secondary">Contact the team</Button>
      </div>
    </Card>
  </section>
);

export default HomePage;
