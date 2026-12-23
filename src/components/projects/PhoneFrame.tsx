import Image from "next/image";
import type { Project } from "@/data/projects";
import { Icon } from "@/components/ui/Icon";
import { ProjectScreenshot } from "./ProjectScreenshot";

export function PhoneFrame({ project, screenIndex = 0, priority = false, children }: {
  project: Project;
  screenIndex?: number;
  priority?: boolean;
  children?: React.ReactNode;
}) {
  const screenshot = project.screenshots[screenIndex];
  return <div className="phone-frame">
    <div className="phone-screen">
      {children ?? (screenshot
        ? <ProjectScreenshot src={screenshot} title={project.title} priority={priority} />
        : <div className="phone-placeholder"><Icon name="code" size={30} /><strong>{project.title}</strong></div>)}
    </div>
    <Image className="phone-template" src="/templates/phone-template.png" alt="" fill priority={priority}
      loading={priority ? "eager" : undefined} sizes="(max-width: 600px) 220px, 280px" />
  </div>;
}
