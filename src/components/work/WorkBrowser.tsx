import { useEffect, useMemo, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  BsGridFill,
  BsTrophyFill,
  BsBoxArrowUpRight,
  BsCodeSlash,
  BsEnvelope,
} from "react-icons/bs";
import { FaMicrochip } from "react-icons/fa6";
import { IoGameController } from "react-icons/io5";
import EmailPreview from "./EmailPreview";
import { attachTilt } from "@/lib/cards";
import { INDUSTRY_ORDER, type Industry } from "@/config/industries";
import { prefersReducedMotion } from "@/lib/events";
import "@/styles/work.css";

type Metric = { value: string; label: string };

export type Project = {
  _id: string;
  title: string;
  slug: string;
  desc?: string;
  demo?: string;
  code?: string;
  imgUrl?: string;
  imgAlt?: string;
  industry?: Industry;
  period?: string;
  highlights?: string[];
  keyDeliverable?: string;
  emailTemplates?: { label: string; fileName: string }[];
};

const INDUSTRY_LABELS: Record<Industry, string> = {
  esports: "eSports",
  gaming: "Gaming",
  tech: "Tech",
};

const INDUSTRY_ICONS: Record<Industry, IconType> = {
  esports: BsTrophyFill,
  gaming: IoGameController,
  tech: FaMicrochip,
};

// ---- One project card: heading + stretched button, so the whole card is clickable ----
type CardProps = {
  project: Project;
  selected: boolean;
  hidden: boolean;
  onSelect: (project: Project) => void;
};

const ProjectCard = ({ project, selected, hidden, onSelect }: CardProps) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    return el ? attachTilt(el) : undefined;
  }, []);

  useEffect(() => {
    const section = document.getElementById("work");
    if (!section) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) return;

        const url = new URL(window.location.href);
        if (!url.searchParams.has("project")) return;

        url.searchParams.delete("project");
        window.history.replaceState(null, "", url);
      },
      { rootMargin: "-1px 0px -1px 0px" }
    );

    io.observe(section);
    return () => io.disconnect();
  }, []);

  return (
    <li hidden={hidden}>
      <article
        ref={ref}
        className={`project-card glass-inner-card${selected ? " is-selected" : ""}`}
      >
        {project.imgUrl && (
          <img
            className="project-card__img"
            src={project.imgUrl}
            alt={project.imgAlt ?? ""}
            width={640}
            height={360}
            loading="lazy"
            decoding="async"
          />
        )}

        <div className="project-card__body">
          <h3 className="project-card__title">
            <button
              type="button"
              className="project-card__trigger"
              aria-current={selected ? "true" : undefined}
              aria-controls={`case-${project._id}`}
              onClick={() => onSelect(project)}
            >
              {project.title}
            </button>
          </h3>
        </div>
      </article>
    </li>
  );
};

