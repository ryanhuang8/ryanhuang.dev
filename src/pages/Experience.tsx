import Header from "../components/Header";
import Footer from "../components/Footer";
import Resume from "../files/Ryan Huang Resume 2025.pdf";
import { usePageMeta } from "../utils/usePageMeta";

function Experience() {
  usePageMeta("Experience", "Ryan Huang's resume.");
  return (
    <div className="page">
      <Header />
      <main className="column">
        <h1 className="page__title">Experience</h1>
        <p className="lead">
          Full history is on my{" "}
          <a href={Resume} target="_blank" rel="noreferrer">
            resume
          </a>
          .
        </p>
      </main>
      <Footer />
    </div>
  );
}

export default Experience;
