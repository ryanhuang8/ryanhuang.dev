import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import OscarImage from "../images/oscar.png";
import { usePageMeta } from "../utils/usePageMeta";

const sections = [
  { id: "introduction", title: "Introduction" },
  { id: "usage", title: "Usage" },
  { id: "examples", title: "Examples" },
  { id: "references", title: "References" },
];

function Oscar() {
  usePageMeta(
    "Brown Oscar Documentation",
    "Scripts and commands for using Brown University's OSCAR high performance computing cluster."
  );
  return (
    <div className="page">
      <Header />
      <main className="column article">
        <Link className="back" to="/blogs" aria-label="Back to writing">
          ←
        </Link>
        <p className="eyebrow">Computing</p>
        <h1 className="page__title">Brown Oscar Documentation</h1>
        <p className="lead">Scripts and code to run scripts and manage jobs in OSCAR.</p>

        <nav className="toc" aria-label="Contents">
          {sections.map((s, i) => (
            <a key={s.id} href={`#${s.id}`}>
              <span className="nav__num">{`${i + 1}.0`}</span>
              {s.title}
            </a>
          ))}
        </nav>

        <img className="article__image" src={OscarImage} alt="Oscar cluster logo" />

        <div className="prose">
          <h2 id="introduction">Introduction</h2>
          <p>
            <b>Oscar</b>, or Ocean State Center for Advanced Resources, is Brown University’s high
            performance computing cluster. This post collects resources and documentation for
            select tasks like SSH-ing in and training a deep learning model.
          </p>
          <h2 id="usage">Usage</h2>
          <h2 id="examples">Examples</h2>
          <h2 id="references">References</h2>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Oscar;