// ---- The browser: industry chips, card grid, case-study panel ----
const WorkBrowser = ({ projects }: { projects: Project[] }) => {
  const [industry, setIndustry] = useState<"all" | Industry>("all");
  const [selectedId, setSelectedId] = useState(projects[0]?._id ?? "");
  const headings = useRef<Record<string, HTMLHeadingElement | null>>({});
  const focusAfterSelect = useRef(false);
  const [emailProject, setEmailProject] = useState<Project | null>(null);

  const industries = useMemo(
    () => INDUSTRY_ORDER.filter((i) => projects.some((p) => p.industry === i)),
    [projects]
  );

  const pool =
    industry === "all"
      ? projects
      : projects.filter((p) => p.industry === industry);
  const visibleIds = new Set(pool.map((p) => p._id));

  // Deep link: ?project=slug#work
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("project");
    const match = projects.find((p) => p.slug === slug);
    if (match) setSelectedId(match._id);
  }, [projects]);

  const focusPanel = (id: string) => {
    const heading = headings.current[id];
    if (!heading) return;
    heading.focus({ preventScroll: true });
    heading.closest("article")?.scrollIntoView({
      block: "nearest",
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  // After a user selection has rendered, move focus to the new panel's heading.
  useEffect(() => {
    if (!focusAfterSelect.current) return;
    focusAfterSelect.current = false;
    focusPanel(selectedId);
  }, [selectedId]);

  const select = (project: Project) => {
    const url = new URL(window.location.href);
    url.searchParams.set("project", project.slug);
    url.hash = "work";
    window.history.replaceState(null, "", url);

    if (project._id === selectedId) {
      focusPanel(project._id);
    } else {
      focusAfterSelect.current = true;
      setSelectedId(project._id);
    }
  };

  const changeIndustry = (next: "all" | Industry) => {
    setIndustry(next);
    const nextPool =
      next === "all" ? projects : projects.filter((p) => p.industry === next);
    // If the open case study just got filtered out, show the first one that's left.
    if (!nextPool.some((p) => p._id === selectedId) && nextPool[0]) {
      setSelectedId(nextPool[0]._id);
    }
  };

  if (projects.length === 0) return <p>Projects are on the way.</p>;

  return (
    <div className="work-browser">
      {industries.length > 1 && (
        <div
          className="work-filters"
          role="group"
          aria-label="Filter projects by industry"
        >
          {(["all", ...industries] as const).map((key) => {
            const Icon = key === "all" ? BsGridFill : INDUSTRY_ICONS[key];
            return (
              <button
                key={key}
                type="button"
                className="chip button-surface"
                aria-pressed={industry === key}
                onClick={() => changeIndustry(key)}
              >
                <Icon aria-hidden="true" focusable="false" />
                {key === "all" ? "All" : INDUSTRY_LABELS[key]}
              </button>
            );
          })}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {pool.length} {pool.length === 1 ? "project" : "projects"} shown
      </p>

      <ul className="work-grid" role="list">
        {projects.map((project) => (
          <ProjectCard
            key={project._id}
            project={project}
            selected={project._id === selectedId}
            hidden={!visibleIds.has(project._id)}
            onSelect={select}
          />
        ))}
      </ul>

      {/* Every case study stays in the HTML (good for SEO); only the selected one is visible. */}
      {projects.map((p) => (
        <article
          key={p._id}
          id={`case-${p._id}`}
          className="case-study glass-inner-card"
          aria-labelledby={`case-title-${p._id}`}
          hidden={p._id !== selectedId}
        >
          {p.period && <p className="case-study__date">{p.period}</p>}

          <h3
            id={`case-title-${p._id}`}
            className="case-study__title"
            tabIndex={-1}
            ref={(el) => {
              headings.current[p._id] = el;
            }}
          >
            {p.title}
          </h3>

          {p.desc && <p className="case-study__summary">{p.desc}</p>}

          {p.highlights && p.highlights.length > 0 && (
            <ul className="case-study__highlights">
              {p.highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}

          {p.keyDeliverable && (
            <div className="key-deliverable-note">
              <strong>Key Deliverable:</strong> {p.keyDeliverable}
            </div>
          )}

          {((p.emailTemplates && p.emailTemplates.length > 0) ||
            p.demo ||
            p.code) && (
            <div className="case-study__links">
              {p.emailTemplates && p.emailTemplates.length > 0 && (
                <button
                  type="button"
                  className="button-surface glass-button"
                  onClick={() => setEmailProject(p)}
                >
                  <BsEnvelope aria-hidden="true" focusable="false" />
                  Preview E-mails
                </button>
              )}
              {p.demo && (
                <a
                  href={p.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="button-surface glass-button"
                >
                  <BsBoxArrowUpRight aria-hidden="true" focusable="false" />
                  View Live Site
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {p.code && (
                <a
                  href={p.code}
                  target="_blank"
                  rel="noreferrer"
                  className="button-surface glass-button"
                >
                  <BsCodeSlash aria-hidden="true" focusable="false" />
                  View Code
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          )}
        </article>
      ))}

      {emailProject && emailProject.emailTemplates && (
        <EmailPreview
          title={emailProject.title}
          slug={emailProject.slug}
          templates={emailProject.emailTemplates}
          onClose={() => setEmailProject(null)}
        />
      )}
    </div>
  );
};

export default WorkBrowser;
