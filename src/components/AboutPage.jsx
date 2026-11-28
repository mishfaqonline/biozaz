import React from "react";
import { Users, Award } from "lucide-react";

const AboutPage = () => (
  <section id="about" className="max-w-6xl mx-auto pt-24 pb-20 px-4">
    <div className="text-center mb-12">
      <h1 className="section-heading">About Biozaz</h1>
      <p className="section-subtitle">
        Learn about Biozaz, our mission, and the people behind our healthcare solutions.
      </p>
    </div>

    <div className="card p-8 md:p-12 mb-12 text-center transition-transform transform hover:-translate-y-1">
      <h2 className="text-3xl font-bold mb-4 text-slate-900">Our Mission</h2>
      <p className="text-slate-600 text-lg leading-relaxed">
        We supply medical equipment and healthcare IT solutions, and support healthcare teams with product selection, configuration and service coordination.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
      <div className="card p-8 text-center transition-transform transform hover:-translate-y-1">
        <Users className="w-12 h-12 text-sky-600 mx-auto mb-4" />
        <h3 className="text-2xl font-bold mb-4 text-slate-900">Our Team</h3>
        <p className="text-slate-600 leading-relaxed">
          Our team works with engineers and healthcare professionals to help clinics and hospitals select, configure and maintain equipment.
        </p>
      </div>

      <div className="card p-8 text-center transition-transform transform hover:-translate-y-1">
        <Award className="w-12 h-12 text-sky-600 mx-auto mb-4" />
        <h3 className="text-2xl font-bold mb-4 text-slate-900">Our Vision</h3>
        <p className="text-slate-600 leading-relaxed">
          We aim to make dependable medical technology and practical IT tools easier for healthcare providers to evaluate and use.
        </p>
      </div>
    </div>

    <div className="card p-8 md:p-12 mb-12 transition-transform transform hover:-translate-y-1">
      <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900 text-center">
        Our History
      </h2>
      <p className="text-slate-600 leading-relaxed">
        BIOZAZ (Pvt) Ltd is a Pakistan-based company headquartered in Karachi, working with medical devices and IT solutions for healthcare providers. Our catalogue includes portable ultrasound systems, diagnostic imaging devices, skincare equipment and related technologies. Our IT services cover PACS, web applications and hospital management systems.
      </p>
    </div>
  </section>
);

export default AboutPage;
