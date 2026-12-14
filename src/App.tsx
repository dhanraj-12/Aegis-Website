import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { FeaturesSection } from './components/FeaturesSection';
import { ArchitectureSection } from './components/ArchitectureSection';
import { MeshSimulator } from './components/MeshSimulator';
import { BenchmarksSection } from './components/BenchmarksSection';
import { PackagesSection } from './components/PackagesSection';
import { ConfigQuickstartSection } from './components/ConfigQuickstartSection';
import { CapRoadmapSection } from './components/CapRoadmapSection';
import { Footer } from './components/Footer';

export function App() {
  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100">
      <Navbar />
      <main>
        <Hero />
        <FeaturesSection />
        <ArchitectureSection />
        <MeshSimulator />
        <BenchmarksSection />
        <PackagesSection />
        <ConfigQuickstartSection />
        <CapRoadmapSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
