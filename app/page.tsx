import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Clients from "@/components/Clients";
import Projects from "@/components/Projects";
import Statement from "@/components/Statement";
import Services from "@/components/Services";
import Process from "@/components/Process";
// import Testimonials from "@/components/Testimonials"; // "Meet the clients" — hidden for now
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative ">
      <Navbar />
      <Hero />
      <Clients />
      <Projects />
      <Statement plainOnMobile />
      <Services />
      <Process />
      {/* "Meet the clients" hidden for now — restore: <Testimonials /> + the import above */}
      <Footer />
    </main>
  );
}
