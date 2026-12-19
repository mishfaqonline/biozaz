import React from "react";
import Image from "next/image";
import Link from "next/link";
import logo from "../assets/images/biozaz-logo.png";
import { brand, organization } from "../lib/site";

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-[#1f3b57] bg-[#102A43] text-slate-200">
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-white px-3 py-2"><Image src={logo} alt={`${brand.displayName} logo`} width={150} height={46} className="h-9 w-auto" /></div>
            <div>
              <p className="text-lg font-semibold text-white">{brand.displayName}</p>
              <p className="text-sm text-slate-300">Medical equipment and healthcare IT</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-300">
            {brand.displayName} supplies ultrasound systems, diagnostic equipment, and healthcare IT solutions for hospitals,
            clinics, and diagnostic centres.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">Company</h2>
          <ul className="mt-4 grid gap-2 text-sm">
            <li><Link href="/about" className="text-slate-300 hover:text-white">About</Link></li>
            <li><Link href="/products" className="text-slate-300 hover:text-white">Products</Link></li>
            <li><Link href="/solutions" className="text-slate-300 hover:text-white">Solutions</Link></li>
            <li><Link href="/blog" className="text-slate-300 hover:text-white">Blog</Link></li>
            <li><Link href="/resources/glossary" className="text-slate-300 hover:text-white">Glossary</Link></li>
            <li><Link href="/sitemap" className="text-slate-300 hover:text-white">Sitemap</Link></li>
            <li><Link href="/contact" className="text-slate-300 hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">Solutions</h2>
          <ul className="mt-4 grid gap-2 text-sm">
            <li><Link href="/ultrasound" className="text-slate-300 hover:text-white">Ultrasound systems</Link></li>
            <li><Link href="/healthcare-it" className="text-slate-300 hover:text-white">Healthcare IT</Link></li>
            <li><Link href="/solutions/pacs" className="text-slate-300 hover:text-white">PACS &amp; DICOM</Link></li>
            <li><Link href="/diagnostic-equipment" className="text-slate-300 hover:text-white">Diagnostic equipment</Link></li>
            <li><Link href="/quote" className="text-slate-300 hover:text-white">Request a quote</Link></li>
            <li><Link href="/demo" className="text-slate-300 hover:text-white">Book a demo</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">Contact</h2>
          <address className="mt-4 space-y-2 text-sm not-italic leading-6 text-slate-300">
            <p>{organization.address.streetAddress}, {organization.address.addressLocality} {organization.address.postalCode}, Pakistan</p>
            <p><a href={`tel:${organization.telephone.replace(/[^+\d]/g, "")}`} className="hover:text-white">Phone: {organization.telephone}</a></p>
            <p><a href={`https://wa.me/${organization.whatsapp}?text=${encodeURIComponent("Hello Biozaz")}`} className="hover:text-white" target="_blank" rel="noreferrer">WhatsApp: +{organization.whatsapp}</a></p>
            <p><a href={`mailto:${organization.email}`} className="hover:text-white">Email: {organization.email}</a></p>
          </address>
          <div className="mt-4 grid gap-2 text-sm">
            {organization.sameAs?.[0] ? (
              <a href={organization.sameAs[0]} target="_blank" rel="noreferrer" className="text-slate-300 hover:text-white">Instagram</a>
            ) : null}
            <Link href="/resources/editorial-policy" className="text-slate-300 hover:text-white">Editorial policy</Link>
            <Link href="/privacy" className="text-slate-300 hover:text-white">Privacy policy</Link>
            <Link href="/terms" className="text-slate-300 hover:text-white">Terms of use</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-[#1f3b57]">
        <div className="container-page flex flex-col gap-2 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} BIOZAZ (Pvt) Ltd. All rights reserved.</p>
          <p>Karachi, Pakistan</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
