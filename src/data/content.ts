import memoTech from "../images/memotech.jpeg";
import askEcho from "../images/AskEcho2.webp";
import sacredSteve from "../images/SacredSteve.webp";
import medChat from "../images/MedChat.png";
import pathPerfect from "../images/pathperfect.webp";
import gan from "../images/3dgan.png";
import PLMESRA from "../files/SRA Poster Ryan Huang.pdf";
import BURISE from "../files/BU_RISE_Poster2021.pptx.pdf";

export const links = {
  github: "https://github.com/ryanhuang8",
  linkedin: "https://www.linkedin.com/in/ryanyukihuang/",
  x: "https://x.com/ryanyhuang",
  email: "mailto:ryan_y_huang@brown.edu",
  scholar: "https://scholar.google.com/citations?user=hvXdB_QAAAAJ&hl=en",
};

export interface Project {
  name: string;
  award?: string;
  description: string;
  image: string;
  tech: string[];
  links: { label: string; href: string }[];
}

export const projects: Project[] = [
  {
    name: "MemoTech",
    award: "Hack@Brown 2024 Winner",
    description: "Helping students memorize flashcards with feedback from LLMs.",
    image: memoTech,
    tech: ["TypeScript", "Flask", "MongoDB"],
    links: [
      { label: "Live", href: "https://bonono.netlify.app/" },
      { label: "GitHub", href: "https://github.com/ryanhuang8/memotech" },
      { label: "Devpost", href: "https://devpost.com/software/memotech-yfacpb" },
    ],
  },
  {
    name: "AskEcho",
    award: "ElevenLabs Hackathon 2025 Winner",
    description: "Learn anything on your screen with an ElevenLabs conversational AI agent.",
    image: askEcho,
    tech: ["TypeScript", "FastAPI", "n8n"],
    links: [],
  },
  {
    name: "Sacred Steve",
    description: "Interactive 3D scene of Minecraft Steve in a holy cathedral, lit with crepuscular rays.",
    image: sacredSteve,
    tech: ["JavaScript", "Three.js"],
    links: [
      { label: "Live", href: "https://sacredsteve.netlify.app/" },
      { label: "GitHub", href: "https://github.com/ryanhuang8/SacredSteve" },
    ],
  },
  {
    name: "MedChat",
    description: "Doctor–patient app with checklist and chat functionality.",
    image: medChat,
    tech: ["Flutter", "Dart", "Firebase"],
    links: [{ label: "GitHub", href: "https://github.com/ryanhuang8/MedChat" }],
  },
  {
    name: "PathPerfect",
    description: "Plans a scenic, round jogging path from your preferred distance.",
    image: pathPerfect,
    tech: ["JavaScript", "MongoDB"],
    links: [
      { label: "GitHub", href: "https://github.com/Eric-04/PathPerfect" },
      { label: "Devpost", href: "https://devpost.com/software/pathperfect" },
    ],
  },
  {
    name: "Shape 3DGAN",
    description: "A GAN trained to generate spheres following a given distribution of radii.",
    image: gan,
    tech: ["Python", "Jupyter"],
    links: [{ label: "GitHub", href: "https://github.com/ryanhuang8/Shape_3DGAN" }],
  },
];

export type CategoryId = "cv" | "nlp" | "experimental";

export const categories: { id: CategoryId; label: string }[] = [
  { id: "cv", label: "Computer Vision & Graphics" },
  { id: "nlp", label: "Natural Language Processing" },
  { id: "experimental", label: "Experimental" },
];

export interface Paper {
  title: string;
  authors: string;
  venue: string;
  short: string;
  link: string;
  category: CategoryId;
  featured?: boolean;
}

