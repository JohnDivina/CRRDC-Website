"use client";

import React, { useEffect, useState } from "react";
import {
  Navbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarLogo,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "@/components/ui/resizable-navbar";

export function AppNavbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("");

  useEffect(() => {
    const updateActiveLink = () => {
      const path = window.location.pathname;
      if (path.startsWith("/archive")) {
        setActiveLink("/archive");
      } else if (path.startsWith("/articles")) {
        setActiveLink("/articles");
      } else if (window.location.hash) {
        setActiveLink(`/${window.location.hash}`);
      } else {
        setActiveLink("");
      }
    };

    updateActiveLink();
    window.addEventListener("hashchange", updateActiveLink);
    window.addEventListener("popstate", updateActiveLink);
    return () => {
      window.removeEventListener("hashchange", updateActiveLink);
      window.removeEventListener("popstate", updateActiveLink);
    };
  }, []);

  const navItems = [
    { name: "About", link: "/#about" },
    { name: "Divisions", link: "/#divisions" },
    { name: "Facilities", link: "/#facilities" },
    { name: "Products", link: "/#products" },
    { name: "Research", link: "/#research" },
    { name: "Articles", link: "/articles" },
    { name: "Archive", link: "/archive" },
  ];

  return (
    <div className="relative w-full">
      <Navbar>
        {/* Desktop Navigation */}
        <NavBody>
          <NavbarLogo />
          <NavItems items={navItems} activeLink={activeLink} />
          <div className="flex items-center gap-2">
            <NavbarButton href="/shop" variant="secondary">
              Shop Now
            </NavbarButton>
            <NavbarButton href="#contact" variant="primary">
              Contact
            </NavbarButton>
            <NavbarButton href="/admin/login" variant="gradient">
              Admin Login
            </NavbarButton>
          </div>
        </NavBody>

        {/* Mobile Navigation */}
        <MobileNav>
          <MobileNavHeader>
            <NavbarLogo />
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </MobileNavHeader>

          <MobileNavMenu
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
          >
            {navItems.map((item, idx) => (
              <a
                key={`mobile-link-${idx}`}
                href={item.link}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`w-full py-1 text-sm font-medium transition-colors ${
                  activeLink === item.link
                    ? "text-neutral-950 underline underline-offset-4"
                    : "text-neutral-700 hover:text-neutral-950"
                }`}
              >
                {item.name}
              </a>
            ))}
            <div className="mt-2 flex w-full flex-col gap-2 pt-2 border-t border-neutral-100">
              <NavbarButton
                href="/shop"
                onClick={() => setIsMobileMenuOpen(false)}
                variant="secondary"
                className="w-full py-2 text-xs"
              >
                Shop Now
              </NavbarButton>
              <NavbarButton
                href="#contact"
                onClick={() => setIsMobileMenuOpen(false)}
                variant="primary"
                className="w-full py-2 text-xs"
              >
                Contact
              </NavbarButton>
              <NavbarButton
                href="/admin/login"
                onClick={() => setIsMobileMenuOpen(false)}
                variant="gradient"
                className="w-full py-2 text-xs"
              >
                Admin Login
              </NavbarButton>
            </div>
          </MobileNavMenu>
        </MobileNav>
      </Navbar>
    </div>
  );
}
