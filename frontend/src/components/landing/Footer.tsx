import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, type PointerEvent } from "react";
import "./footer.css";

const Footer = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [25, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.65, 1]);

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || reducedMotion) return;
    const panel = event.currentTarget;
    const bounds = panel.getBoundingClientRect();
    panel.style.setProperty("--footer-x", `${event.clientX - bounds.left}px`);
    panel.style.setProperty("--footer-y", `${event.clientY - bounds.top}px`);
  }

  return (
    <footer className="relative overflow-hidden border-t border-border bg-black/60 pb-10">
      <div ref={ref} className="aia-footer-panel" onPointerMove={followPointer}>
        <div className="aia-footer-dots" aria-hidden="true" />
        <div className="aia-footer-pointer" aria-hidden="true" />
        <motion.div className="aia-footer-mark" style={reducedMotion ? undefined : { y, opacity }}>
          <span>AiA</span>
          <span className="aia-footer-shine" aria-hidden="true">AiA</span>
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        {/* ===== NAV ===== */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-16">

          <nav className="flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#" className="hover:text-white transition">Product</a>
            <a href="#" className="hover:text-white transition">Features</a>
            <a href="#" className="hover:text-white transition">Resources</a>
          </nav>

          {/* ===== SOCIALS ===== */}
          <div className="flex items-center gap-5">

            {/* LinkedIn */}
            <a href="https://www.linkedin.com/in/bobbydevarapu/" target="_blank"
              className="text-muted-foreground hover:text-white transition">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 4a2 2 0 110 4 2 2 0 010-4z"/>
              </svg>
            </a>

            {/* GitHub FIXED */}
            <a href="https://github.com/bobbydevarapu" target="_blank"
              className="text-muted-foreground hover:text-white transition">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.38.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.41-4.04-1.41-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.74.08-.74 1.2.09 1.83 1.24 1.83 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.31-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.31-.54-1.55.12-3.23 0 0 1-.32 3.3 1.23a11.5 11.5 0 016 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.68.24 2.92.12 3.23.77.84 1.24 1.91 1.24 3.22 0 4.6-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.22.7.83.58C20.57 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/>
              </svg>
            </a>

          </div>
        </div>

        <div className="border-t border-border/40 mb-8" />

        <div className="text-center text-xs text-muted-foreground font-mono">
          © 2026 Assignment Integrity Analyzer
          Built with ❤️ for academic integrity
        </div>

      </div>

    </footer>
  );
};

export default Footer;
