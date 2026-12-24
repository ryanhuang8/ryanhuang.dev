import AsciiSkyline from "../components/AsciiSkyline";
import { useTheme } from "../components/ThemeContext";
import { usePageMeta } from "../utils/usePageMeta";
import { links, publications } from "../data/content";

const contact = [
  { label: "X", href: links.x },
  { label: "LinkedIn", href: links.linkedin },
  { label: "GitHub", href: links.github },
  { label: "Scholar", href: links.scholar },
];

const iconProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function MoonIcon() {
  return (
    <svg {...iconProps}>
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function Start() {
  usePageMeta();
  const { theme, toggleTheme } = useTheme();

  const featured = publications.filter((p) => p.featured);

  return (
    <div className="page">
      <main className="wrap">
        <header className="top">
          <h1 className="name">Ryan Huang</h1>
          <button
            className="quiet theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <MoonIcon /> : <SunIcon />}
          </button>
        </header>

        <ul className="list">
          <li>Interested in healthcare, software engineering, &amp; AI agents</li>
          <li>Accepted to Brown med school @ 17 (Brown PLME)</li>
          <li>Prev: Google, Apple, &amp; Amazon Robotics</li>
        </ul>

        <h2 className="label">Selected research</h2>
        <ul className="list">
          {featured.map((p) => (
            <li key={p.link}>
              <a href={p.link} target="_blank" rel="noreferrer">
                {p.title}
              </a>{" "}
              <span className="dim">{p.short}</span>
            </li>
          ))}
        </ul>

        <hr />

        <nav className="contact" aria-label="Contact">
          <span>ryan_y_huang[at]brown[dot]edu</span>
          <span className="contact__links">
            {contact.map((c) => (
              <a key={c.label} href={c.href} target="_blank" rel="noreferrer">
                {c.label}
              </a>
            ))}
          </span>
        </nav>
      </main>
      <footer className="garden">
        <AsciiSkyline />
        <span className="garden__copy">© {new Date().getFullYear()} Ryan Huang</span>
      </footer>
    </div>
  );
}

export default Start;
