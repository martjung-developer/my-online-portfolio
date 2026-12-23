import { site } from "@/data/site";

export function Footer() {
  return <footer className="footer matrix-section">
    <div className="shell">
      <div className="footer-links"><span>{site.ui.footer}</span><a href="#top">{site.ui.backTop} ↑</a></div>
      <div className="wordmark" aria-hidden="true">{site.wordmark}</div>
    </div>
  </footer>;
}
