import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { InteractiveDemoSection } from "@/components/landing/InteractiveDemoSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { FeaturesBentoSection } from "@/components/landing/FeaturesBentoSection";
import { CivicIntelligenceSection } from "@/components/landing/CivicIntelligenceSection";
import { RoleShowcaseSection } from "@/components/landing/RoleShowcaseSection";
import { ResolutionMemorySection } from "@/components/landing/ResolutionMemorySection";
import { LanguagesAccessibilitySection } from "@/components/landing/LanguagesAccessibilitySection";
import { PrivacyTrustSection } from "@/components/landing/PrivacyTrustSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <InteractiveDemoSection />
        <HowItWorksSection />
        <FeaturesBentoSection />
        <CivicIntelligenceSection />
        <RoleShowcaseSection />
        <ResolutionMemorySection />
        <LanguagesAccessibilitySection />
        <PrivacyTrustSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
