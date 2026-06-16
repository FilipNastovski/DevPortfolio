"use client";

import { useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { useRef } from "react";
import ProjectCard, { ProjectData } from "./ProjectCard";
import SnakeDemo from "./SnakeDemo";

const PROJECTS: ProjectData[] = [
  {
    title: "Self-Hosted AI Inference Server",
    description:
      "Deployed local LLM inference using Ollama on dedicated hardware with GPU/CUDA. Built a FastAPI layer for REST API access, set up reverse proxy/tunneling to serve it over the internet. Experimented with RAG pipelines and prompt engineering.",
    tags: ["Ollama", "FastAPI", "CUDA", "RAG", "Python"],
    badge: "Try the AI Chat ↓",
  },
  {
    title: "Automated Invoice Management System",
    description:
      "Automates invoice generation and delivery, payment status tracking, customer management, and a statistics module with monthly revenue, top clients, and payment analytics. Currently powering invoicing for a real business.",
    tags: ["Python", "Database", "PDF Generation", "Email", "Analytics"],
    badge: "In Production",
    production: true,
  },
  {
    title: "PlayStation Café Management System",
    description:
      "Cross-platform desktop application for managing device sessions, billing, and generating receipts and usage reports. Built for a real PlayStation café to streamline their daily operations.",
    tags: ["Desktop", "Cross-Platform", "Billing", "Receipts", "Reports"],
    badge: "In Production",
    production: true,
    link: "https://filipnastovski.github.io/PsCafeManagementSystem-Website/",
    linkLabel: "Visit Website",
  },
  {
    title: "Snake Game — AI Edition",
    description:
      "Built a playable snake game and trained an AI agent to play it autonomously using A* pathfinding. The AI navigates the grid, avoids its own tail, and hunts food — all while explaining its decision-making in real time.",
    tags: ["Canvas API", "A* Pathfinding", "Game AI", "TypeScript"],
    badge: "Play Live ↓",
  },
];

export default function Projects() {
  const [expandedSnake, setExpandedSnake] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="projects" className="py-32 px-6" ref={ref}>
      <div className="mx-auto max-w-5xl">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-3xl sm:text-4xl font-bold mb-4"
        >
          Featured <span className="gradient-text">Projects</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-muted mb-12 max-w-2xl"
        >
          Real systems built for real problems. Two of these are actively used
          by businesses today.
        </motion.p>

        <div className="grid md:grid-cols-2 gap-6">
          {PROJECTS.map((project, i) => (
            <ProjectCard
              key={project.title}
              project={project}
              index={i}
              isExpandable={project.title.includes("Snake")}
              isExpanded={expandedSnake}
              onExpand={() => setExpandedSnake(!expandedSnake)}
            />
          ))}
        </div>

        <AnimatePresence>
          {expandedSnake && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="overflow-hidden mt-6"
            >
              <SnakeDemo />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
