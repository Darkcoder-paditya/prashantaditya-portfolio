// Every fact on the site lives here. The page renders it and /api/ask searches it.

export const profile = {
  name: "Prashant Aditya",
  role: "Software engineer building backend systems and generative AI",
  location: "Gurugram, India",
  email: "prashant.aditya.iitbhu@gmail.com",
  linkedin: "https://www.linkedin.com/in/prashant-aditya-48a9a6208",
  github: "https://github.com/Darkcoder-paditya",
  summary:
    "I build LLM systems in Python: retrieval, multi-model judging and agents, plus the tracing and tests that show whether they work.",
};

export const sections = [
  { id: "ask", label: "Ask" },
  { id: "work", label: "Work" },
  { id: "sift", label: "Sift" },
  { id: "skills", label: "Skills" },
  { id: "background", label: "Background" },
  { id: "contact", label: "Contact" },
];

export const systems = [
  {
    figure: "12x",
    unit: "faster",
    name: "RAG platform",
    text: "Serves more than 10,000 queries a day. Parallel retrieval, multi-query expansion and RAG-Fusion cut end-to-end latency by 91.7% and raised accuracy to 94.4%.",
    stack: "Python, FastAPI",
    keywords: "retrieval augmented generation faster speed latency performance optimise llm",
  },
  {
    figure: "765",
    unit: "tests",
    name: "Brand compliance service",
    text: "Checks generated product copy against each brand's own rules. Several models judge in parallel, another picks the best rewrite without seeing which model wrote it, and plain code makes the final checks. I built it alone, with four production releases in 2026. Removing layers that didn't help brought each correction down to about half the time and a third of the cost. The compliance work helped win an enterprise contract.",
    stack: "Python, FastAPI, LangChain, ChromaDB, spaCy",
    keywords: "llm judge evaluation testing faster cost cheaper client customer ownership",
  },
  {
    figure: "5",
    unit: "SDKs traced",
    name: "LLM observability",
    text: "Tracing for a large content platform. It follows every model call across five SDKs and records tokens and cost for each step.",
    stack: "Python",
    keywords: "monitoring logging tracing debugging cost tokens",
  },
  {
    figure: "60%",
    unit: "less manual work",
    name: "LLM agents",
    text: "Multi-step agents that took over data processing for three cross-functional teams, behind integrations secured with JWT and HMAC.",
    stack: "LangChain, OpenAI, Claude and Gemini APIs",
    keywords: "agentic automation workflow security authentication",
  },
  {
    figure: "30%",
    unit: "more throughput",
    name: "Multi-tenant SaaS backend",
    text: "Async services on a distributed task queue, containerised with Docker and hosted on AWS EC2 behind Nginx.",
    stack: "Celery, Redis, PostgreSQL, MongoDB",
    keywords: "distributed systems scale cloud devops async queue",
  },
  {
    figure: "3",
    unit: "sales channels",
    name: "SEO content pipeline",
    text: "Prompt chains that write descriptions, feature bullets, meta titles and keyword research for three e-commerce channels, with AI taxonomy matching to categorise products by each brand's rules.",
    stack: "Python, LLM APIs",
    keywords: "ecommerce marketing generation prompt engineering",
  },
];

export const roles = [
  { title: "Software Engineer", org: "GSPANN Technologies, Gurugram", dates: "Apr 2026 to now" },
  { title: "Associate Software Engineer", org: "GSPANN Technologies, Gurugram", dates: "Jun 2024 to Apr 2026" },
];

const siftRepo = "https://github.com/prashant-aditya/Sift";
const shots = "https://raw.githubusercontent.com/prashant-aditya/Sift/frontend/frontend/docs/screenshots";

