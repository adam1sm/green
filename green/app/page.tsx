import NavBar from "./components/NavBar";
import Hero from "./components/Hero";
import FeatureGrid from "./components/FeatureGrid";
import HowItWorks from "./components/HowItWorks";
import ExperimentFlow from "./components/ExperimentFlow";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <NavBar />
      <main>
        <Hero />
        <FeatureGrid />
        <HowItWorks />
        <ExperimentFlow />
      </main>
      <Footer />
    </div>
  );
}
