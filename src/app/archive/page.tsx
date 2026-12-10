import { AppNavbar } from "@/components/layout/Navbar";
import { Archive } from "@/components/sections/Archive";

export default function ArchivePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppNavbar />
      <main id="main-content" className="flex-grow">
        <Archive />
      </main>
    </div>
  );
}
