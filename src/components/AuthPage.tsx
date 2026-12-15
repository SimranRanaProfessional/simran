import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Phone,
  Sun,
  User,
} from 'lucide-react';
import { AuthUser, AuthViewMode } from '../types/auth';

interface AuthPageProps {
  initialMode: AuthViewMode;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAuthSuccess: (user: AuthUser, token: string) => void;
  onBackToSite: () => void;
}

const AUTH_BG_IMAGE = '/src/assets/images/auth_smart_city_bg_1797312341773.jpg';
const REMEMBERED_EMAIL_KEY = 'stms-remembered-email';

function TrafficLogoMark() {
  return (
    <div
      aria-hidden="true"
      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B192C] p-1.5 shadow-sm ring-1 ring-white/15 shrink-0"
    >
      <div className="flex flex-col items-center justify-between gap-1">
        <span className="h-2 w-2 rounded-full bg-red-500" />
        <span className="h-2 w-2 rounded-full bg-amber-400" />
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
      </div>
    </div>
  );
}

export function AuthPage({
  initialMode,
  theme,
  onToggleTheme,
  onAuthSuccess,
  onBackToSite,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthViewMode>(initialMode);
  const [bgError, setBgError] = useState(false);

  // Sign In state (only non-sensitive email is pre-filled if Remember Me was previously used)
  const [loginEmail, setLoginEmail] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
    }
    return '';
  });
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return Boolean(window.localStorage.getItem(REMEMBERED_EMAIL_KEY));
    }
    return false;
  });

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Forgot Password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState<'request' | 'reset'>('request');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Shared UI state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const switchMode = (next: AuthViewMode) => {
    setMode(next);
    setErrorMsg(null);
    setSuccessMsg(null);
    if (next === 'forgot') {
      setForgotStep('request');
      setForgotEmail(loginEmail);
      setNewPassword('');
    }
  };

  // Password criteria checks for Sign Up
  const passwordChecks = {
    length: signupPassword.length >= 8,
    upper: /[A-Z]/.test(signupPassword),
    lower: /[a-z]/.test(signupPassword),
    number: /[0-9]/.test(signupPassword),
  };
  const passwordValid =
    passwordChecks.length &&
    passwordChecks.upper &&
    passwordChecks.lower &&
    passwordChecks.number;

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedEmail = loginEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!loginPassword) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          password: loginPassword,
          rememberMe,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Sign in failed. Please check your credentials.');
        return;
      }

      if (rememberMe) {
        window.localStorage.setItem(REMEMBERED_EMAIL_KEY, trimmedEmail);
      } else {
        window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }

      setSuccessMsg('Sign in successful. Redirecting to Smart Traffic Dashboard...');
      setLoginPassword('');
      window.setTimeout(() => {
        onAuthSuccess(data.user, data.token);
      }, 550);
    } catch {
      setErrorMsg('Unable to reach authentication service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoGuestSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo-guest', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not start demo guest session.');
        return;
      }
      setSuccessMsg('Demo guest session active. Redirecting to Smart Traffic Dashboard...');
      window.setTimeout(() => {
        onAuthSuccess(data.user, data.token);
      }, 450);
    } catch {
      setErrorMsg('Unable to start demo session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = signupEmail.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(trimmedPhone)) {
      setErrorMsg('Please enter a valid phone number (7–20 digits).');
      return;
    }
    if (!passwordValid) {
      setErrorMsg('Please satisfy all password requirements before creating an account.');
      return;
    }
    if (signupPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify both password fields.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('Please agree to the Terms & Conditions to continue.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          password: signupPassword,
          acceptedTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Account registration failed.');
        return;
      }

      setSuccessMsg('Account created successfully. Redirecting to Smart Traffic Dashboard...');
      setSignupPassword('');
      setConfirmPassword('');
      window.setTimeout(() => {
        onAuthSuccess(data.user, data.token);
      }, 650);
    } catch {
      setErrorMsg('Unable to complete registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedEmail = forgotEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (forgotStep === 'reset') {
      if (
        newPassword.length < 8 ||
        !/[A-Z]/.test(newPassword) ||
        !/[a-z]/.test(newPassword) ||
        !/[0-9]/.test(newPassword)
      ) {
        setErrorMsg('New password must be 8+ characters with uppercase, lowercase, and a number.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          newPassword: forgotStep === 'reset' ? newPassword : '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not process password reset.');
        return;
      }

      if (data.readyForReset) {
        setForgotStep('reset');
        setSuccessMsg(data.message);
      } else if (data.resetComplete) {
        setSuccessMsg(data.message);
        setLoginEmail(trimmedEmail);
        setNewPassword('');
        window.setTimeout(() => {
          switchMode('signin');
        }, 1200);
      }
    } catch {
      setErrorMsg('Unable to reach password recovery service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#071120]">
      {/* Smart City Traffic Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0">
        {!bgError ? (
          <img
            src={AUTH_BG_IMAGE}
            alt="Smart city avenue with illuminated red, amber, and green traffic signals"
            referrerPolicy="no-referrer"
            onError={() => setBgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#071120] via-[#0B192C] to-slate-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-[#060E1B]/88 via-[#0B192C]/78 to-[#071120]/90" />
      </div>

      {/* Top Navigation Return & Theme Bar */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Main Website
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
        >
          {theme === 'light' ? (
            <>
              <Moon className="h-4 w-4" aria-hidden="true" />
              Dark Mode
            </>
          ) : (
            <>
              <Sun className="h-4 w-4" aria-hidden="true" />
              Light Mode
            </>
          )}
        </button>
      </header>

      {/* Main Responsive Auth Container */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-5.5rem)] max-w-7xl items-center justify-center px-4 pt-2 pb-12 sm:px-6 lg:px-8">
        <div className="grid w-full max-w-5xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Identity Column (Desktop) */}
          <div className="hidden text-white lg:col-span-5 lg:block">
            <div className="flex items-center gap-3.5">
              <TrafficLogoMark />
              <div>
                <p className="font-display text-lg font-bold tracking-tight text-white">
                  Smart Traffic Management System
                </p>
                <p className="text-xs font-medium text-slate-300">
                  Less Waiting, Smarter Signals, Better Roads
                </p>
              </div>
            </div>

            <h2 className="mt-8 font-display text-3xl font-bold leading-tight text-balance text-white">
              Intelligent Urban Signal Control &amp; Congestion Analytics
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Access the live four-way intersection simulator, real-time simulated density telemetry, and adaptive phase optimization logs from a unified operator dashboard.
            </p>

            {/* Clear Demo Authentication Notice */}
            <div className="mt-8 rounded-2xl border border-amber-400/30 bg-[#071120]/70 p-4 backdrop-blur-md">
              <p className="text-xs font-semibold text-amber-300">
                Demo Authentication Mode Active
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Firebase was not configured, so accounts run in secure Demo Authentication Mode. Passwords are hashed on the server with scrypt and are never stored in browser storage.
              </p>
            </div>
          </div>

          {/* Right Glassmorphism Authentication Card */}
          <div className="mx-auto w-full max-w-md lg:col-span-7 lg:max-w-lg">
            <div className="rounded-2xl border border-white/25 bg-white/92 p-6 shadow-2xl backdrop-blur-xl transition-all duration-200 sm:p-8 dark:border-slate-700/70 dark:bg-[#0B1628]/88">
              {/* Mobile/Card Brand Header */}
              <div className="mb-5 flex items-center gap-3">
                <TrafficLogoMark />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-slate-950 dark:text-white">
                    Smart Traffic Management System
                  </p>
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                    Demo Authentication Mode
                  </p>
                </div>
              </div>

              {/* Mode Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Authentication view"
                className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-700 dark:bg-slate-900/90"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => switchMode('signin')}
                  className={`min-h-10 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'signin'
                      ? 'bg-[#0B192C] text-white shadow-xs dark:bg-emerald-600'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => switchMode('signup')}
                  className={`min-h-10 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'signup'
                      ? 'bg-[#0B192C] text-white shadow-xs dark:bg-emerald-600'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* Error & Success Feedback Banners */}
              {errorMsg && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-3.5 py-3 text-xs font-medium text-red-800 dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* SIGN IN FORM */}
              {mode === 'signin' && (
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                    Welcome Back!
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Sign in to access your Smart Traffic Dashboard.
                  </p>

                  <form onSubmit={handleSignIn} noValidate className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="signin-email"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Email Address
                      </label>
                      <div className="relative mt-1.5">
                        <Mail
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          id="signin-email"
                          type="email"
                          autoComplete="email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="operator@smarttraffic.org"
                          required
                          className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signin-password"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Password
                      </label>
                      <div className="relative mt-1.5">
                        <Lock
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          id="signin-password"
                          type={showLoginPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter your password"
                          required
                          className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword((prev) => !prev)}
                          aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                          className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          {showLoginPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 accent-emerald-600"
                        />
                        Remember Me
                      </label>

                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-xs font-semibold text-[#0B192C] underline-offset-4 hover:underline dark:text-amber-400"
                      >
                        Forgot Password?
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="min-h-11 w-full rounded-xl bg-[#0B192C] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      {loading ? 'Signing In...' : 'Sign In'}
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleDemoGuestSignIn}
                      className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                    >
                      Continue as Demo Operator (Quick Demo Access)
                    </button>
                  </form>

                  <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
                    >
                      Sign Up
                    </button>
                  </p>
                </div>
              )}

              {/* SIGN UP FORM */}
              {mode === 'signup' && (
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                    Create Operator Account
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Register in Demo Mode to access your Smart Traffic Dashboard.
                  </p>

                  <form onSubmit={handleSignUp} noValidate className="mt-5 space-y-3.5">
                    <div>
                      <label
                        htmlFor="signup-name"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Full Name
                      </label>
                      <div className="relative mt-1">
                        <User
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          id="signup-name"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Simran Rana"
                          required
                          className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="signup-email"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Email Address
                        </label>
                        <div className="relative mt-1">
                          <Mail
                            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                          />
                          <input
                            id="signup-email"
                            type="email"
                            autoComplete="email"
                            value={signupEmail}
                            onChange={(e) => setSignupEmail(e.target.value)}
                            placeholder="name@example.com"
                            required
                            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="signup-phone"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Phone Number
                        </label>
                        <div className="relative mt-1">
                          <Phone
                            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                          />
                          <input
                            id="signup-phone"
                            type="tel"
                            autoComplete="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+1 555 234 5678"
                            required
                            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-password"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Create Password
                      </label>
                      <div className="relative mt-1">
                        <Lock
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          id="signup-password"
                          type={showSignupPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          placeholder="Create a strong password"
                          required
                          className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignupPassword((prev) => !prev)}
                          aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                          className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          {showSignupPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      {/* Password Requirements Checklist */}
                      <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
                        {[
                          { ok: passwordChecks.length, text: '8+ characters' },
                          { ok: passwordChecks.upper, text: 'Uppercase letter' },
                          { ok: passwordChecks.lower, text: 'Lowercase letter' },
                          { ok: passwordChecks.number, text: 'At least 1 number' },
                        ].map((req) => (
                          <span
                            key={req.text}
                            className={`inline-flex items-center gap-1 font-medium ${
                              req.ok
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                            {req.text}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-confirm-password"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Confirm Password
                      </label>
                      <div className="relative mt-1">
                        <Lock
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          id="signup-confirm-password"
                          type={showConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter your password"
                          required
                          className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                          className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
                      />
                      <span>
                        I agree to the Terms &amp; Conditions and acknowledge this runs in Demo Authentication Mode.
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={loading}
                      className="min-h-11 w-full rounded-xl bg-[#0B192C] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                  </form>

                  <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-400">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
                    >
                      Sign In
                    </button>
                  </p>
                </div>
              )}

              {/* FORGOT PASSWORD FORM */}
              {mode === 'forgot' && (
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                    Reset Your Password
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Enter your registered demo account email to set a new password.
                  </p>

                  <form onSubmit={handleForgotSubmit} noValidate className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="forgot-email"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Email Address
                      </label>
                      <div className="relative mt-1.5">
                        <Mail
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          id="forgot-email"
                          type="email"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder="operator@smarttraffic.org"
                          required
                          className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    {forgotStep === 'reset' && (
                      <div>
                        <label
                          htmlFor="forgot-new-password"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          New Password
                        </label>
                        <div className="relative mt-1.5">
                          <Lock
                            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                          />
                          <input
                            id="forgot-new-password"
                            type={showNewPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="8+ chars, upper, lower, number"
                            required
                            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                            className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                          >
                            {showNewPassword ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="min-h-11 w-full rounded-xl bg-[#0B192C] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      {loading
                        ? 'Processing...'
                        : forgotStep === 'request'
                          ? 'Verify Email for Reset'
                          : 'Update Password'}
                    </button>
                  </form>

                  <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
                    Remembered your password?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
                    >
                      Back to Sign In
                    </button>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
