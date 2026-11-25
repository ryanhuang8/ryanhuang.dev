import { lazy, ReactNode, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTheme } from "../components/ThemeContext";
import { usePageMeta } from "../utils/usePageMeta";
import { Project, projects, publications } from "../data/content";

const Organism = lazy(() => import("../components/Organism"));

type BioLength = "default" | "long";

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg className="arrow" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      {up ? (
        <path d="M5 11L11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      ) : (
        <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
      )}
    </svg>
  );
}

function SectionLabel({ num, children }: { num: string; children: ReactNode }) {
  return (
    <h2 className="label">
      <span className="label__num">{num}</span>
      {children}
    </h2>
  );
}

function Start() {
  const { theme } = useTheme();
  usePageMeta();
  const [bio, setBio] = useState<BioLength>("default");
  const [preview, setPreview] = useState<Project | null>(null);

  return (
    <div className="split">
      <div className="split__text">
        <Header brand={false} />

        <main className="home">
          <h1 className="home__name">Ryan Huang</h1>
          <p className="home__kicker">Computer Science · Brown University</p>

          <section className="block" aria-label="Biography">
            <div className="block__head">
              <SectionLabel num="1.1">Bio</SectionLabel>
              <div className="toggle" role="group" aria-label="Bio length">
                {(["default", "long"] as BioLength[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={bio === b}
                    onClick={() => setBio(b)}
                  >
                    {b === "default" ? "Default" : "Long"}
                  </button>
                ))}
              </div>
            </div>
            <div className="prose">
              <p>
                I study computer science at{" "}
                <a href="https://www.brown.edu/" target="_blank" rel="noreferrer">
                  Brown University
                </a>
                . I’m interested in software engineering and computer vision research.
              </p>
              <p>
                Recently I worked on{" "}
                <a href="https://dl.acm.org/doi/10.1145/3687922" target="_blank" rel="noreferrer">
                  ParSEL
                </a>
                , language-driven shape editing published at SIGGRAPH Asia 2024. I also like
                building things quickly, and a couple of them have won hackathons.
              </p>
              {bio === "long" && (
                <>
                  <p>
                    Before computer science, I came up through biology: metabolomics, microbiome,
                    and immunoassay work that turned into papers in microbiology and biochemistry
                    journals. That background still shapes the problems I find interesting, from
                    generative models of cell shapes to AI-assisted clinical diagnosis.
                  </p>
                  <p>
                    On the language side, I built CafeLLM, a method for fine-grained semantic
                    clustering with large language models, which received Best Paper Runner-Up at
                    the GLOW workshop at IJCAI 2024.
                  </p>
                </>
              )}
            </div>
          </section>

          <section className="block">
            <SectionLabel num="1.2">Projects</SectionLabel>
            <ul className="rows" onMouseLeave={() => setPreview(null)}>
              {projects.map((p) => {
                const href = p.links[0]?.href;
                const inner = (
                  <>
                    <span className="row__main">
                      <span className="row__title">{p.name}</span>
                      <span className="row__desc">{p.description}</span>
                    </span>
                    <span className="row__meta">
                      {p.award ? p.award.replace(/ Winner$/, "") : p.tech.slice(0, 2).join(" / ")}
                    </span>
                    {href ? <Arrow up /> : <span className="arrow-spacer" />}
                  </>
                );
                return (
                  <li key={p.name} onMouseEnter={() => setPreview(p)} onFocus={() => setPreview(p)}>
                    {href ? (
                      <a className="row" href={href} target="_blank" rel="noreferrer">
                        {inner}
                      </a>
                    ) : (
                      <div className="row" tabIndex={0}>
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="block">
            <div className="block__head">
              <SectionLabel num="1.3">Selected research</SectionLabel>
              <Link className="more" to="/research">
                All {publications.length} <Arrow />
              </Link>
            </div>
            <ul className="rows">
              {publications
                .filter((p) => p.featured)
                .map((p) => (
                  <li key={p.title}>
                    <a className="row" href={p.link} target="_blank" rel="noreferrer">
                      <span className="row__main">
                        <span className="row__title">{p.title}</span>
                      </span>
                      <span className="row__meta">{p.short}</span>
                      <Arrow up />
                    </a>
                  </li>
                ))}
            </ul>
          </section>

          <section className="block">
            <SectionLabel num="1.4">Writing</SectionLabel>
            <p className="note">
              First post in progress. <Link to="/blogs">See writing</Link>
            </p>
          </section>
        </main>

        <Footer />
      </div>

      <aside className="split__visual">
        <Suspense fallback={null}>
          <Organism theme={theme} />
        </Suspense>
        <figure className={`preview${preview ? " is-visible" : ""}`} aria-hidden="true">
          {preview && (
            <>
              <img src={preview.image} alt="" />
              <figcaption>
                <span>FIG. 02 — {preview.name}</span>
                <span>{preview.tech.join(" / ")}</span>
              </figcaption>
            </>
          )}
        </figure>
      </aside>
    </div>
  );
}

export default Start;