export const publications: Paper[] = [
  {
    title: "ParSEL: Parameterized Shape Editing with Language",
    authors: "Aditya Ganeshan, Ryan Y. Huang, Xianghao Xu, R. Kenny Jones, Daniel Ritchie",
    venue: "ACM Transactions on Graphics (SIGGRAPH Asia 2024)",
    short: "SIGGRAPH Asia",
    link: "https://dl.acm.org/doi/10.1145/3687922",
    category: "cv",
    featured: true,
  },
  {
    title: "Generative modeling of biological shapes and images using a probabilistic α-shape sampler",
    authors: "Emily Winn-Nuñez, Hadley Witt, Dhananjay Bhaskar, Ryan Huang, Jonathan Reichner, Ian Wong, Lorin Crawford",
    venue: "bioRxiv preprint",
    short: "bioRxiv",
    link: "https://doi.org/10.1101/2024.01.09.574919",
    category: "cv",
    featured: true,
  },
  {
    title: "Quantitative circular flow immunoassays with trained object recognition to detect antibodies to SARS-CoV-2 membrane glycoprotein",
    authors: "Ryan Yuki Huang, Deron Raymond Herr",
    venue: "Biochemical and Biophysical Research Communications",
    short: "BBRC",
    link: "https://doi.org/10.1016/j.bbrc.2021.05.073",
    category: "cv",
  },
  {
    title: "CafeLLM: Context-Aware Fine-Grained Semantic Clustering using Large Language Models",
    authors: "Ryan Yuki Huang, Colin Small",
    venue: "Springer LNCS (GLOW @ IJCAI 2024) · Best Paper Runner-Up",
    short: "IJCAI GLOW",
    link: "https://link.springer.com/chapter/10.1007/978-981-97-6125-8_6",
    category: "nlp",
    featured: true,
  },
  {
    title: "Ribotyping Staphylococcus epidermidis Using Probabilistic Sequence Analysis and Levenshtein Distance Algorithm",
    authors: "Ryan Yuki Huang, Chengye Zhang, Han Liang Lim",
    venue: "Current Microbiology",
    short: "Curr. Microbiol.",
    link: "https://link.springer.com/article/10.1007/s00284-024-04057-1",
    category: "experimental",
  },
  {
    title: "Thoughtful Application of Artificial Intelligence Technique Improves Diagnostic Accuracy and Supportive Clinical Decision-Making",
    authors: "Joshua Woo, Andrew Yang, Ryan Huang, Prem Ramkumar",
    venue: "Arthroscopy: The Journal of Arthroscopic & Related Surgery",
    short: "Arthroscopy",
    link: "https://doi.org/10.1016/j.arthro.2024.12.009",
    category: "experimental",
    featured: true,
  },
  {
    title: "Mass Spectrometry Analysis of the Human Brain Sphingolipidome",
    authors: "Xin Ying Chua, Ryan Huang, Deron Herr, Mitchell KP Lai, Markus R Wenk, Federico Torta",
    venue: "Alzheimer’s Disease: Methods and Protocols",
    short: "Methods Mol. Biol.",
    link: "https://doi.org/10.1007/978-1-0716-2655-9_12",
    category: "experimental",
  },
  {
    title: "The Gut-Skin Microbiota Axis and Its Role in Diabetic Wound Healing—A Review Based on Current Literature",
    authors: "Patel Bharati Kadamb, Kadamb Haribhai Patel, Ryan Yuki Huang, Chuen Neng Lee, Shabbir M. Moochhala",
    venue: "International Journal of Molecular Sciences",
    short: "IJMS",
    link: "https://doi.org/10.3390/ijms23042375",
    category: "experimental",
  },
  {
    title: "Metabolomic Analysis of Skin Malodor-Associated Compounds and Structure-based Prediction of Acetolactate Synthase Selective Sulfonylurea Inhibitors",
    authors: "Ryan Yuki Huang",
    venue: "Research Square preprint",
    short: "Research Square",
    link: "https://doi.org/10.21203/rs.3.rs-1193756/v1",
    category: "experimental",
  },
  {
    title: "Circulating Antibodies to Skin Bacteria Detected by Serological Lateral Flow Immunoassays Differentially Correlated With Bacterial Abundance",
    authors: "Ryan Yuki Huang, Chuen Neng Lee, Shabbir Moochhala",
    venue: "Frontiers in Microbiology",
    short: "Front. Microbiol.",
    link: "https://doi.org/10.3389/fmicb.2021.709562",
    category: "experimental",
  },
  {
    title: "Manipulation of Alcohol and Short-Chain Fatty Acids in the Metabolome of Commensal and Virulent Klebsiella pneumoniae by Linolenic Acid",
    authors: "Ryan Yuki Huang, Deron Raymond Herr, Shabbir Moochhala",
    venue: "Microorganisms",
    short: "Microorganisms",
    link: "https://doi.org/10.3390/microorganisms8050773",
    category: "experimental",
  },
];

export const posters: Paper[] = [
  {
    title: "A Topology-Based Machine Learning Framework for Breast Cancer Subtype Classification in Histology Images",
    authors: "Ryan Yuki Huang, Lorin Crawford",
    venue: "Poster · PLME Symposium",
    short: "Poster",
    link: PLMESRA,
    category: "cv",
  },
  {
    title: "The Effects of Urbanization on Soil Microbiomes: An Analysis on Mycorrhizal Fungi Biology using Genome-Scale Metabolic Modelling",
    authors: "Ryan Yuki Huang, Kathryn Atherton, Jennifer Bhatnagar",
    venue: "Poster · BU Poster Symposium",
    short: "Poster",
    link: BURISE,
    category: "experimental",
  },
];
