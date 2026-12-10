import React from "react";
import { AppNavbar } from "@/components/layout/Navbar";
import { ArticlesFeature } from "@/components/sections/Article/ArticlesFeature";
import { VideoSpotlight } from "@/components/sections/Article/VideoSpotlight";
import { ArticleList } from "@/components/sections/Article/ArticleList";
import { Footer } from "@/components/sections/Footer";

export default function ArticlesPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppNavbar />

      <main id="main-content" className="flex-grow">
        <ArticlesFeature />

        <VideoSpotlight />

        <ArticleList />
      </main>

      <Footer />
    </div>
  );
}
