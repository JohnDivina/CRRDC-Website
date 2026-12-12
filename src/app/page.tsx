import React from "react";
import { AppNavbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Divisions } from "@/components/sections/Divisions";
import { Facilities } from "@/components/sections/Facilities";
import { ExternalProjects } from "@/components/sections/ExternalProjects";
import { Research } from "@/components/sections/Research";
import { ProductsFeatures } from "@/components/sections/ProductsFeatures";
import { Footer } from "@/components/sections/Footer";
import { getProducts } from "@/lib/products.api";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getProducts();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Fixed Resizable Navbar */}
      <AppNavbar />

      <main id="main-content" className="flex-grow">
        {/* Section 1: Hero — Parallax Hero Images */}
        <Hero />

        {/* Section 2: Divisions — Compact 3D Carousel */}
        <Divisions />

        {/* Section 3: Facilities — Animated Testimonials */}
        <Facilities />

        {/* Section 3b: External Projects */}
        <ExternalProjects />

        {/* Section 4: Products & Features — Live Synced with Shop */}
        <ProductsFeatures products={products} />

        {/* Section 5: Research & Achievements — Metrics */}
        <Research />
      </main>

      {/* Section 7: Contact & Footer */}
      <Footer />
    </div>
  );
}
