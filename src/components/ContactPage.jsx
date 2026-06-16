import React, { Suspense } from "react";
import ContactNotice from "./ContactNotice";
import ContactFormClient from "./ContactFormClient";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import HomeSupportAndRatings from "./HomeSupportAndRatings";

const ContactPage = () => {
  return (
    <section id="contact" className="py-20 px-4 max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="section-heading">Contact Biozaz</h1>
        <p className="section-subtitle">
          Send your medical equipment requirements and track support in one place.
        </p>
      </div>
      <Suspense fallback={null}>
        <ContactNotice />
      </Suspense>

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
            <h3 className="text-2xl font-bold mb-6 text-slate-900">Contact Details</h3>

            <div className="flex items-start mb-4">
              <MapPin className="w-6 h-6 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Address</h3>
                <p>G2 13A-A, SMCHS Karachi, Pakistan 75400</p>
              </div>
            </div>

            <div className="flex items-start mb-4">
              <Phone className="w-6 h-6 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Phone</h3>
                <p>+92 336 4446339</p>
              </div>
            </div>

            <div className="flex items-start mb-4">
              <Mail className="w-6 h-6 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Email</h3>
                <p>info@biozaz.com</p>
              </div>
            </div>

            <div className="flex items-start">
              <Clock className="w-6 h-6 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Working Hours</h3>
                <p>24/7 Services</p>
                <p>Head Office Mon-Sat, 9AM-5PM</p>
              </div>
            </div>
          </div>

          <ContactFormClient />

          <div className="card p-6">
            <h3 className="text-xl font-bold mb-3 text-slate-900">Emergency?</h3>
            <p className="text-slate-700 mb-4">
              Our support team is on standby 24/7 to deliver reliable assistance whenever you need it.
            </p>
            <a
              href="tel:+923364446339"
              className="inline-block bg-gradient-to-r from-teal-600 to-sky-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-teal-700 hover:to-sky-700 transition"
            >
              For On-Call Service: +92 336 4446339
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
