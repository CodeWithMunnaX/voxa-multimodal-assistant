import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { UseCases } from "@/components/landing/UseCases";
import { Walkthrough } from "@/components/landing/Walkthrough";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { FaqPreview } from "@/components/landing/FaqPreview";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans overflow-x-hidden">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Features />
        <UseCases />
        <Walkthrough />
        <HowItWorks />
        <FaqPreview />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