export const sift = {
  intro:
    "Ask a question and Sift searches five sources in parallel, streams back an answer with numbered citations, and adds what it found to a knowledge graph.",
  sources: ["Web", "arXiv", "Hacker News", "Stack Overflow", "Wikipedia"],
  screenshot: `${shots}/03-research-complete-dark.png`,
  points: [
    { name: "Agents with hard limits", text: "In Deep research the model proposes each step and code decides whether it runs, within 8 steps and 150 seconds." },
    { name: "Hybrid retrieval", text: "BM25 and vector search together pick the passages the answer is written from." },
    { name: "Fallback on every model call", text: "If Gemini fails or stays silent for 8 seconds, a second model takes over." },
    { name: "Tracing built in", text: "In development, each request and background task records its prompts, tokens, timings and cost." },
  ],
  stack: "FastAPI, Celery, Redis, ChromaDB, PostgreSQL, Next.js, Docker",
  links: [
    { label: "Backend code", href: `${siftRepo}/tree/backend` },
    { label: "Frontend code", href: `${siftRepo}/tree/frontend` },
    { label: "Trace viewer code", href: `${siftRepo}/tree/traces-frontend` },
  ],
};

export const aquageo = {
  name: "AquaGeo Insights",
  meta: "IIT (BHU) departmental project, May to Jul 2023",
  text: "Water-quality monitoring for more than 15 sensor stations and 50,000 readings, with REST ingestion, Plotly dashboards and Leaflet maps. Automated validation cut erroneous readings by 25%.",
  stack: "Python, Flask, PostgreSQL",
};

export const skills = [
  { group: "Languages", items: ["Python", "C++", "Java", "TypeScript", "JavaScript", "SQL"] },
  { group: "Generative AI", items: ["RAG", "LLM agents", "Hybrid retrieval", "LLM evaluation", "Prompt engineering", "Embeddings", "Fine-tuning", "LangChain", "LlamaIndex", "PyTorch", "spaCy"] },
  { group: "Backend", items: ["FastAPI", "Flask", "Django", "Spring Boot", "Celery", "REST APIs", "Microservices", "Server-sent events", "React"] },
  { group: "Data and cloud", items: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "ChromaDB", "Pinecone", "AWS", "Docker", "Kubernetes", "GitHub Actions", "Nginx"] },
];

export const background = [
  { title: "IIT (BHU) Varanasi", text: "B.Tech in Information Technology, 2020 to 2024. CGPA 8.59 out of 10.", keywords: "education college university degree study studied school graduate gpa" },
  { title: "Star of the Quarter and Pat on the Back", text: "Two GSPANN awards in 2025, for technical leadership and delivery.", keywords: "award recognition achievement won" },
  { title: "LeetCode Knight", text: "Peak rating 1914, more than 1,200 problems solved. Ranked 918 of 30,000+ in Weekly Contest 360, about the top 3%.", keywords: "dsa algorithms data structures competitive programming coding contest" },
];

export type Fact = { title: string; text: string; section: string; keywords?: string };

export const facts: Fact[] = [
  { title: "About Prashant", text: profile.summary, section: "work", keywords: "who summary overview introduction yourself" },
  ...roles.map((r, i) => ({ title: `${r.title}, ${r.dates}`, text: r.org, section: "work", keywords: i === 0 ? "current job now company employer position work experience years" : "previous job company employer position experience years first" })),
  ...systems.map((s) => ({ title: `${s.name}: ${s.figure} ${s.unit}`, text: `${s.text} Built with ${s.stack}.`, section: "work", keywords: s.keywords })),
  { title: "Sift, a self-hosted research engine", text: `${sift.intro} Built with ${sift.stack}.`, section: "sift", keywords: "project side open source personal github" },
  { title: "Sift searches 5.6x faster in parallel", text: "Fanning five sources out at once took a search from 45 seconds to 8.", section: "sift", keywords: "speed latency performance celery concurrency" },
  ...sift.points.map((p) => ({ title: `Sift: ${p.name.toLowerCase()}`, text: p.text, section: "sift", keywords: "project" })),
  { title: aquageo.name, text: `${aquageo.meta}. ${aquageo.text} Built with ${aquageo.stack}.`, section: "sift", keywords: "project college" },
  ...skills.map((s) => ({ title: `Skills: ${s.group.toLowerCase()}`, text: `${s.items.join(", ")}.`, section: "skills", keywords: "tech stack technologies tools know" })),
  ...background.map((b) => ({ title: b.title, text: b.text, section: "background", keywords: b.keywords })),
  { title: "Contact", text: `Email ${profile.email}, or message me on LinkedIn.`, section: "contact", keywords: "reach hire talk message linkedin email connect" },
  { title: "Based in Gurugram, India", text: "Working on India Standard Time (UTC+5:30).", section: "contact", keywords: "location live city country timezone" },
];
