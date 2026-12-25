"use client";

import dynamic from "next/dynamic";
import type { StoryProject } from "./ProjectStory";

const ProjectStory = dynamic(() => import("./ProjectStory"), { ssr: false });

export function ProjectStoryLoader({ projects }: { projects: StoryProject[] }) {
  return <ProjectStory projects={projects} />;
}
