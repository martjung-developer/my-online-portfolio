export function SectionHeading({ label, title, accent }: { label: string; title: string; accent: string }) {
  return <div className="section-heading"><p className="eyebrow">{label}</p><h2>{title} <em>{accent}</em></h2></div>;
}
