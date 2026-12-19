import React from "react";
import ContactFormClient from "./ContactFormClient";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import HomeSupportAndRatings from "./HomeSupportAndRatings";
import { organization } from "../lib/site";

const ContactPage = () => {
  const telHref = `tel:${organization.telephone.replace(/[^+\d]/g, "")}`;
  const waHref = `https://wa.me/${organization.whatsapp}?text=${encodeURIComponent("Hello Biozaz")}`;
  const mailHref = `mailto:${organization.email}`;
  const fullAddress = `${organization.address.streetAddress}, ${organization.address.addressLocality} ${organization.address.postalCode}, Pakistan`;

  return (
    <main id="main-content" className="py-20 px-4 max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="section-heading">Contact Biozaz</h1>
        <p className="section-subtitle">
          Send your medical equipment requirements and track support in one place.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-8 mt-6 items-start">
        <div className="order-1 md:order-1 space-y-6">
          <div className="w-full">
            <div className="card overflow-hidden">
              <iframe
                title="Biozaz Location"
                src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d319.96816387382256!2d67.05260866937785!3d24.862943296450688!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3eb33f7034cbd2d9%3A0x3f591062b06cf2dd!2sBiozaz!5e0!3m2!1sen!2sus!4v1770557844371!5m2!1sen!2sus"
                className="w-full h-80 border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
          <HomeSupportAndRatings />
        </div>

        <div className="order-2 md:order-2 space-y-6">
          <div className="card text-slate-700 p-8">
            <h2 className="text-2xl font-bold mb-6 text-slate-900">Contact Details</h2>

            <div className="flex items-start mb-4">
              <MapPin className="w-6 h-6 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Address</h3>
                <p>{fullAddress}</p>
              </div>
            </div>

            <div className="flex items-start mb-4">
              <Phone className="w-6 h-6 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Phone</h3>
                <p><a href={telHref} className="text-sky-700 underline">{organization.telephone}</a></p>
              </div>
            </div>

            <div className="flex items-start mb-4">
              <MessageCircle className="w-6 h-6 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">WhatsApp</h3>
                <p><a href={waHref} className="text-sky-700 underline" target="_blank" rel="noreferrer">+{organization.whatsapp}</a></p>
              </div>
            </div>

            <div className="flex items-start mb-4">
              <Mail className="w-6 h-6 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Email</h3>
                <p><a href={mailHref} className="text-sky-700 underline">{organization.email}</a></p>
              </div>
            </div>

            <div className="flex items-start">
              <Clock className="w-6 h-6 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Working Hours</h3>
                <p>Head Office: {organization.hours}</p>
                <p>On-call support available by phone</p>
              </div>
            </div>
          </div>

          <ContactFormClient />

          <div className="card p-6">
            <h3 className="text-xl font-bold mb-3 text-slate-900">Need urgent support?</h3>
            <p className="text-slate-700 mb-4">
              Contact our team for service requests, spare parts and technical support.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={telHref} className="inline-block bg-gradient-to-r from-teal-600 to-sky-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-teal-700 hover:to-sky-700 transition">
                Call: {organization.telephone}
              </a>
              <a href={waHref} target="_blank" rel="noreferrer" className="inline-block border border-line bg-white text-slate-900 px-6 py-3 rounded-lg font-semibold hover:bg-brand-mist transition">
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ContactPage;
