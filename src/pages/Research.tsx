import { Fragment, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePageMeta } from "../utils/usePageMeta";
import { categories, CategoryId, links, Paper, posters, publications } from "../data/content";

function Authors({ names }: { names: string }) {
  const list = names.split(", ");
  return (
    <>
      {list.map((name, i) => (
        <Fragment key={name}>
          {i > 0 && ", "}
          {/Ryan.*Huang/.test(name) ? <span className="me">{name}</span> : name}
        </Fragment>
      ))}
    </>
  );
}

function PaperRow({ paper }: { paper: Paper }) {
  return (
    <a className="paper" href={paper.link} target="_blank" rel="noreferrer">
      <span className="paper__main">
        <span className="paper__title">{paper.title}</span>
        <span className="paper__authors">
          <Authors names={paper.authors} />
        </span>
        <span className="paper__venue">{paper.venue}</span>
      </span>
      <svg className="arrow" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M5 11L11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </a>
  );
}

function Group({ title, papers }: { title: string; papers: Paper[] }) {
  if (papers.length === 0) return null;
  return (
    <div className="group">
      <h3 className="group__head">
        {title}
        <span className="group__count">{String(papers.length).padStart(2, "0")}</span>
      </h3>
      {papers.map((p) => (
        <PaperRow key={p.title} paper={p} />
      ))}
    </div>
  );
}

function Research() {
  usePageMeta(
    "Research",
    "Published research and posters by Ryan Huang in computer vision, graphics, and NLP at Brown University."
  );
  const [active, setActive] = useState<CategoryId | null>(null);
  const visible = (list: Paper[]) => (active ? list.filter((p) => p.category === active) : list);

  return (
    <div className="page">
      <Header />
      <main className="column">
        <p className="eyebrow">2.0</p>
        <h1 className="page__title">Research</h1>
        <p className="lead">
          Work spanning computer vision and graphics, language models, and an earlier stretch of
          experimental biology. Full list on{" "}
          <a href={links.scholar} target="_blank" rel="noreferrer">
            Google Scholar
          </a>
          .
        </p>

        <div className="chips" role="group" aria-label="Filter by category">
          <button type="button" aria-pressed={active === null} onClick={() => setActive(null)}>
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={active === c.id}
              onClick={() => setActive((cur) => (cur === c.id ? null : c.id))}
            >
              {c.label}
            </button>
          ))}
        </div>

        {categories.map((c) =>
          active && active !== c.id ? null : (
            <Group
              key={c.id}
              title={c.label}
              papers={publications.filter((p) => p.category === c.id)}
            />
          )
        )}
        <Group title="Posters" papers={visible(posters)} />
      </main>
      <Footer />
    </div>
  );
}

export default Research;
