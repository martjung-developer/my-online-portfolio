import { figmaProjects, makeupBrands } from "@/data/figma";
import { projects } from "@/data/projects";
import { aboutContent, highlightLabels, site } from "@/data/site";
import { ThemedLanyard } from "@/components/lanyard/ThemedLanyard";
import CountUp from "@/components/ui/CountUp";
import ScrollReveal from "@/components/ui/ScrollReveal";

type StatItem = {
  label: string;
  value: number;
  sublabel?: string;
};

const uniquePlatforms = new Set(
  projects.flatMap((project) =>
    project.platforms.map((platform) => platform.replace(/\s*\(.*?\)\s*/g, "").trim())
  )
);

const stats: readonly StatItem[] = [
  {
    label: highlightLabels.projects,
    value: projects.length,
  },
  {
    label: highlightLabels.technologies,
    value: new Set(projects.flatMap((project) => [...project.stack])).size,
  },
  {
    label: highlightLabels.platforms,
    value: uniquePlatforms.size,
  },
  {
    label: highlightLabels.figmaDesigns,
    value: figmaProjects.length + makeupBrands.length,
    sublabel: `${figmaProjects.length} + ${makeupBrands.length}`,
  },
];

export function About() {
  return (
    <section id="about" className="section shell divided matrix-section">
      <div className="about-grid">
        <div className="about-copy relative isolate">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-8 -left-10 -right-4 -z-10"
            style={{
              background:
                "radial-gradient(ellipse at 42% 50%, color-mix(in srgb, var(--bg) 84%, transparent) 0%, color-mix(in srgb, var(--bg) 52%, transparent) 48%, transparent 78%)",
            }}
          />

          <div className="section-heading">
            <p className="eyebrow">{site.sections.about.label}</p>
            <h2
              className="text-balance lg:whitespace-nowrap"
              style={{ fontSize: "clamp(2.1rem, 3.85vw, 3.35rem)", lineHeight: 1.08 }}
            >
              <span className="whitespace-nowrap">A little</span>{" "}
              <span className="whitespace-nowrap">
                about <em>{site.sections.about.accent}</em>
              </span>
            </h2>
          </div>

          <div className="mt-6 flex max-w-[60ch] flex-col gap-4">
            {aboutContent.beats.map((beat, index) => (
              <ScrollReveal
                key={index}
                as="p"
                mode="enter"
                splitBy="words"
                baseRotation={0}
                baseOpacity={0.28}
                blurStrength={2}
                duration={0.38}
                stagger={0.015}
                delay={index * 0.08}
                containerClassName="m-0"
                textClassName="text-[clamp(1rem,1.2vw,1.125rem)] font-normal leading-[1.68] tracking-[-0.015em] text-[var(--text)] [text-wrap:pretty]"
              >
                {beat}
              </ScrollReveal>
            ))}
          </div>

          <dl className="mt-8 grid grid-cols-2 border-y border-[var(--line)] lg:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={[
                  "flex flex-col justify-start py-4 lg:py-5",
                  index < 2 ? "border-b border-[var(--line)] lg:border-b-0" : "",
                  index % 2 === 0 ? "border-r border-[var(--line)] pr-4" : "pl-4",
                  index < 3 ? "lg:border-r lg:border-[var(--line)]" : "lg:border-r-0",
                  index === 0 ? "lg:pl-0 lg:pr-4" : index === 3 ? "lg:pl-4 lg:pr-0" : "lg:px-4",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <dt className="order-2 mt-1.5 flex flex-col text-[12px] font-medium leading-[1.35] text-[var(--muted)] [text-wrap:balance] sm:text-[13px]">
                  <span>{stat.label}</span>
                  {stat.sublabel ? (
                    <span className="mt-1 text-[11px] font-medium leading-none tracking-[0.02em] text-[var(--muted)] tabular-nums opacity-75">
                      {stat.sublabel}
                    </span>
                  ) : null}
                </dt>
                <dd className="order-1 m-0 flex flex-col">
                  <span className="text-[clamp(2rem,2.9vw,2.75rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--text)] tabular-nums">
                    <CountUp from={0} to={stat.value} duration={1.1} />
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lanyard-stage">
          <ThemedLanyard />
        </div>
      </div>
    </section>
  );
}