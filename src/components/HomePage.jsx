"use client";

import React from "react";
import Slider from "./Slider";
import ProductsSection from "./ProductsSection";
import ContactPage from "./ContactPage";
import { allimages } from "../assets/img";
import { Users, Award, Sparkles, Monitor, Server, BrainCircuit, Waves } from "lucide-react";
import SectionHeader from "./ui/SectionHeader";
import Link from "next/link";

const HomePage = () => {
  const services = [
    {
      title: "Skincare",
      desc: "Advanced aesthetic and dermatology devices for skin rejuvenation, laser hair removal, and overall skin health.",
      href: "/skincare",
      icon: <Sparkles className="w-12 h-12 text-sky-600 mx-auto mb-4" />
    },
    {
      title: "Ultrasound",
      desc: "Sharper, faster, clearer — Portable Ultrasound that sets new standards.",
      href: "/ultrasound",
      icon: <Waves className="w-12 h-12 text-sky-600 mx-auto mb-4" />
    },
    {
      title: "PACS",
      desc: "Simplify diagnostics with next-generation PACS technology.",
      href: "/healthcare-it",
      icon: <Monitor className="w-12 h-12 text-sky-600 mx-auto mb-4" />
    },
    {
      title: "Healthcare IT Services",
      desc: "Empowering healthcare with innovative digital solutions.",
      href: "/healthcare-it",
      icon: <Server className="w-12 h-12 text-sky-600 mx-auto mb-4" />
    },
    {
      title: "Vitrea",
      desc: "Vitrea by Biozaz — visualizing the future of healthcare.",
      href: "/diagnostic-equipment",
      icon: <BrainCircuit className="w-12 h-12 text-sky-600 mx-auto mb-4" />
    }
  ];

  return (
    <section className="pt-24 px-4 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-center gap-12 mb-20">
        <div className="md:w-1/2 space-y-6 order-2 md:order-1 max-w-xl">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight text-center md:text-left">
            Advanced Medical Equipment & Healthcare Technology Solutions
          </h1>
          <h2 className="text-lg md:text-xl text-slate-700 font-semibold text-center md:text-left">
            Ultrasound, healthcare IT, skincare, and diagnostic technology for clinical teams.
          </h2>
          <p className="text-slate-600 text-base md:text-lg leading-relaxed">
            Biozaz supplies advanced medical equipment and healthcare technology for hospitals,
            diagnostic centers, clinics, and aesthetic practices. Our portfolio covers ultrasound
            systems, healthcare IT platforms, PACS and DICOM viewer workflows, skincare devices,
            and diagnostic visualization solutions. We help clinical teams select reliable systems,
            integrate imaging workflows, and keep equipment useful through practical service support.
          </p>
          <div className="flex flex-wrap gap-3 justify-center md:justify-start">
            <Link href="/products" className="btn-primary px-5 py-3">
              Browse Medical Equipment
            </Link>
            <Link href="/contact" className="btn-secondary px-5 py-3">
              Request a Quote
            </Link>
          </div>
        </div>

        <div className="md:w-1/2 w-full order-1 md:order-2 p-4 rounded-2xl shadow-lg bg-white/90 border border-slate-200">
          <Slider images={allimages} />
        </div>
      </div>

      <div id="services" className="py-20">
        <SectionHeader
          title="Our Services"
          subtitle="Focused solutions for imaging, skincare, and digital healthcare workflows."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {services.map((service, i) => (
            <Link
              key={i}
              href={service.href}
              className="card p-6 text-center transition transform hover:-translate-y-1 hover:shadow-md"
            >
              {service.icon}
              <h3 className="text-xl font-bold mb-2 text-slate-900">{service.title}</h3>
              <p className="text-slate-600 text-sm md:text-base">{service.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      <ProductsSection />

      <div id="about" className="py-20">
        <SectionHeader
          title="About Us"
          subtitle="A trusted partner for medical devices, imaging, and healthcare technology."
        />

        <div className="card text-slate-700 p-8 md:p-12 mb-12 text-center">
          <h3 className="text-3xl font-bold mb-4 text-slate-900">Our Mission</h3>
          <p className="text-lg leading-relaxed">
            To provide exceptional healthcare services with compassion, dignity, and respect. We are committed to improving the health and well-being of our community through innovative medical care and patient-centered service.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="card p-8 text-center">
            <Users className="w-12 h-12 text-sky-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-4 text-slate-900">Our Team</h3>
            <p className="text-slate-600 leading-relaxed">
              Our engineers and medical professionals are highly qualified and dedicated to providing the best care possible. Every team member plays a vital role in patient care.
            </p>
          </div>

          <div className="card p-8 text-center">
            <Award className="w-12 h-12 text-sky-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-4 text-slate-900">Our Vision</h3>
            <p className="text-slate-600 leading-relaxed">
              To deliver the highest standards of customer service, superior quality, and cutting-edge technological solutions that empower healthcare professionals worldwide.
            </p>
          </div>
        </div>

        <div className="card p-8 md:p-12">
          <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 text-center">
            Our History
          </h3>
          <p className="text-slate-600 leading-relaxed">
            BIOZAZ (Pvt) Ltd is a Pakistan-based company headquartered in Karachi, specializing in the import and export of advanced Medical Devices and IT Solutions for the healthcare industry. We offer a diverse range of medical equipment, including portable ultrasound systems, diagnostic imaging devices, skincare lasers, and other innovative portable technologies. Our IT services, PACS Solutions, Web Applications, and Hospital Management Systems are tailored to meet the evolving needs of modern healthcare facilities. Throughout our journey, we have remained committed to our founding principles of compassionate care, medical excellence, and community service.
          </p>
        </div>

      </div>

      <ContactPage />
    </section>
  );
};

export default HomePage;
