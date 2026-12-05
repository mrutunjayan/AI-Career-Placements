import HeroSection from "./HeroSection";
import FeaturesSection from "./FeaturesSection";
import HowItWorks from "./HowItWorks";
import Testimonials from "./Testimonials";
import PricingSection from "./PricingSection";
import CTASection from "./CTASection";
import Footer from "./Footer";
import Navbar from "../../components/Navbar";

const LandingPage = () => {
  return (
    <div className="min-h-screen overflow-hidden bg-white">
      <Navbar />

      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorks />
        <Testimonials />
        <PricingSection />
        <CTASection />
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;