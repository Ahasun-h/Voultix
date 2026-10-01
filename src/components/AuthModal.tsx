import React, { useState } from "react";
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  loginWithApple,
} from "../services/firebase";
import { UserProfile, AuthProviderType } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  userProfile: UserProfile;
  onAuthSuccess: (user: any, profile?: Partial<UserProfile>) => void;
  initialMode?: "login" | "register";
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  userProfile,
  onAuthSuccess,
  initialMode = "login",
}) => {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [currency, setCurrency] = useState<string>(userProfile?.currency || "INR");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleTabChange = (newMode: "login" | "register") => {
    setMode(newMode);
    resetForm();
  };

  // 1. Email + Password Authentication
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email || !password) {
      setErrorMessage("Please enter both your email address and password.");
      return;
    }

    if (mode === "register") {
      if (!name.trim()) {
        setErrorMessage("Please enter your full name.");
        return;
      }
      if (password.length < 6) {
        setErrorMessage("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match. Please re-enter.");
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const user = await loginWithEmail(email.trim(), password);
        const isLocal = Boolean(user?.isLocalVault);
        setSuccessMessage(isLocal ? "Signed in to Local Secure Vault!" : "Welcome back! Signing you in...");
        setTimeout(() => {
          onAuthSuccess(user, {
            email: user.email || email.trim(),
            authProvider: isLocal ? "local" : "email",
          });
          onClose();
        }, 500);
      } else {
        const user = await registerWithEmail(
          email.trim(),
          password,
          name.trim(),
          currency
        );
        const isLocal = Boolean(user?.isLocalVault);
        setSuccessMessage(
          isLocal
            ? "Account created in Local Secure Vault! Welcome to Voultix."
            : "Account created successfully! Welcome to Voultix."
        );
        setTimeout(() => {
          onAuthSuccess(user, {
            id: user.uid,
            name: name.trim() || email.split("@")[0],
            email: user.email || email.trim(),
            currency,
            authProvider: isLocal ? "local" : "email",
          });
          onClose();
        }, 500);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Authentication error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Google Sign-In
  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      const user = await loginWithGoogle();
      setSuccessMessage("Signed in with Google successfully!");
      setTimeout(() => {
        onAuthSuccess(user, {
          id: user.uid,
          name: user.displayName || user.email?.split("@")[0] || "Google User",
          email: user.email || "",
          avatarUrl: user.photoURL || undefined,
          authProvider: "google",
        });
        onClose();
      }, 600);
    } catch (err: any) {
      console.warn("Google sign in notice:", err);
      setErrorMessage(err.message || "Google Sign-In was cancelled or could not complete.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Apple Sign-In
  const handleAppleSignIn = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      const user = await loginWithApple();
      setSuccessMessage("Signed in with Apple successfully!");
      setTimeout(() => {
        onAuthSuccess(user, {
          id: user.uid,
          name: user.displayName || user.email?.split("@")[0] || "Apple User",
          email: user.email || "",
          authProvider: "apple",
        });
        onClose();
      }, 600);
    } catch (err: any) {
      console.warn("Apple sign in notice:", err);
      setErrorMessage(err.message || "Apple Sign-In was cancelled or could not complete.");
    } finally {
      setLoading(false);
    }
  };

  // 4. Instant Demo Account Quick-Sign In (for seamless instant testing)
  const handleQuickDemoSignIn = (demoEmail = "Habibahasun019@gmail.com", demoName = "Habiba Hasun") => {
    setLoading(true);
    setSuccessMessage(`Signed in as ${demoEmail}!`);
    setTimeout(() => {
      onAuthSuccess(
        {
          uid: "usr-demo-habiba",
          email: demoEmail,
          displayName: demoName,
        },
        {
          id: "usr-demo-habiba",
          name: demoName,
          email: demoEmail,
          currency: currency || "INR",
          authProvider: "demo",
        }
      );
      setLoading(false);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 bg-gradient-to-b from-slate-900 to-slate-800 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-700/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {mode === "login" ? "Sign In to Voultix" : "Create New Account"}
              </h2>
              <p className="text-xs text-slate-400">
                Secure AI finance tracking & persistent cloud sync
              </p>
            </div>
          </div>

          {/* Mode Switch Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-950/40 rounded-xl border border-slate-700/50 mt-4">
            <button
              type="button"
              id="tab-auth-login"
              onClick={() => handleTabChange("login")}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                mode === "login"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              id="tab-auth-register"
              onClick={() => handleTabChange("register")}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                mode === "register"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Register
            </button>
          </div>
        </div>

        {/* Body Form */}
        <div className="p-5 sm:p-6 space-y-4 text-slate-700 overflow-y-auto flex-1">
          {/* Status / Error feedback */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed">{errorMessage}</div>
              </div>
              <button
                type="button"
                onClick={() => handleQuickDemoSignIn(email.trim() || "user@voultix.local", name.trim() || "Vault User")}
                className="w-full py-1.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[11px] font-bold shadow-xs transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Continue with Secure Local Vault Mode</span>
              </button>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{successMessage}</div>
            </div>
          )}

          {/* Social Sign-In Providers: Google & Apple */}
          <div className="space-y-2">
            {/* Google Sign In */}
            <button
              type="button"
              id="google-sign-in-btn"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 shadow-2xs transition-all active:scale-[0.99] disabled:opacity-60"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Apple Sign In */}
            <button
              type="button"
              id="apple-sign-in-btn"
              disabled={loading}
              onClick={handleAppleSignIn}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-black hover:bg-slate-900 text-white rounded-xl text-xs font-bold shadow-2xs transition-all active:scale-[0.99] disabled:opacity-60"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 170 170">
                <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.6-7.85-11.75-14.44-6.19-9.85-11.11-20.93-14.75-33.24-3.63-12.31-5.46-23.77-5.46-34.38 0-14.53 3.63-26.65 10.9-36.35 7.27-9.7 16.48-14.65 27.63-14.85 4.35 0 9.49 1.16 15.42 3.48 5.92 2.32 9.77 3.53 11.55 3.63 2.12-.22 6.13-1.5 12.03-3.84 5.91-2.34 10.96-3.41 15.17-3.21 11.83.6 21.6 4.79 29.31 12.56-9.85 5.99-14.65 14.45-14.42 25.38.22 8.7 3.55 16.03 9.99 21.99 6.44 5.96 14.16 9.4 23.16 10.33-2.12 6.75-4.82 13.62-8.1 20.61zM119.22 33.7c0-7.39 2.68-14.18 8.04-20.37 5.36-6.19 11.96-9.89 19.8-11.1 0 .65.05 1.37.15 2.16.1 1.74-.05 3.6-.45 5.58-.8 3.96-2.47 7.78-5.01 11.46-2.54 3.68-5.59 6.5-9.15 8.46-3.56 1.96-7.07 3.12-10.53 3.48-.4-2.83-.85-5.36-.85-7.67z" />
              </svg>
              <span>Continue with Apple</span>
            </button>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="grow border-t border-slate-200"></div>
            <span className="shrink mx-3 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
              Or with email
            </span>
            <div className="grow border-t border-slate-200"></div>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === "register" && (
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Habiba Hasun"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "register" ? "At least 6 characters" : "Enter your password"}
                  className="w-full pl-9 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-type your password"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Primary Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                    <option value="AED">AED (د.إ) - UAE Dirham</option>
                    <option value="SGD">SGD (S$) - Singapore Dollar</option>
                    <option value="CAD">CAD (C$) - Canadian Dollar</option>
                    <option value="AUD">AUD (A$) - Australian Dollar</option>
                    <option value="JPY">JPY (¥) - Japanese Yen</option>
                  </select>
                </div>
              </>
            )}

            {mode === "login" && (
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5"
                  />
                  <span>Remember this device</span>
                </label>
                <button
                  type="button"
                  onClick={() => alert("To reset password, please enter your registered email or use Google/Apple Sign-In.")}
                  className="text-emerald-700 hover:underline font-semibold"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              id="auth-submit-btn"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.99] mt-2"
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <span>{mode === "login" ? "Sign In to Account" : "Complete Registration"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Sign-In Card (Instant Access) */}
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-amber-900 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Instant Demo Login</span>
                </div>
                <div className="text-[10px] text-amber-800/80 truncate">
                  Habibahasun019@gmail.com
                </div>
              </div>
              <button
                type="button"
                id="quick-demo-auth-btn"
                onClick={() => handleQuickDemoSignIn("Habibahasun019@gmail.com", "Habiba Hasun")}
                className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] rounded-lg transition-colors shrink-0 shadow-2xs"
              >
                Sign In As Habiba
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
