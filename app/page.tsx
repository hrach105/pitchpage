import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import Steps from "@/components/landing/Steps";
import Tools from "@/components/landing/Tools";
import RateCalculator from "@/components/landing/RateCalculator";
import Deals from "@/components/landing/Deals";
import Pricing from "@/components/landing/Pricing";
import Faq from "@/components/landing/Faq";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <main className="overflow-hidden">
      <Header />
      <Hero />
      <Steps />
      <Tools />
      <RateCalculator />
      <Deals />
      <Pricing />
      <Faq />
      <Footer />
    </main>
  );
}
