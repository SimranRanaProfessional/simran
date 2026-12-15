import { Moon, Sun } from 'lucide-react';

interface FooterProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Footer({ theme, onToggleTheme }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-10 dark:border-slate-800 dark:bg-[#050C17]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-center dark:border-slate-800">
          <div>
            <p className="font-display text-lg font-bold text-slate-950 dark:text-white">
              SmartTraffic
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              SMART TRAFFIC MANAGEMENT SYSTEM – AN INTELLIGENT SOLUTION TO URBAN TRAFFIC CONGESTION.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
            <a href="#problems" className="hover:text-slate-950 dark:hover:text-white">
              Problems
            </a>
            <a href="#solution" className="hover:text-slate-950 dark:hover:text-white">
              Solution
            </a>
            <a href="#simulation" className="hover:text-slate-950 dark:hover:text-white">
              Simulation
            </a>
            <a href="#analytics" className="hover:text-slate-950 dark:hover:text-white">
              Dashboard
            </a>
            <a href="#contact" className="hover:text-slate-950 dark:hover:text-white">
              Contact
            </a>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  Dark Mode
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  Light Mode
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-slate-500 sm:flex-row sm:items-center dark:text-slate-400">
          <p>Less Waiting, Smarter Signals, Better Roads.</p>
          <p>All intersection traffic data, vehicle counts, and wait-time curves are simulated for demonstration.</p>
        </div>
      </div>
    </footer>
  );
}
