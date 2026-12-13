import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import Footer from '../components/Footer';
import '../styles/landing.css';

/**
 * Main RESQ-SYNC landing page combining all public overview sections.
 */
function LandingPage() {
  return (
    <div className="landing-wrapper">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Features />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}

export default LandingPage;
