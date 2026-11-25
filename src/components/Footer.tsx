import { links } from "../data/content";

const items = [
  { label: "GitHub", href: links.github },
  { label: "LinkedIn", href: links.linkedin },
  { label: "X (Twitter)", href: links.x },
  { label: "Email", href: links.email },
];

export default function Footer() {
  return (
    <footer className="footer">
      <span className="footer__mark">© {new Date().getFullYear()} Ryan Huang</span>
      <div className="footer__links">
        {items.map((item) => (
          <a key={item.label} href={item.href} target="_blank" rel="noreferrer">
            {item.label}
          </a>
        ))}
      </div>
    </footer>
  );
}
