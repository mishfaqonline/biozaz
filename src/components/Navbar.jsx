"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Phone } from "lucide-react";
import logo from "../assets/images/biozaz-logo.png";
import { signOut, useAuthUser } from "../lib/useAuth";
import NotificationBell from "./NotificationBell";
import Button from "./ui/Button";
import { organization } from "../lib/site";

const NAV_ITEMS = [
  { name: "Products", href: "/products" },
  { name: "Ultrasound", href: "/ultrasound" },
  { name: "Healthcare IT", href: "/healthcare-it" },
  { name: "Solutions", href: "/solutions" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" }
];

const Navbar = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const firstMobileLinkRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuthUser();
  const [profilePhoto, setProfilePhoto] = useState("");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    firstMobileLinkRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    let cancelled = false;
    const loadProfile = async () => {
      if (!user) {
        setProfilePhoto("");
        return;
      }
      try {
        const res = await fetch("/api/client-profile", { cache: "no-store" });
        const json = await res.json();
        if (!cancelled) setProfilePhoto(json?.data?.photo_url || "");
      } catch {
        if (!cancelled) setProfilePhoto("");
      }
    };
    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    window.location.href = "/";
  };

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const accountActive = pathname.startsWith("/login") || pathname.startsWith("/client") || pathname.startsWith("/admin");
  const navLinkClass = (active) =>
    `inline-flex items-center border-b-2 px-1 py-2 text-sm font-semibold transition-colors ${
      active ? "border-brand-teal text-ink" : "border-transparent text-muted hover:text-ink"
    }`;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-brand-teal"
      >
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-150 ${
          scrolled ? "border-line bg-white/95 shadow-sm backdrop-blur" : "border-line/70 bg-white/95 backdrop-blur"
        }`}
      >
        <div className="hidden border-b border-line/70 bg-canvas/80 sm:block">
          <div className="container-page flex h-10 items-center justify-between gap-4 text-xs text-muted">
            <div className="flex items-center gap-4">
              <a href={`tel:${organization.telephone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-ink">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{organization.telephone}</span>
              </a>
              <a href={`https://wa.me/${organization.whatsapp}?text=${encodeURIComponent("Hello Biozaz")}`} className="inline-flex items-center gap-1.5 hover:text-ink" target="_blank" rel="noreferrer">
                <span aria-hidden="true">WhatsApp</span>
                <span>+{organization.whatsapp}</span>
              </a>
            </div>
            <a href={`mailto:${organization.email}`} className="hover:text-ink">{organization.email}</a>
          </div>
        </div>
        <div className="container-page">
          <div className="flex h-20 items-center justify-between gap-4">
            <Link href="/" aria-label="Biozaz home" className="flex items-center gap-3" onClick={closeMenu}>
              <Image src={logo} alt="Biozaz logo" width={132} height={44} className="h-10 w-auto" priority />
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
              {NAV_ITEMS.map((item, index) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={navLinkClass(active)}
                    onClick={closeMenu}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden items-center gap-3 lg:flex">
              <Button as={Link} href="/quote" variant="primary" className="px-4 py-2.5" onClick={closeMenu}>
                Request quote
              </Button>
              {user ? (
                <>
                  <NotificationBell enabled={Boolean(user)} />
                  <Link href="/client/profile" className={navLinkClass(pathname.startsWith("/client"))} aria-label="Account">
                    <span className="inline-flex items-center gap-2">
                      {profilePhoto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={profilePhoto} alt="" className="h-7 w-7 rounded-full border border-line object-cover" />
                      ) : (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-mist text-xs font-semibold text-brand-teal">
                          B
                        </span>
                      )}
                      Account
                    </span>
                  </Link>
                  <Button variant="secondary" className="px-4 py-2.5" onClick={handleSignOut}>
                    Sign out
                  </Button>
                </>
              ) : (
                <Link href="/login" aria-current={accountActive ? "page" : undefined} className={navLinkClass(accountActive)}>
                  Client portal
                </Link>
              )}
            </div>

            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md border border-line p-2.5 text-ink hover:bg-brand-mist lg:hidden"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div id="mobile-navigation" className="border-t border-line bg-white lg:hidden">
            <nav aria-label="Mobile" className="container-page flex flex-col gap-1 py-4">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={closeMenu}
                    className={`rounded-md px-3 py-3 text-sm font-semibold ${
                      active ? "bg-brand-mist text-ink" : "text-muted hover:bg-canvas hover:text-ink"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
              <div className="mt-3 grid gap-2 border-t border-line pt-4">
                <Button as={Link} href="/quote" variant="primary" className="w-full" onClick={closeMenu}>
                  Request quote
                </Button>
                {user ? (
                  <>
                    <div className="px-1 py-1">
                      <NotificationBell enabled={Boolean(user)} />
                    </div>
                    <Link href="/client/dashboard" onClick={closeMenu} className="rounded-md px-3 py-3 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink">
                      Dashboard
                    </Link>
                    <Link href="/client/profile" onClick={closeMenu} className="rounded-md px-3 py-3 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink">
                      Account
                    </Link>
                    <Button variant="secondary" className="w-full" onClick={() => { closeMenu(); handleSignOut(); }}>
                      Sign out
                    </Button>
                  </>
                ) : (
                  <Link href="/login" onClick={closeMenu} className="rounded-md px-3 py-3 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink">
                    Client portal
                  </Link>
                )}
              </div>
            </nav>
          </div>
        ) : null}
      </header>
      <div aria-hidden="true" className="h-20 sm:h-[120px]" />
    </>
  );
};

export default Navbar;
