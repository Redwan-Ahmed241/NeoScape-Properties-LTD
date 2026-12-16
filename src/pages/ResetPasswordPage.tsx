"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, type Variants } from "motion/react";
import { Circle, Eye, EyeOff, Check } from "lucide-react";
import { updatePassword } from "../services/authService";
import { supabase } from "../services/supabaseClient";
import BackgroundVideo from "../components/BackgroundVideo";

const heroContainer: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
};
const heroItem: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

function StepItem({ number, text, active = false }: { number: number; text: string; active?: boolean }) {
    return (
        <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 transition-all duration-300 ${active ? "bg-white text-black border border-white" : "bg-[#1A1A1A] text-white"}`}>
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${active ? "bg-black text-white" : "bg-white/10 text-white/70"}`}>
                {active ? <Check className="h-3 w-3" strokeWidth={3} /> : number}
            </span>
            <span className="text-sm font-medium">{text}</span>
        </div>
    );
}

const ResetPasswordPage: React.FC = () => {
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);
    // Whether Supabase has established a recovery session from the email link
    const [linkStatus, setLinkStatus] = useState<"verifying" | "ready" | "invalid">("verifying");
    const [linkError, setLinkError] = useState("");
    const navigate = useNavigate();

    // Supabase sends a RECOVERY event via onAuthStateChange when the user
    // clicks the reset link. detectSessionInUrl:true handles the token
    // extraction automatically — we wait briefly, surface errors immediately,
    // and fall back to an invalid/expired state instead of spinning forever.
    useEffect(() => {
        let settled = false;
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const searchParams = new URLSearchParams(window.location.search);
        const urlError =
            hashParams.get("error_description") ||
            searchParams.get("error_description") ||
            hashParams.get("error") ||
            searchParams.get("error");

        if (urlError) {
            setLinkStatus("invalid");
            setLinkError(urlError.replace(/\+/g, " "));
            return;
        }

        const hasRecoveryParams =
            hashParams.has("access_token") ||
            searchParams.has("code") ||
            hashParams.get("type") === "recovery" ||
            searchParams.get("type") === "recovery";

        const markReady = () => {
            if (settled) return;
            settled = true;
            setLinkStatus("ready");
        };

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) {
                markReady();
            }
        });

        // Also check if there's already an active session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
                markReady();
            }
        });

        const timeoutMs = hasRecoveryParams ? 6000 : 1500;
        const timeoutId = window.setTimeout(() => {
            if (!settled) {
                settled = true;
                setLinkStatus("invalid");
                setLinkError("This password reset link is invalid or has expired. Please request a new one.");
            }
        }, timeoutMs);

        return () => {
            window.clearTimeout(timeoutId);
            subscription.unsubscribe();
        };
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }
        if (password !== confirm) {
            setError("Passwords do not match.");
            return;
        }
        setIsLoading(true);
        const result = await updatePassword(password);
        setIsLoading(false);
        if (!result.success) {
            setError(result.error || "Failed to update password.");
        } else {
            setDone(true);
            setTimeout(() => navigate("/admin/login"), 3000);
        }
    };

    return (
        <main className="flex min-h-screen w-full bg-black selection:bg-white/30 p-2 transition-all duration-500 lg:h-screen lg:overflow-hidden lg:p-4">
            {/* Left Column */}
            <div className="relative hidden w-[52%] flex-col items-center justify-end pb-32 px-12 rounded-3xl overflow-hidden shadow-2xl h-full lg:flex">
                <BackgroundVideo className="absolute inset-0 h-full w-full object-cover">
                    <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260506_081238_406ed0e3-5d83-436e-a512-0bbff7ec5b95.mp4" type="video/mp4" />
                </BackgroundVideo>
                <motion.div className="relative z-10 w-full max-w-xs space-y-8" variants={heroContainer} initial="hidden" animate="show">
                    <motion.div variants={heroItem} className="flex items-center gap-2">
                        <Circle className="h-5 w-5 fill-white text-white" />
                        <span className="text-xl font-semibold tracking-tight text-white">NeoScape Properties</span>
                    </motion.div>
                    <motion.div variants={heroItem} className="space-y-2">
                        <h1 className="text-4xl font-medium tracking-tight text-white">Set New Password</h1>
                        <p className="text-sm leading-relaxed text-white/60 px-4">Choose a strong password to secure your account.</p>
                    </motion.div>
                    <motion.div variants={heroItem} className="space-y-2">
                        <StepItem number={1} text="Enter your email" />
                        <StepItem number={2} text="Check your inbox" />
                        <StepItem number={3} text="Set a new password" active />
                    </motion.div>
                </motion.div>
            </div>

            {/* Right Column */}
            <div className="flex flex-1 flex-col items-center justify-center py-12 lg:py-6 px-4 sm:px-12 lg:px-16 xl:px-24 overflow-y-auto lg:overflow-hidden">
                <motion.div className="w-full max-w-xl space-y-8 lg:space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, ease: "easeOut" }}>
                    <div className="space-y-1.5">
                        <h2 className="text-3xl font-medium tracking-tight text-white">Set New Password</h2>
                        <p className="text-sm text-white/70">Enter and confirm your new password below.</p>
                    </div>

                    {linkStatus === "verifying" && (
                        <div className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
                            <svg className="h-4 w-4 shrink-0 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Verifying reset link…
                        </div>
                    )}

                    {linkStatus === "invalid" ? (
                        <div className="space-y-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
                            <div className="space-y-1.5">
                                <h3 className="text-lg font-semibold text-white">Reset Link Invalid or Expired</h3>
                                <p className="text-sm text-red-200/90 leading-relaxed">
                                    {linkError || "This password reset link is invalid or has expired. Please request a new one."}
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    type="button"
                                    onClick={() => navigate("/admin/forgot-password")}
                                    className="px-5 py-2.5 rounded-xl bg-white text-black text-sm font-semibold hover:bg-white/90 transition-colors"
                                >
                                    Request a New Reset Link
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate("/admin/login")}
                                    className="px-5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-white text-sm font-medium hover:bg-white/10 transition-colors"
                                >
                                    Admin Sign In
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate("/tenant/login")}
                                    className="px-5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-white text-sm font-medium hover:bg-white/10 transition-colors"
                                >
                                    Tenant Sign In
                                </button>
                            </div>
                        </div>
                    ) : done ? (
                        <div className="flex flex-col items-center gap-4 py-8 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10 border border-green-500/20">
                                <Check className="h-6 w-6 text-green-400" strokeWidth={2.5} />
                            </div>
                            <div>
                                <p className="text-white font-medium">Password updated</p>
                                <p className="text-sm text-white/70 mt-1">Redirecting you to sign in…</p>
                            </div>
                        </div>
                    ) : (
                        <form className="space-y-4" onSubmit={handleSubmit}>
                            {/* New password */}
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="new-password" className="text-sm font-medium text-white">New Password</label>
                                <div className="relative">
                                    <input
                                        id="new-password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="new-password"
                                        className="h-11 w-full rounded-xl bg-[#1A1A1A] px-4 text-white placeholder:text-white/50 focus-visible:outline-none focus-visible:ring-2 focus:ring-white/20 transition-all duration-200"
                                    />
                                    <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute inset-y-0 right-3 flex items-center text-white/70 hover:text-white/70 transition-colors" aria-label="Toggle password">
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                <p className="text-xs text-white/65 pl-1">Requires at least 8 characters.</p>
                            </div>

                            {/* Confirm password */}
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="confirm-password" className="text-sm font-medium text-white">Confirm Password</label>
                                <div className="relative">
                                    <input
                                        id="confirm-password"
                                        type={showConfirm ? "text" : "password"}
                                        required
                                        placeholder="••••••••"
                                        value={confirm}
                                        onChange={(e) => setConfirm(e.target.value)}
                                        autoComplete="new-password"
                                        className="h-11 w-full rounded-xl bg-[#1A1A1A] px-4 text-white placeholder:text-white/50 focus-visible:outline-none focus-visible:ring-2 focus:ring-white/20 transition-all duration-200"
                                    />
                                    <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute inset-y-0 right-3 flex items-center text-white/70 hover:text-white/70 transition-colors" aria-label="Toggle confirm password">
                                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                                    <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading || linkStatus !== "ready"}
                                className="mt-4 h-14 w-full rounded-xl bg-white font-semibold text-black transition-all hover:bg-white/90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <><svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg> Updating…</>
                                ) : "Update Password"}
                            </button>
                        </form>
                    )}
                </motion.div>
            </div>
        </main>
    );
};

export default ResetPasswordPage;
