import React from "react";
import { AppNavbar } from "@/components/layout/Navbar";
import { ArticlesEditorialGrid } from "@/components/sections/Article/ArticlesEditorialGrid";
import { VideoSpotlight } from "@/components/sections/Article/VideoSpotlight";
import { ArticleList } from "@/components/sections/Article/ArticleList";
import { Footer } from "@/components/sections/Footer";

export default function ArticlesPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppNavbar />

      <main id="main-content" className="flex-grow">
        <ArticlesEditorialGrid />

        <VideoSpotlight />

        <ArticleList />
      </main>

      <Footer />
    </div>
  );
}
