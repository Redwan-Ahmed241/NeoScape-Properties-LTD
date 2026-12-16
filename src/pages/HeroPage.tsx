import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import BackgroundVideo from "../components/BackgroundVideo";

// ─── FadeIn ───────────────────────────────────────────────────────────────────

interface FadeInProps {
  delay?: number;
  duration?: number;
  children: React.ReactNode;
  className?: string;
}

function FadeIn({
  delay = 0,
  duration = 1000,
  children,
  className = "",
}: FadeInProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay, reducedMotion]);

  return (
    <div
      className={`transition-opacity ${className}`}
      style={{
        opacity: visible ? 1 : 0,
        transitionDuration: reducedMotion ? "0ms" : `${duration}ms`,
      }}
    >
      {children}
    </div>
  );
}

// ─── AnimatedHeading ──────────────────────────────────────────────────────────

interface AnimatedHeadingProps {
  text: string; // use \n for line breaks
  className?: string;
  style?: React.CSSProperties;
}

function AnimatedHeading({
  text,
  className = "",
  style,
}: AnimatedHeadingProps) {
  const charDelay = 30;
  const startDelay = 200;
  const lines = text.split("\n");

  // Pre-compute total chars in previous lines for stagger offset
  const lineLengths = lines.map((l) => l.length);

  return (
    <h1 className={className} style={style}>
      {lines.map((line, lineIndex) => {
        const prevChars = lineLengths
          .slice(0, lineIndex)
          .reduce((a, b) => a + b, 0);
        const words = line.split(" ");

        // helper to compute total chars in previous words on this line
        const charsBeforeWord = (wIndex: number) =>
          words.slice(0, wIndex).reduce((a, b) => a + b.length, 0);

        return (
          <span key={lineIndex} className="block">
            {words.map((word, wIndex) => (
              <span key={wIndex} className="inline-block mr-2">
                {word.split("").map((char, charIndex) => {
                  const delay =
                    startDelay +
                    (prevChars + charsBeforeWord(wIndex) + charIndex) *
                      charDelay;
                  return (
                    <AnimatedChar key={`${wIndex}-${charIndex}`} delay={delay}>
                      {char === " " ? "\u00A0" : char}
                    </AnimatedChar>
                  );
                })}
              </span>
            ))}
          </span>
        );
      })}
    </h1>
  );
}

interface AnimatedCharProps {
  delay: number;
  children: string;
}

function AnimatedChar({ delay, children }: AnimatedCharProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay, reducedMotion]);

  return (
    <span
      className="inline-block"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible || reducedMotion ? "translateX(0)" : "translateX(-18px)",
        transition: reducedMotion ? "none" : "opacity 500ms ease, transform 500ms ease",
      }}
    >
      {children}
    </span>
  );
}

// ─── HeroPage ─────────────────────────────────────────────────────────────────

export default function HeroPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-black text-white flex flex-col overflow-hidden">
      {/* ── Background Video — raw, no overlays ── */}
      <BackgroundVideo
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4"
          type="video/mp4"
        />
      </BackgroundVideo>

      {/* ── All content above video ── */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* ── Navbar ── */}
        <div className="px-4 sm:px-6 md:px-12 lg:px-16 pt-6">
          <div className="liquid-glass rounded-xl px-4 py-2 flex items-center justify-between gap-3">
            {/* Logo */}
            <span className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
              NeoScape Properties
            </span>

            {/* Center nav — desktop only */}
            <nav className="hidden md:flex items-center gap-8 text-sm text-white">
              <button
                onClick={() => navigate("/properties")}
                className="min-h-[44px] inline-flex items-center hover:text-gray-300 transition-colors duration-300"
              >
                Browse Properties
              </button>
              <button
                onClick={() => navigate("/tenant/login")}
                className="min-h-[44px] inline-flex items-center hover:text-gray-300 transition-colors duration-300"
              >
                Tenant Portal
              </button>
              <button
                onClick={() => navigate("/admin/login")}
                className="min-h-[44px] inline-flex items-center hover:text-gray-300 transition-colors duration-300"
              >
                Admin Management
              </button>
            </nav>

            <div className="flex items-center gap-2">
              {/* CTA */}
              <button
                onClick={() => navigate("/properties")}
                className="hidden sm:inline-flex items-center justify-center min-h-[44px] bg-white text-black px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
              >
                View Listings
              </button>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-expanded={mobileMenuOpen}
                aria-controls="hero-mobile-menu"
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div
              id="hero-mobile-menu"
              className="md:hidden mt-2 rounded-xl border border-white/15 bg-black/90 backdrop-blur-xl p-3 space-y-1"
            >
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); navigate("/properties"); }}
                className="w-full min-h-[44px] px-3 rounded-lg text-left text-sm font-medium text-white hover:bg-white/10 transition-colors"
              >
                Browse Properties
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); navigate("/tenant/login"); }}
                className="w-full min-h-[44px] px-3 rounded-lg text-left text-sm font-medium text-white hover:bg-white/10 transition-colors"
              >
                Tenant Portal
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); navigate("/admin/login"); }}
                className="w-full min-h-[44px] px-3 rounded-lg text-left text-sm font-medium text-white hover:bg-white/10 transition-colors"
              >
                Admin Management
              </button>
            </div>
          )}
        </div>

        {/* ── Hero Content ── */}
        <div className="flex-1 flex flex-col justify-end px-6 md:px-12 lg:px-16 pb-12 lg:pb-16">
          <div className="lg:grid lg:grid-cols-2 lg:items-end">
            {/* Left column */}
            <div>
              {/* Main heading */}
              <AnimatedHeading
                text={"Find and manage\nyour premium space."}
                className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-normal mb-4"
                style={{ letterSpacing: "-0.04em" }}
              />

              {/* Subheading */}
              <FadeIn delay={800} duration={1000} className="mb-5">
                <p className="text-base md:text-lg text-gray-300 max-w-xl">
                  Discover curated luxury properties, secure your next room, and
                  manage your tenancy with absolute transparency.
                </p>
              </FadeIn>

              {/* Button row */}
              <FadeIn delay={1200} duration={1000}>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={() => navigate("/properties")}
                    className="min-h-[44px] bg-white text-black px-6 sm:px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                  >
                    Explore Properties
                  </button>
                  <button
                    onClick={() => navigate("/tenant/login")}
                    className="min-h-[44px] liquid-glass border border-white/20 text-white px-6 sm:px-8 py-3 rounded-lg font-medium hover:bg-white hover:text-black transition-colors duration-300"
                  >
                    Tenant Portal
                  </button>
                </div>
              </FadeIn>
            </div>

            {/* Right column intentionally removed (tag card) */}
          </div>
        </div>
      </div>
    </div>
  );
}
