import React from "react";
import Image from "next/image";
import logo from "../assets/images/logotm3.png";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-800 text-slate-200 py-12 px-4 border-t border-slate-800">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <Image src={logo} alt="Biozaz Logo" width={56} height={56} className="rounded-full" />
            <div>
              <h2 className="text-xl font-bold">
                <span className="text-teal-300">Biozaz</span>
                <span className="text-xs align-top ml-1 text-slate-400">™</span>
              </h2>
              <p className="text-slate-400 text-sm">
                Medical imaging and healthcare technology.
              </p>
            </div>
          </div>
          <p className="text-slate-400 text-sm">
            Your trusted partner in medical equipment and healthcare solutions.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300 mb-3">
            Contact
          </h3>
          <p className="text-slate-400 text-sm">G2 13A-A, SMCHS, Karachi 75400</p>
          <p className="text-slate-400 text-sm mt-1">+92 336 4446339</p>
          <p className="text-slate-400 text-sm mt-1">info@biozaz.com</p>
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-300 mb-2">
              Quick Links
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <a href="/" className="text-slate-400 hover:text-sky-200">Home</a>
              <a href="/products" className="text-slate-400 hover:text-sky-200">Products</a>
              <a href="/contact" className="text-slate-400 hover:text-sky-200">Contact</a>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300 mb-3">
            Connect
          </h3>
          <a
            href="https://www.instagram.com/biozazofficial/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center text-sky-300 hover:text-sky-200 text-sm font-semibold"
          >
            Instagram: @biozazofficial
          </a>
          <p className="text-slate-500 text-sm mt-4">© 2026 Biozaz.com All rights reserved.</p>
          <p className="text-sky-300 text-sm font-semibold mt-2">
            Developed by <span className="text-slate-100">MI-Online</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
