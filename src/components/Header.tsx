import { Link, NavLink } from "react-router-dom";
import { useTheme } from "./ThemeContext";

const items = [
  { to: "/", num: "1.0", label: "Index" },
  { to: "/research", num: "2.0", label: "Research" },
  { to: "/blogs", num: "3.0", label: "Writing" },
];

export default function Header({ brand = true }: { brand?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="header">
      {brand && (
        <Link className="header__brand" to="/">
          Ryan Huang
        </Link>
      )}
      <nav className="nav" aria-label="Primary">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) => `nav__item${isActive ? " is-active" : ""}`}
          >
            <span className="nav__num">{item.num}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <button
        className="mode"
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      >
        <span>Mode</span>
        <span aria-hidden="true">&#9680;</span>
      </button>
    </header>
  );
}
