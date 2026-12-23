import Image from "next/image";
import { techLogos } from "@/data/skills";

export function TechLogo({ name, size = 20, alt = "" }: { name: string; size?: number; alt?: string }) {
  const file = techLogos[name];
  if (!file) return null;
  return <Image src={`/images/logos/tech-stack/${file}`} alt={alt} width={size} height={size}
    sizes={`${size}px`} className="tech-logo-image" />;
}

export function TechChip({ name }: { name: string }) {
  return <span className="tech-chip"><TechLogo name={name} />{name}</span>;
}
