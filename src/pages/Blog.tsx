import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePageMeta } from "../utils/usePageMeta";
import { links } from "../data/content";

function Blog() {
  usePageMeta("Writing", "Technical blog posts and documentation by Ryan Huang.");
  return (
    <div className="page">
      <Header />
      <main className="column">
        <p className="eyebrow">3.0</p>
        <h1 className="page__title">Writing</h1>
        <p className="status">
          Nothing published yet. I’m working on my first post. In the meantime, you can find my
          code on{" "}
          <a href={links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>{" "}
          or read my <Link to="/research">research</Link>.
        </p>
      </main>
      <Footer />
    </div>
  );
}

export default Blog;
