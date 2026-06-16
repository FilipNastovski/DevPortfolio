"use client";

import { motion } from "framer-motion";

export interface ProjectData {
  title: string;
  description: string;
  tags: string[];
  badge: string;
  badgeColor?: string;
  production?: boolean;
  link?: string;
  linkLabel?: string;
}

export default function ProjectCard({
  project,
  index,
  onExpand,
  isExpandable,
  isExpanded,
}: {
  project: ProjectData;
  index: number;
  onExpand?: () => void;
  isExpandable?: boolean;
  isExpanded?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="glass rounded-2xl p-6 flex flex-col gap-4 hover:bg-white/[0.07] transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl font-semibold leading-tight">
          {project.title}
        </h3>
        <span
          className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${
            project.production
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
              : "bg-blue-500/15 text-blue-400 border border-blue-500/20"
          }`}
        >
          {project.badge}
        </span>
      </div>

      {project.production && (
        <p className="text-xs text-emerald-400/70 font-medium uppercase tracking-wider">
          Trusted by Real Businesses
        </p>
      )}

      <p className="text-sm text-muted leading-relaxed flex-1">
        {project.description}
      </p>

      <div className="flex flex-wrap gap-1.5">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="text-xs px-2 py-1 rounded-md bg-white/5 text-muted border border-white/5"
          >
            {tag}
          </span>
        ))}
      </div>

      {project.link && (
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1.5"
        >
          {project.linkLabel || "View Project"}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
          </svg>
        </a>
      )}

      {isExpandable && (
        <button
          onClick={onExpand}
          className="mt-2 text-sm font-medium gradient-text hover:opacity-80 transition-opacity flex items-center gap-1"
        >
          {isExpanded ? "Collapse Demo" : "Play Live"}
          <motion.span
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            ↓
          </motion.span>
        </button>
      )}
    </motion.div>
  );
}
