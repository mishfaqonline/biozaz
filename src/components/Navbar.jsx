"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import logo from "../assets/images/logotm3.png";
import { supabase } from "../lib/supabase/client";
import NotificationBell from "./NotificationBell";
import Button from "./ui/Button";

const NAV_ITEMS = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Ultrasound", href: "/ultrasound" },
  { name: "Healthcare IT", href: "/healthcare-it" },
  { name: "Solutions", href: "/solutions" },
  { name: "Blog", href: "/blog" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" }
];

const Navbar = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [session, setSession] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState("");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => sub?.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      if (!session?.access_token) {
        setProfilePhoto("");
        return;
      }
      const res = await fetch("/api/client-profile", {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: "no-store"
      });
      const json = await res.json();
      setProfilePhoto(json?.data?.photo_url || "");
    };
    loadProfile();
  }, [session]);

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const spacerHeight = scrolled ? "h-16" : "h-20";

  return (
    <>
      <nav
        aria-label="Main navigation"
        className={`fixed w-full z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/80 shadow-sm py-2 backdrop-blur-lg border-b border-slate-200"
            : "bg-white/60 py-4 backdrop-blur-lg"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Link href="/" aria-label="Biozaz Home">
                <Image
                  src={logo.src || logo}
                  alt="Biozaz Logo"
                  width={scrolled ? 128 : 160}
                  height={scrolled ? 80 : 100}
                  className="transition-all duration-300 rounded-full"
                  priority
                />
              </Link>
            </div>

            <div className="hidden lg:flex space-x-5 xl:space-x-7 items-center text-sm">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href.replace("/#", "/"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative font-semibold tracking-wide transition-all duration-300 pb-1 ${
                      isActive
                        ? "text-sky-700 after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-gradient-to-r after:from-teal-400 after:to-sky-500"
                        : "text-slate-700 hover:text-sky-700 hover:after:w-full hover:after:bg-gradient-to-r hover:after:from-teal-400 hover:after:to-sky-500 after:transition-all after:duration-300 after:w-0 after:h-[2px] after:bg-transparent after:left-0 after:bottom-0"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
              {session ? (
                <div className="flex items-center gap-3">
                  <NotificationBell accessToken={session?.access_token} />
                  <Link
                    href="/client/dashboard"
                    className="hidden xl:block text-slate-700 hover:text-sky-700 font-semibold transition-all duration-300"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/client/profile"
                    className="hidden xl:inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {profilePhoto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={profilePhoto}
                        alt="Profile"
                        className="h-6 w-6 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    )}
                    Account
                  </Link>
                  <Button variant="secondary" className="px-3" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className={`relative font-semibold tracking-wide transition-all duration-300 pb-1 ${
                    pathname.startsWith("/login") ||
                    pathname.startsWith("/client") ||
                    pathname.startsWith("/admin")
                      ? "text-sky-700 after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-gradient-to-r after:from-teal-400 after:to-sky-500"
                      : "text-slate-700 hover:text-sky-700 hover:after:w-full hover:after:bg-gradient-to-r hover:after:from-teal-400 hover:to-sky-500 after:transition-all after:duration-300 after:w-0 after:h-[2px] after:bg-transparent after:left-0 after:bottom-0"
                  }`}
                >
                  Login
                </Link>
              )}
            </div>

            <button
              type="button"
              className="lg:hidden text-slate-700 hover:text-sky-700 transition-all"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {menuOpen && (
            <div
              id="mobile-navigation"
              aria-label="Mobile navigation"
              className="lg:hidden pb-4 animate-fadeIn bg-white/85 backdrop-blur-lg rounded-xl shadow-sm mt-2 border border-slate-200"
            >
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href.replace("/#", "/"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`block w-full text-left py-2 px-3 rounded-md font-semibold transition-all duration-200 ${
                      isActive
                        ? "text-sky-700 bg-sky-50"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
              {session ? (
                <>
                  <div className="px-3 pt-2">
                    <NotificationBell accessToken={session?.access_token} />
                  </div>
                  <Link
                    href="/client/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left py-2 px-3 rounded-md font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-all duration-200"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/client/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left py-2 px-3 rounded-md font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-all duration-200"
                  >
                    <span className="inline-flex items-center gap-2">
                      {profilePhoto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={profilePhoto}
                          alt="Profile"
                          className="h-6 w-6 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      )}
                      Account
                    </span>
                  </Link>
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => {
                      handleSignOut();
                      setMenuOpen(false);
                    }}
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className={`block w-full text-left py-2 px-3 rounded-md font-semibold transition-all duration-200 ${
                    pathname.startsWith("/login") ||
                    pathname.startsWith("/client") ||
                    pathname.startsWith("/admin")
                      ? "text-sky-700 bg-sky-50"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  Login
                </Link>
              )}
            </div>
          )}
        </div>
      </nav>

      <div className={`transition-all duration-300 ${spacerHeight}`} />
    </>
  );
};

export default Navbar;
