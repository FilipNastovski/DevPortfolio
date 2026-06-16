"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

const INTERESTS = [
  "Web Development",
  "AI Systems",
  "Agentic Workflows",
  "Local Model Deployment",
  "Open-Source Tooling",
];

export default function About() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" className="py-32 px-6" ref={ref}>
      <div className="mx-auto max-w-4xl">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-3xl sm:text-4xl font-bold mb-12"
        >
          About <span className="gradient-text">Me</span>
        </motion.h2>

        <div className="grid md:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <p className="text-muted leading-relaxed mb-6">
              I&apos;m a Computer Science &amp; Engineering student based in
              Skopje, North Macedonia. I build things that work — from
              AI inference pipelines to business management software
              that real companies depend on daily.
            </p>
            <p className="text-muted leading-relaxed">
              My focus is on practical, deployed systems: self-hosted AI,
              automation that saves businesses time, and tools that solve
              real problems. I believe in shipping code that works,
              not just code that looks good in a repo.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="glass rounded-2xl p-6"
          >
            <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-4">
              What I Work With
            </h3>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => (
                <span
                  key={interest}
                  className="px-3 py-1.5 text-sm rounded-full glass border border-white/5 text-foreground/80"
                >
                  {interest}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
