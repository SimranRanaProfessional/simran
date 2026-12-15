import { useEffect, useState } from 'react';
import { AuthPage } from './components/AuthPage';
import { BenefitsSection } from './components/BenefitsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProblemSection } from './components/ProblemSection';
import { SmartDashboard } from './components/SmartDashboard';
import { SolutionSection } from './components/SolutionSection';
import { TrafficSimulation } from './components/TrafficSimulation';
import { useTrafficSimulation } from './hooks/useTrafficSimulation';
import { AuthUser, AuthViewMode } from './types/auth';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('stms-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });

  const [pageView, setPageView] = useState<'main' | 'auth'>('main');
  const [authMode, setAuthMode] = useState<AuthViewMode>('signin');
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [, setAuthToken] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('stms-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleOpenAuth = (mode: AuthViewMode) => {
    setAuthMode(mode);
    setPageView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (user: AuthUser, token: string) => {
    setAuthUser(user);
    setAuthToken(token);
    setPageView('main');
    window.setTimeout(() => {
      const dashboardEl = document.getElementById('analytics');
      if (dashboardEl) {
        dashboardEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 80);
  };

  const handleLogout = () => {
    setAuthUser(null);
    setAuthToken(null);
  };

  const sim = useTrafficSimulation();

  if (pageView === 'auth') {
    return (
      <AuthPage
        initialMode={authMode}
        theme={theme}
        onToggleTheme={toggleTheme}
        onAuthSuccess={handleAuthSuccess}
        onBackToSite={() => setPageView('main')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#071120] dark:text-slate-100">
      <Navbar
        authUser={authUser}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      <main>
        <HeroSection theme={theme} onToggleTheme={toggleTheme} />

        <ProblemSection />

        <SolutionSection />

        <TrafficSimulation
          isRunning={sim.isRunning}
          onStart={() => sim.setIsRunning(true)}
          onStop={() => sim.setIsRunning(false)}
          onReset={sim.resetSimulation}
          mode={sim.mode}
          onModeChange={sim.setMode}
          densities={sim.densities}
          onDensityChange={sim.setRoadDensity}
          onTriggerEmergency={sim.triggerEmergency}
          emergencyDirection={sim.emergencyDirection}
          phaseRemaining={sim.phaseRemaining}
          vehicles={sim.vehicles}
          roadTelemetry={sim.roadTelemetry}
        />

        <SmartDashboard
          authUser={authUser}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
          mode={sim.mode}
          activeAxis={sim.activeAxis}
          phaseColor={sim.phaseColor}
          phaseRemaining={sim.phaseRemaining}
          emergencyDirection={sim.emergencyDirection}
          roadTelemetry={sim.roadTelemetry}
          summary={sim.summary}
          waitHistory={sim.waitHistory}
          aiDecisions={sim.aiDecisions}
        />

        <BenefitsSection />

        <ContactSection />
      </main>

      <Footer theme={theme} onToggleTheme={toggleTheme} />
    </div>
  );
}
