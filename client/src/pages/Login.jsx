import { PravaMark } from "@/components/PravaMark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { COOKIE_NAME } from "@shared/const";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  GraduationCap,
  KeyRound,
  Layers,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

/**
 * Google rejects malformed client IDs (quotes, whitespace, truncated or
 * non-web client values) with "Error 401: invalid_client", so never hand a
 * bad value to GIS or to the authorization endpoint.
 */
function normalizeGoogleClientId(raw) {
  const value = String(raw ?? "")
    .trim()
    .replace(/^["']+/, "")
    .replace(/["']+$/, "");
  return /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test(value) ? value : null;
}

export default function Login() {
  const [, setLocation] = useLocation();

  // Mode: "login" | "register" | "forgot"
  const [mode, setMode] = useState("login");

  // Login steps: "credentials" | "otp"
  const [loginStep, setLoginStep] = useState("credentials");

  // Forgot password steps: "request" | "verify" | "reset"
  const [forgotStep, setForgotStep] = useState("request");

  // Form states
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  // Machine-readable delivery guidance from the API (e.g. EMAIL_PORT_BLOCKED).
  const [errorCode, setErrorCode] = useState("");
  const [errorHint, setErrorHint] = useState("");

  // OTP Verification Challenge states
  const [challengeToken, setChallengeToken] = useState("");
  const [maskedTarget, setMaskedTarget] = useState("");
  const [otpMethod, setOtpMethod] = useState("email");
  const [otpCode, setOtpCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // Forgot password reset token
  const [passwordResetToken, setPasswordResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Google Identity Services (GIS) state
  const [gisLoaded, setGisLoaded] = useState(false);

  const queryClient = useQueryClient();

  const isSuperAdmin = identifier.trim().toLowerCase() === "omambole2007@gmail.com";

  // Surface OAuth callback failures (/login?error=...) instead of failing silently.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const oauthError = params.get("error");
      if (oauthError) {
        setErrorMessage(oauthError);
        toast.error(oauthError);
        window.history.replaceState({}, "", window.location.pathname);
      }
    } catch {}
  }, []);

  // Clear delivery guidance whenever the error itself is cleared.
  useEffect(() => {
    if (!errorMessage) {
      setErrorCode("");
      setErrorHint("");
    }
  }, [errorMessage]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Auth Completion Handler
  const handleAuthComplete = (data) => {
    setErrorMessage("");
    setSuccessMessage("");
    try {
      sessionStorage.removeItem("manus-cookie");
      localStorage.removeItem("manus-runtime-user-info");
    } catch {}
    if (data.token) {
      try {
        sessionStorage.setItem("manus-cookie", `${COOKIE_NAME}=${data.token}; path=/;`);
      } catch {}
    }
    void queryClient.invalidateQueries({ queryKey: ["auth"] });
    void queryClient.invalidateQueries({ queryKey: ["businesses"] });

    if (data.role === "admin") {
      toast.success(
        "Administrator access authenticated. Opening Admin Console…",
        {
          description: `Logged in as Super Admin (${data.user?.name || "Om Ambole"})`,
        }
      );
      window.location.href = data.redirectTo || "/admin/billing";
    } else {
      toast.success(
        data.hasWorkspace
          ? `Welcome back to Prava!`
          : `Business account created! Let's configure your business info.`,
        {
          description: `Session active for ${data.user?.name || data.user?.email || data.user?.phone}`,
        }
      );
      window.location.href = data.redirectTo || "/dashboard";
    }
  };

  // 1. Login Step 1: Validate Password -> Issue OTP
  const loginStep1Mutation = useMutation({
    mutationFn: (body) => api.auth.login(body),
    onSuccess: (data) => {
      setErrorMessage("");
      setChallengeToken(data.challengeId || data.challengeToken);
      setMaskedTarget(data.maskedTarget);
      setOtpMethod(data.method || "email");
      setLoginStep("otp");
      setResendCooldown(60);
      setOtpCode("");
      toast.info(
        data.message || `Verification code sent to ${data.maskedTarget}. Please check your inbox.`
      );
    },
    onError: (error) => {
      // Clear any stale OTP state when password auth fails
      setChallengeToken("");
      setMaskedTarget("");
      setOtpMethod("email");
      setLoginStep("credentials");
      setOtpCode("");

      const msg =
        error.message ||
        "Invalid email or password. Please verify your credentials and try again.";
      setErrorMessage(msg);
      setErrorCode(error.code || "");
      setErrorHint(error.hint || "");
      toast.error(msg);
    },
  });

  // 2. Login Step 2: Verify OTP -> Finalize Session
  const loginStep2Mutation = useMutation({
    mutationFn: (body) => api.auth.verifyOtp(body),
    onSuccess: handleAuthComplete,
    onError: (error) => {
      // Reset to credentials step on OTP verification failure
      setLoginStep("credentials");
      setOtpCode("");
      setErrorMessage(
        error.message || "Invalid or expired verification code."
      );
      toast.error(
        error.message || "Invalid or expired verification code."
      );
    },
  });

  // 3. Resend OTP
  const resendOtpMutation = useMutation({
    mutationFn: (body) => api.auth.resendOtp(body),
    onSuccess: (data) => {
      setErrorMessage("");
      setResendCooldown(60);
      setOtpCode("");
      toast.success(
        data.message || "A new verification code has been dispatched to your email."
      );
    },
    onError: (error) => {
      const msg =
        error.message || "Failed to resend verification code. Please try again.";
      setErrorMessage(msg);
      setErrorCode(error.code || "");
      setErrorHint(error.hint || "");
      toast.error(msg);
    },
  });

  // 4. Register Account
  const registerMutation = useMutation({
    mutationFn: (body) => api.auth.register(body),
    onSuccess: (data) => {
      setErrorMessage("");
      setChallengeToken(data.challengeId || data.challengeToken);
      setMaskedTarget(data.maskedTarget);
      setOtpMethod(data.method || "email");
      setLoginStep("otp");
      setResendCooldown(60);
      setOtpCode("");
      toast.success(
        data.message || `Account created! Verification code sent to ${data.maskedTarget}.`
      );
    },
    onError: (error) => {
      const msg =
        error.message || "Registration failed. Please verify your details.";
      setErrorMessage(msg);
      setErrorCode(error.code || "");
      setErrorHint(error.hint || "");
      toast.error(msg);
    },
  });

  // 5. Forgot Password: Request OTP
  const forgotRequestMutation = useMutation({
    mutationFn: (body) => api.auth.forgotPasswordRequest(body),
    onSuccess: (data) => {
      setErrorMessage("");
      setChallengeToken(data.challengeId || data.challengeToken);
      setMaskedTarget(data.maskedTarget);
      setOtpMethod(data.method || "email");
      setForgotStep("verify");
      setOtpCode("");
      setResendCooldown(60);
      toast.info(
        data.message || "Password reset verification code dispatched."
      );
    },
    onError: (error) => {
      const msg =
        error.message || "Unable to initiate password reset. Please check your credentials.";
      setErrorMessage(msg);
      setErrorCode(error.code || "");
      setErrorHint(error.hint || "");
      toast.error(msg);
    },
  });

  // 6. Forgot Password: Verify OTP
  const forgotVerifyMutation = useMutation({
    mutationFn: (body) => api.auth.forgotPasswordVerify(body),
    onSuccess: (data) => {
      setErrorMessage("");
      setPasswordResetToken(data.resetToken);
      setForgotStep("reset");
      toast.success("Verification confirmed! Please set your new password.");
    },
    onError: (error) => {
      const msg =
        error.message || "Invalid or expired verification code. Please request a new one.";
      setErrorMessage(msg);
      toast.error(msg);
    },
  });

  // 7. Forgot Password: Submit New Password
  const forgotResetMutation = useMutation({
    mutationFn: (body) => api.auth.forgotPasswordReset(body),
    onSuccess: (data) => {
      setErrorMessage("");
      setSuccessMessage(data.message || "Password reset successfully! Please sign in with your new password.");
      setMode("login");
      setLoginStep("credentials");
      setPassword("");
      toast.success(data.message || "Password updated successfully!");
    },
    onError: (error) => {
      const msg = error.message || "Failed to update password.";
      setErrorMessage(msg);
      toast.error(msg);
    },
  });

  // 8. Google OAuth Sign-in Mutation
  const googleLoginMutation = useMutation({
    mutationFn: (body) => api.auth.googleLogin(body),
    onSuccess: (data) => {
      handleAuthComplete(data);
    },
    onError: (error) => {
      const msg = error.message || "Google identity verification failed.";
      setErrorMessage(msg);
      toast.error(msg);
    },
  });

  // Initialize Google Identity Services (GIS) One-Tap and Button
  useEffect(() => {
    let isMounted = true;
    let intervalId = null;
    let timeoutId = null;
    api.auth.googleConfig().then((cfg) => {
      if (!isMounted || !cfg?.configured || !cfg?.clientId) return;

      // Google rejects malformed client IDs; GIS then aborts to
      // accounts.google.com/gsi/transform. Validate before initialising.
      const clientId = normalizeGoogleClientId(cfg.clientId);
      if (!clientId) {
        return;
      }

      // The server checked with Google whether this deployment is registered.
      // Rendering the button anyway would only send users to Google's
      // "Access blocked" page, so leave the email/password path as the way in.
      if (cfg.redirectUriRegistered === false) {
        return;
      }

      const renderGis = () => {
        if (window.google?.accounts?.id) {
          try {
            window.google.accounts.id.initialize({
              client_id: clientId,
              callback: (response) => {
                if (response?.credential) {
                  googleLoginMutation.mutate({ credential: response.credential });
                }
              },
              auto_select: false,
              cancel_on_tap_outside: true,
            });

            const btnContainer = document.getElementById("prava-gis-button-wrapper");
            if (btnContainer) {
              btnContainer.innerHTML = "";
              window.google.accounts.id.renderButton(btnContainer, {
                theme: "filled_black",
                size: "large",
                width: 340,
                text: "continue_with",
                shape: "rectangular",
              });
              setGisLoaded(true);
            }
            return true;
          } catch {
            return false;
          }
        }
        return false;
      };

      if (!renderGis()) {
        intervalId = setInterval(() => {
          if (renderGis()) {
            clearInterval(intervalId);
            intervalId = null;
          }
        }, 300);
        timeoutId = setTimeout(() => {
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
        }, 5000);
      }
    }).catch(() => {});

    return () => {
      isMounted = false;
      if (intervalId) clearInterval(intervalId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [mode, loginStep]);

  const handleGoogleSignIn = async () => {
    setErrorMessage("");
    try {
      const config = await api.auth.googleConfig();
      if (!config?.configured || !config?.clientId) {
        toast.info(
          "Google OAuth configuration is currently in development mode. Please configure GOOGLE_CLIENT_ID in your environment variables for live production OAuth.",
          {
            duration: 6000,
          }
        );
        return;
      }

      const clientId = normalizeGoogleClientId(config.clientId);
      if (!clientId) {
        const msg =
          "Google sign-in is misconfigured: the server's Google client ID is not a valid web client ID. Please sign in with your email and password.";
        setErrorMessage(msg);
        toast.error(msg, { duration: 8000 });
        return;
      }

      // Google refused this deployment, so starting the flow would end on
      // Google's "Access blocked" page. Say precisely what is wrong.
      if (config.redirectUriRegistered === false) {
        const callback = config.redirectUri || `${window.location.origin}/api/auth/google/callback`;
        const msg = config.clientNotFound
          ? `Google does not recognise the client ID this server is configured with (${clientId}). Google reports "The OAuth client was not found", which means GOOGLE_CLIENT_ID on the server is wrong, or the client was deleted. Set GOOGLE_CLIENT_ID to the client ID from Google Cloud Console, Credentials, then redeploy. You can still sign in with your email and password.`
          : `Google sign-in is not enabled for ${window.location.origin} yet. In Google Cloud Console, open the OAuth client ${clientId} and add ${window.location.origin} to "Authorized JavaScript origins" and ${callback} to "Authorized redirect URIs", then redeploy. You can still sign in with your email and password.`;
        setErrorMessage(msg);
        toast.error(msg, { duration: 14000 });
        return;
      }

      if (window.google?.accounts?.id) {
        window.google.accounts.id.prompt();
        return;
      }

      // The authorization-code redirect flow also needs a server-side client
      // secret; without it the callback cannot exchange the code.
      if (!config.clientSecretConfigured || !config.redirectUri) {
        toast.error(
          "Google sign-in is unavailable right now. Please sign in with your email and password.",
          { duration: 6000 }
        );
        return;
      }

      // Google only accepts a redirect URI registered for this client, and it
      // also checks the origin of the page that starts the flow. Sending the
      // user to Google when the configured redirect URI belongs to another
      // origin can only produce Google's "Access blocked" page, so explain the
      // configuration problem here instead.
      let redirectOrigin = null;
      try {
        redirectOrigin = new URL(config.redirectUri).origin;
      } catch {
        redirectOrigin = null;
      }
      if (redirectOrigin !== window.location.origin) {
        const msg = `Google sign-in is not configured for ${window.location.origin}. Add this origin and its /api/auth/google/callback URL to the Google OAuth client, or sign in with your email and password.`;
        setErrorMessage(msg);
        toast.error(msg, { duration: 9000 });
        return;
      }

      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(config.redirectUri)}&response_type=code&scope=openid%20email%20profile&access_type=offline&prompt=select_account`;
    } catch (err) {
      toast.error("Unable to connect to Google OAuth service.");
    }
  };

  // Handlers
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (!identifier.trim() || !password) {
      setErrorMessage("Please enter your email or mobile number and password.");
      return;
    }
    loginStep1Mutation.mutate({
      email: identifier.trim(),
      identifier: identifier.trim(),
      password,
    });
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");
    if (!otpCode || otpCode.length !== 6) {
      setErrorMessage("Please enter the 6-digit verification code.");
      return;
    }
    loginStep2Mutation.mutate({
      challengeId: challengeToken,
      challengeToken,
      otp: otpCode.trim(),
      code: otpCode.trim(),
    });
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (!companyName.trim()) {
      setErrorMessage("Please enter your Company / Business Legal Name.");
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setErrorMessage("Please provide at least a work email or mobile number.");
      return;
    }
    if (!password || password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }
    registerMutation.mutate({
      companyName: companyName.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      password,
    });
  };

  const handleForgotRequest = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (!identifier.trim()) {
      setErrorMessage("Please enter your registered email address or mobile number.");
      return;
    }
    forgotRequestMutation.mutate({
      email: identifier.trim(),
      identifier: identifier.trim(),
    });
  };

  const handleForgotVerify = (e) => {
    e.preventDefault();
    setErrorMessage("");
    if (!otpCode || otpCode.length !== 6) {
      setErrorMessage("Please enter the 6-digit verification code.");
      return;
    }
    forgotVerifyMutation.mutate({
      challengeId: challengeToken,
      challengeToken,
      otp: otpCode.trim(),
      code: otpCode.trim(),
    });
  };

  const handleForgotReset = (e) => {
    e.preventDefault();
    setErrorMessage("");
    if (!newPassword || newPassword.length < 8) {
      setErrorMessage("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("New password and confirm password do not match.");
      return;
    }
    forgotResetMutation.mutate({
      resetToken: passwordResetToken,
      newPassword,
      confirmPassword,
    });
  };

  // Cleanup stale auth state when mode or loginStep changes
  useEffect(() => {
    // When switching away from OTP step, clear OTP-related state
    if (loginStep !== "otp") {
      setChallengeToken("");
      setMaskedTarget("");
      setOtpMethod("email");
      setOtpCode("");
      setResendCooldown(0);
    }
    // When switching away from forgot password reset, clear related state
    if (forgotStep !== "reset") {
      setPasswordResetToken("");
      setNewPassword("");
      setConfirmPassword("");
    }
    // When switching away from credentials step, clear error/success messages
    if (loginStep !== "credentials" && forgotStep !== "request") {
      setErrorMessage("");
      setSuccessMessage("");
    }
  }, [loginStep, forgotStep]);

  const cardTitle =
    mode === "forgot"
      ? forgotStep === "reset"
        ? "Set New Password"
        : forgotStep === "verify"
        ? "Verify Reset Code"
        : "Reset Password"
      : loginStep === "otp"
      ? "Verify One-Time Code"
      : mode === "register"
      ? "Register Business"
      : isSuperAdmin
      ? "Administrator Console"
      : "Business Sign In";

  const cardSubtitle =
    mode === "forgot"
      ? forgotStep === "reset"
        ? "Enter your new secure password (minimum 8 characters)"
        : forgotStep === "verify"
        ? `Enter the 6-digit code dispatched to ${maskedTarget}`
        : "Enter your registered email or mobile number to receive a verification code"
      : loginStep === "otp"
      ? `Enter the 6-digit verification code sent to ${maskedTarget}`
      : mode === "register"
      ? "Create your business workspace to get started with Prava"
      : isSuperAdmin
      ? "Elevated system operator credentials detected"
      : "Sign in with your registered email or mobile number";

  const activeViewKey =
    mode === "forgot"
      ? `forgot-${forgotStep}`
      : loginStep === "otp"
      ? "login-otp"
      : mode;

  const valueProps = [
    {
      icon: Layers,
      title: "Automated Double-Entry Ledgers",
      description: "Invoices and bank feeds reconciled continuously into clean accounting records.",
    },
    {
      icon: FileCheck2,
      title: "Deterministic Tax Positioning",
      description: "Real-time GST liabilities and verified input tax credit before every filing.",
    },
    {
      icon: ShieldCheck,
      title: "Certified CA Verification",
      description: "Chartered Accountant review and sign-off built directly into your workflow.",
    },
  ];

  return (
    <div className="relative flex min-h-screen flex-col bg-[#05070a] text-[#F3F4F6] font-['Inter',sans-serif] overflow-x-hidden selection:bg-white/20 selection:text-white">
      {/* Subtle Ambient Lighting inspired by Landing Page */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-[18%] -left-[10%] h-[680px] w-[780px] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at 35% 35%, rgba(56, 189, 248, 0.085) 0%, rgba(30, 64, 175, 0.045) 42%, transparent 72%)",
            filter: "blur(64px)",
          }}
        />
        <div
          className="absolute bottom-[-16%] left-[8%] h-[520px] w-[620px] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at 40% 60%, rgba(245, 158, 11, 0.055) 0%, rgba(217, 119, 6, 0.02) 45%, transparent 72%)",
            filter: "blur(72px)",
          }}
        />
        <div
          className="absolute top-[18%] right-[-8%] h-[540px] w-[540px] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at 50% 45%, rgba(56, 189, 248, 0.04) 0%, transparent 70%)",
            filter: "blur(70px)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 90% 80% at 50% 40%, transparent 45%, rgba(0, 0, 0, 0.55) 100%)",
          }}
        />
      </div>

      {/* Top Navbar */}
      <header className="relative z-10 border-b border-white/[0.08] bg-black/40 px-5 py-4 sm:px-10 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setLocation("/")}
            className="flex items-center gap-3 text-left transition-opacity hover:opacity-90 focus:outline-none"
          >
            <PravaMark size="md" inverse={true} />
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLocation("/")}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-white/60 transition-colors hover:text-white"
            >
              <ArrowLeft className="size-3.5" />
              <span>Overview</span>
            </button>
            <button
              type="button"
              onClick={() => setLocation("/ca/login")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
            >
              <GraduationCap className="size-3.5 text-sky-300/80" />
              <span>CA Verification Portal</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Auth Layout */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          {/* LEFT SECTION — BRAND EXPERIENCE */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="space-y-6 lg:space-y-9"
          >
            <div className="space-y-4">
              <h1 className="font-['Playfair_Display',Georgia,serif] text-3xl sm:text-5xl lg:text-[3.4rem] font-normal leading-[1.06] tracking-[-0.02em] text-white">
                Your Business.{" "}
                <span className="hidden sm:inline">
                  <br />
                </span>
                <em className="italic font-normal text-white/95">In Control.</em>
              </h1>

              <p className="max-w-md text-sm sm:text-[15px] leading-relaxed text-white/65 font-normal">
                A unified financial operating system for automated bookkeeping, tax compliance, and certified Chartered Accountant verification.
              </p>
            </div>

            {/* Subtle Value Propositions (Desktop / Tablet) */}
            <div className="hidden lg:block max-w-md divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {valueProps.map((item) => (
                <div key={item.title} className="flex items-start gap-3.5 py-4">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-white/75">
                    <item.icon className="size-4" />
                  </div>
                  <div className="space-y-0.5">
                    <h2 className="text-xs font-medium tracking-wide text-white/90">
                      {item.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-white/50">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* RIGHT SECTION — AUTHENTICATION CARD */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="w-full max-w-[440px] mx-auto lg:ml-auto lg:mr-0"
          >
            <div className="relative rounded-2xl border border-white/[0.09] bg-[#0b0e13]/80 p-6 sm:p-8 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
              {/* Mode Selector (When not in OTP step or forgot password steps) */}
              {loginStep === "credentials" && forgotStep === "request" && (
                <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setErrorMessage("");
                      setSuccessMessage("");
                    }}
                    className={`relative rounded-lg py-2 text-xs font-medium transition-colors ${
                      mode === "login" ? "text-[#05070a] font-semibold" : "text-white/60 hover:text-white"
                    }`}
                  >
                    {mode === "login" && (
                      <motion.div
                        layoutId="auth-mode-pill"
                        transition={{ type: "spring", stiffness: 450, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-sm"
                      />
                    )}
                    <span className="relative z-10">Business Sign In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setErrorMessage("");
                      setSuccessMessage("");
                    }}
                    className={`relative rounded-lg py-2 text-xs font-medium transition-colors ${
                      mode === "register" ? "text-[#05070a] font-semibold" : "text-white/60 hover:text-white"
                    }`}
                  >
                    {mode === "register" && (
                      <motion.div
                        layoutId="auth-mode-pill"
                        transition={{ type: "spring", stiffness: 450, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-sm"
                      />
                    )}
                    <span className="relative z-10">Register Business</span>
                  </button>
                </div>
              )}

              {/* Card Header */}
              <div className="mb-6 border-b border-white/[0.07] pb-5">
                <h2 className="font-['Playfair_Display',Georgia,serif] text-2xl sm:text-[1.65rem] font-normal tracking-tight text-white">
                  {cardTitle}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                  {cardSubtitle}
                </p>
              </div>

              {/* Error Message Alert */}
              {errorMessage && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/[0.08] p-3.5 text-xs text-rose-200">
                  <AlertCircle className="size-4 shrink-0 mt-0.5 text-rose-400" />
                  <div className="flex-1 space-y-1.5">
                    <div className="font-medium leading-relaxed">{errorMessage}</div>
                    {errorHint && (
                      <p className="text-[11px] font-normal leading-relaxed text-rose-200/75">
                        {errorHint}
                      </p>
                    )}
                    {errorCode.startsWith("EMAIL_") && (
                      <div className="flex flex-wrap items-center gap-3 pt-0.5">
                        {mode === "login" && loginStep === "credentials" && identifier.trim() && password && (
                          <button
                            type="button"
                            onClick={() =>
                              loginStep1Mutation.mutate({
                                email: identifier.trim(),
                                identifier: identifier.trim(),
                                password,
                              })
                            }
                            disabled={loginStep1Mutation.isPending}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-white underline underline-offset-2 disabled:opacity-50"
                          >
                            <RefreshCw className={`size-3 ${loginStep1Mutation.isPending ? "animate-spin" : ""}`} />
                            Retry sending code
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleGoogleSignIn}
                          className="text-[11px] font-semibold text-white underline underline-offset-2"
                        >
                          Sign in with Google instead
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Success Message Alert */}
              {successMessage && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] p-3.5 text-xs text-emerald-200">
                  <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-400" />
                  <div className="flex-1 font-medium leading-relaxed">{successMessage}</div>
                </div>
              )}

              {/* Google Sign In Option (Credentials Stage) */}
              {loginStep === "credentials" && forgotStep === "request" && (
                <div className="mb-5 space-y-3">
                  <div id="prava-gis-button-wrapper" className="flex justify-center w-full min-h-[40px] [&>div]:!w-full [&_iframe]:!mx-auto" />
                  {!gisLoaded && (
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={googleLoginMutation.isPending}
                      className="flex h-10 w-full items-center justify-center gap-2.5 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 text-xs font-medium text-white/90 transition-colors hover:border-white/[0.2] hover:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-sky-400/25 disabled:opacity-50"
                    >
                      <svg className="size-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      <span>{googleLoginMutation.isPending ? "Connecting to Google…" : "Continue with Google"}</span>
                    </button>
                  )}

                  <div className="relative my-5 flex items-center justify-center">
                    <div className="w-full border-t border-white/[0.08]" />
                    <span className="shrink-0 px-3 text-[11px] font-medium text-white/40">
                      or continue with {mode === "register" ? "details" : "email"}
                    </span>
                    <div className="w-full border-t border-white/[0.08]" />
                  </div>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeViewKey}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                >
                  {/* ----------------------------------------------------------- */}
                  {/* FLOW A: LOGIN (STEP 1 - PASSWORD / STEP 2 - OTP) */}
                  {/* ----------------------------------------------------------- */}
                  {mode === "login" && loginStep === "credentials" && (
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="login-identifier" className="text-xs font-medium text-white/75">
                          Email address or mobile number
                        </Label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/35" />
                          <Input
                            id="login-identifier"
                            type="text"
                            autoComplete="username"
                            required
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder="founder@enterprise.com or +91 98765 43210"
                            className="h-10.5 rounded-xl border-white/[0.1] bg-white/[0.03] pl-10 text-xs text-white placeholder:text-white/35 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="login-password" className="text-xs font-medium text-white/75">
                            Password
                          </Label>
                          <button
                            type="button"
                            onClick={() => {
                              setMode("forgot");
                              setForgotStep("request");
                              setErrorMessage("");
                            }}
                            className="text-[11px] font-medium text-sky-300/85 transition-colors hover:text-sky-300"
                          >
                            Forgot password?
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/35" />
                          <Input
                            id="login-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="h-10.5 rounded-xl border-white/[0.1] bg-white/[0.03] pl-10 pr-10 text-xs text-white placeholder:text-white/35 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                          />
                          <button
                            type="button"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white/85"
                          >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          </button>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={loginStep1Mutation.isPending || !identifier || !password}
                        className="mt-2 h-11 w-full rounded-xl bg-white text-xs font-semibold text-[#05070a] transition-all hover:bg-white/90 active:scale-[0.99] disabled:opacity-50"
                      >
                        {loginStep1Mutation.isPending ? (
                          "Verifying credentials…"
                        ) : isSuperAdmin ? (
                          <>
                            <ShieldCheck className="mr-2 size-4" />
                            Verify Admin & Dispatch OTP <ArrowRight className="ml-2 size-4" />
                          </>
                        ) : (
                          <>
                            <KeyRound className="mr-2 size-4" />
                            Proceed to Verification <ArrowRight className="ml-2 size-4" />
                          </>
                        )}
                      </Button>
                    </form>
                  )}

                  {/* FLOW A (STEP 2): OTP VERIFICATION FOR LOGIN / REGISTRATION */}
                  {loginStep === "otp" && (
                    <form onSubmit={handleOtpSubmit} className="space-y-4">
                      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-white/55">Verification code sent to:</span>
                          <button
                            type="button"
                            onClick={() => {
                              setLoginStep("credentials");
                              setOtpCode("");
                              setErrorMessage("");
                            }}
                            className="font-medium text-sky-300/90 hover:text-sky-300 flex items-center gap-1 transition-colors"
                          >
                            <ArrowLeft className="size-3" /> Change email
                          </button>
                        </div>
                        <div className="font-medium text-white">{maskedTarget}</div>
                        <p className="text-[11px] text-white/45 pt-0.5">
                          Check your inbox for the 6-digit code. Valid for 5 minutes.
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="login-otp" className="text-xs font-medium text-white/75">
                          Enter 6-digit verification code
                        </Label>
                        <Input
                          id="login-otp"
                          type="text"
                          maxLength={6}
                          autoFocus
                          required
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                          placeholder="••••••"
                          className="h-12 rounded-xl border-white/[0.1] bg-white/[0.03] text-center font-mono text-lg font-semibold tracking-[0.35em] text-white placeholder:text-white/25 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/50">Didn't receive the code?</span>
                        <button
                          type="button"
                          disabled={resendCooldown > 0 || resendOtpMutation.isPending}
                          onClick={() => resendOtpMutation.mutate({ challengeToken })}
                          className="font-medium text-sky-300/90 hover:text-sky-300 disabled:opacity-45 flex items-center gap-1.5 transition-colors"
                        >
                          <RefreshCw className={`size-3 ${resendOtpMutation.isPending ? "animate-spin" : ""}`} />
                          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
                        </button>
                      </div>

                      <Button
                        type="submit"
                        disabled={loginStep2Mutation.isPending || otpCode.length !== 6}
                        className="mt-2 h-11 w-full rounded-xl bg-white text-xs font-semibold text-[#05070a] transition-all hover:bg-white/90 active:scale-[0.99] disabled:opacity-50"
                      >
                        {loginStep2Mutation.isPending ? (
                          "Verifying code…"
                        ) : (
                          <>
                            <CheckCircle2 className="mr-2 size-4" />
                            Complete Sign In & Open Workspace <ArrowRight className="ml-2 size-4" />
                          </>
                        )}
                      </Button>
                    </form>
                  )}

                  {/* ----------------------------------------------------------- */}
                  {/* FLOW B: REGISTER NEW BUSINESS */}
                  {/* ----------------------------------------------------------- */}
                  {mode === "register" && loginStep === "credentials" && (
                    <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                      <div className="space-y-1.5">
                        <Label htmlFor="reg-company" className="text-xs font-medium text-white/75">
                          Company / Business Legal Name <span className="text-rose-400">*</span>
                        </Label>
                        <div className="relative">
                          <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/35" />
                          <Input
                            id="reg-company"
                            type="text"
                            required
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            placeholder="Acme Tech Solutions Pvt Ltd"
                            className="h-10.5 rounded-xl border-white/[0.1] bg-white/[0.03] pl-10 text-xs text-white placeholder:text-white/35 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label htmlFor="reg-email" className="text-xs font-medium text-white/75">
                            Work Email
                          </Label>
                          <div className="relative">
                            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-white/35" />
                            <Input
                              id="reg-email"
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="founder@company.com"
                              className="h-10.5 rounded-xl border-white/[0.1] bg-white/[0.03] pl-9 text-xs text-white placeholder:text-white/35 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="reg-phone" className="text-xs font-medium text-white/75">
                            Mobile Phone
                          </Label>
                          <div className="relative">
                            <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-white/35" />
                            <Input
                              id="reg-phone"
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="+91 98765 43210"
                              className="h-10.5 rounded-xl border-white/[0.1] bg-white/[0.03] pl-9 text-xs text-white placeholder:text-white/35 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="reg-password" className="text-xs font-medium text-white/75">
                          Password (min 8 chars) <span className="text-rose-400">*</span>
                        </Label>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/35" />
                          <Input
                            id="reg-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="At least 8 characters"
                            className="h-10.5 rounded-xl border-white/[0.1] bg-white/[0.03] pl-10 pr-10 text-xs text-white placeholder:text-white/35 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                          />
                          <button
                            type="button"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white/85"
                          >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          </button>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={registerMutation.isPending || !companyName.trim() || password.length < 8}
                        className="mt-2 h-11 w-full rounded-xl bg-white text-xs font-semibold text-[#05070a] transition-all hover:bg-white/90 active:scale-[0.99] disabled:opacity-50"
                      >
                        {registerMutation.isPending ? (
                          "Creating business profile…"
                        ) : (
                          <>
                            <Building2 className="mr-2 size-4" />
                            Create Account & Send Verification Code <ArrowRight className="ml-2 size-4" />
                          </>
                        )}
                      </Button>
                    </form>
                  )}

                  {/* ----------------------------------------------------------- */}
                  {/* FLOW C: FORGOT PASSWORD */}
                  {/* ----------------------------------------------------------- */}
                  {mode === "forgot" && (
                    <div className="space-y-4">
                      {forgotStep === "request" && (
                        <form onSubmit={handleForgotRequest} className="space-y-4">
                          <div className="space-y-1.5">
                            <Label htmlFor="forgot-identifier" className="text-xs font-medium text-white/75">
                              Registered email address or mobile number
                            </Label>
                            <div className="relative">
                              <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/35" />
                              <Input
                                id="forgot-identifier"
                                type="text"
                                required
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                placeholder="founder@enterprise.com or +91 98765 43210"
                                className="h-10.5 rounded-xl border-white/[0.1] bg-white/[0.03] pl-10 text-xs text-white placeholder:text-white/35 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setMode("login");
                                setLoginStep("credentials");
                                setErrorMessage("");
                              }}
                              className="text-xs font-medium text-white/55 hover:text-white flex items-center gap-1.5 transition-colors"
                            >
                              <ArrowLeft className="size-3.5" /> Back to Sign In
                            </button>
                            <Button
                              type="submit"
                              disabled={forgotRequestMutation.isPending || !identifier.trim()}
                              className="h-10 rounded-xl bg-white px-4 text-xs font-semibold text-[#05070a] transition-all hover:bg-white/90 disabled:opacity-50"
                            >
                              {forgotRequestMutation.isPending ? "Sending…" : "Send Reset Code"}
                              {!forgotRequestMutation.isPending && <ArrowRight className="ml-1.5 size-3.5" />}
                            </Button>
                          </div>
                        </form>
                      )}

                      {forgotStep === "verify" && (
                        <form onSubmit={handleForgotVerify} className="space-y-4">
                          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-white/55">Reset code sent to:</span>
                              <button
                                type="button"
                                onClick={() => setForgotStep("request")}
                                className="font-medium text-sky-300/90 hover:text-sky-300 text-[11px] transition-colors"
                              >
                                Change email
                              </button>
                            </div>
                            <div className="font-medium text-white">{maskedTarget}</div>
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="forgot-otp" className="text-xs font-medium text-white/75">
                              Enter 6-digit password reset code
                            </Label>
                            <Input
                              id="forgot-otp"
                              type="text"
                              maxLength={6}
                              autoFocus
                              required
                              value={otpCode}
                              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                              placeholder="••••••"
                              className="h-12 rounded-xl border-white/[0.1] bg-white/[0.03] text-center font-mono text-lg font-semibold tracking-[0.35em] text-white placeholder:text-white/25 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                            />
                          </div>

                          <div className="flex items-center justify-between text-xs">
                            <span className="text-white/50">Didn't receive the code?</span>
                            <button
                              type="button"
                              disabled={resendCooldown > 0 || resendOtpMutation.isPending}
                              onClick={() => resendOtpMutation.mutate({ challengeToken })}
                              className="font-medium text-sky-300/90 hover:text-sky-300 disabled:opacity-45 flex items-center gap-1.5 transition-colors"
                            >
                              <RefreshCw className={`size-3 ${resendOtpMutation.isPending ? "animate-spin" : ""}`} />
                              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Code"}
                            </button>
                          </div>

                          <Button
                            type="submit"
                            disabled={forgotVerifyMutation.isPending || otpCode.length !== 6}
                            className="mt-2 h-11 w-full rounded-xl bg-white text-xs font-semibold text-[#05070a] transition-all hover:bg-white/90 active:scale-[0.99] disabled:opacity-50"
                          >
                            {forgotVerifyMutation.isPending ? "Verifying…" : "Authorize Password Reset"}
                            {!forgotVerifyMutation.isPending && <ArrowRight className="ml-2 size-4" />}
                          </Button>
                        </form>
                      )}

                      {forgotStep === "reset" && (
                        <form onSubmit={handleForgotReset} className="space-y-3.5">
                          <div className="space-y-1.5">
                            <Label htmlFor="forgot-new-pass" className="text-xs font-medium text-white/75">
                              New Password (min 8 chars)
                            </Label>
                            <div className="relative">
                              <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/35" />
                              <Input
                                id="forgot-new-pass"
                                type={showNewPassword ? "text" : "password"}
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="At least 8 characters"
                                className="h-10.5 rounded-xl border-white/[0.1] bg-white/[0.03] pl-10 pr-10 text-xs text-white placeholder:text-white/35 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                              />
                              <button
                                type="button"
                                aria-label={showNewPassword ? "Hide password" : "Show password"}
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white/85"
                              >
                                {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="forgot-confirm-pass" className="text-xs font-medium text-white/75">
                              Confirm New Password
                            </Label>
                            <div className="relative">
                              <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/35" />
                              <Input
                                id="forgot-confirm-pass"
                                type="password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter password"
                                className="h-10.5 rounded-xl border-white/[0.1] bg-white/[0.03] pl-10 text-xs text-white placeholder:text-white/35 transition-colors focus-visible:border-sky-400/50 focus-visible:ring-2 focus-visible:ring-sky-400/15"
                              />
                            </div>
                          </div>

                          <Button
                            type="submit"
                            disabled={forgotResetMutation.isPending || newPassword.length < 8 || newPassword !== confirmPassword}
                            className="mt-2 h-11 w-full rounded-xl bg-white text-xs font-semibold text-[#05070a] transition-all hover:bg-white/90 active:scale-[0.99] disabled:opacity-50"
                          >
                            {forgotResetMutation.isPending ? "Resetting Password…" : "Save New Password & Sign In"}
                          </Button>
                        </form>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Mode switch helper link */}
              {loginStep === "credentials" && (
                <div className="mt-5 text-center">
                  {mode === "register" ? (
                    <p className="text-xs text-white/50">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("login");
                          setErrorMessage("");
                        }}
                        className="font-medium text-sky-300/90 hover:text-sky-300 transition-colors"
                      >
                        Sign in →
                      </button>
                    </p>
                  ) : mode === "login" ? (
                    <p className="text-xs text-white/50">
                      New to Prava?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("register");
                          setErrorMessage("");
                        }}
                        className="font-medium text-sky-300/90 hover:text-sky-300 transition-colors"
                      >
                        Register business →
                      </button>
                    </p>
                  ) : null}
                </div>
              )}

              {/* Distinct CA Login Gate */}
              <div className="mt-5 border-t border-white/[0.07] pt-4 text-center">
                <p className="text-xs text-white/45">
                  Practicing Chartered Accountant?{" "}
                  <a href="/ca/login" className="font-medium text-white/80 hover:text-white underline underline-offset-4 decoration-white/25 transition-colors">
                    Sign in to CA Portal
                  </a>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}