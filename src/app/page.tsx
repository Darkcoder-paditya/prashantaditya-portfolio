import { CopyEmail } from "@/components/CopyEmail";
import { LiveSystem } from "@/components/LiveSystem";
import { runBurst, type Call } from "@/lib/burst";
import { profile } from "@/lib/profile";

const SIFT = "https://github.com/prashant-aditya/Sift";
const SIFT_FIX = `${SIFT}/commit/f15a0107ee52cc3af64d7b10f5271333517ea969`;

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Software Engineer",
  worksFor: { "@type": "Organization", name: "GSPANN Technologies" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Indian Institute of Technology (BHU) Varanasi" },
  email: `mailto:${profile.email}`,
  sameAs: [profile.linkedin, profile.github],
};

const Bar = ({ label, value, share }: { label: string; value: string; share: number }) => (
  <div className="bar">
    <span>{label}</span>
    <b>{value}</b>
    <i style={{ width: `${share}%` }} />
  </div>
);

export default async function Page() {
  // A real run, made while the page is built, so the reactor shows a result before any script loads.
  const calls: Call[] = [];
  await runBurst("down", (call) => calls.push(call));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <a className="skip" href="#work">Skip to my work</a>
      <header>
        <nav aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
        </nav>
        <nav aria-label="Profiles">
          <a href={profile.github}>GitHub</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <a className="button solid" href={`mailto:${profile.email}`}>Email me</a>
        </nav>
      </header>

      <main>
        <div className="hero">
          <svg className="wires" viewBox="0 0 1440 700" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 26H420L560 170M0 674H420L560 530M1440 26H1020L880 170M1440 674H1020L880 530" />
          </svg>
          <div className="intro">
            <h1>{profile.name}</h1>
            <p className="role">Software engineer (SDE) at GSPANN<br />IIT (BHU) Varanasi, 2024</p>
            <p className="headline">{profile.headline}</p>
            <p className="proof"><b>About half the time, a third of the cost.</b> That's what one AI task at work takes since I deleted the layers that didn't help.</p>
            <p className="links"><a className="button solid" href="#work">Read how</a></p>
          </div>
          <LiveSystem first={{ fault: "down", calls }} />
        </div>

        <section id="work" className="band">
          <h2>Work at GSPANN</h2>
          <p className="lead">Backend and AI systems since June 2024. Promoted to Software Engineer in April 2026.</p>

          <article className="story">
            <div>
              <h3>The best change I shipped was a deletion</h3>
              <p>On my own, I built a service that checks generated product copy against each brand's rules and corrects it. An earlier version had more layers.</p>
              <p>So I measured what each layer added. The ones that didn't earn their place got deleted.</p>
              <p><b>The trade-off:</b> every layer I deleted was also one more chance to catch a mistake. What guards the result now is plain code, which makes the final checks, and 765 tests across the service. It had four production releases in 2026.</p>
              <p className="stack">Python, multi-model judging</p>
            </div>
            <div className="panel">
              <h4>Correcting one product description</h4>
              <Bar label="Time, before" value="100%" share={100} />
              <Bar label="Time, after" value="about half" share={50} />
              <Bar label="Cost, before" value="100%" share={100} />
              <Bar label="Cost, after" value="about a third" share={33.3} />
            </div>
          </article>

          <h4 className="flow-title">What's left</h4>
          <ol className="flow">
            <li className="node">Product copy<small>and that brand's rules</small></li>
            <li className="node many">Several models judge it<small>in parallel</small></li>
            <li className="node">Another picks the best rewrite<small>without seeing which model wrote it</small></li>
            <li className="node hot">Plain code has the last word<small>and makes the final checks</small></li>
          </ol>

          <div className="stories">
            <article>
              <h3>Find the call that cost you</h3>
              <p>When an AI answer is slow or expensive, someone has to know which step did it. I built tracing for a large content platform that follows every model call across five SDKs, with the tokens and cost of each step.</p>
              <p className="stack">Python, LLM observability</p>
            </article>
            <article>
              <h3>Stop waiting in line</h3>
              <p>I worked on a retrieval platform that answers more than 10,000 queries a day. Running its searches in parallel, not one after another, helped cut response time by 91.7%. That's 12x faster.</p>
              <p className="stack">Python, FastAPI, RAG</p>
            </article>
            <article>
              <h3>Get slow work out of the way</h3>
              <p>On a platform shared by many customers, I built async services that hand slow jobs to a queue. Throughput went up 30%.</p>
              <p className="stack">Celery, Redis, PostgreSQL, MongoDB, Docker, AWS</p>
            </article>
          </div>
        </section>

        <section id="decide" className="band">
          <h2>How I decide</h2>
          <dl className="rules">
            <div>
              <dt>Numbers end the argument</dt>
              <dd>Traces, costs and replays of real runs settle a design debate. Opinions don't, including mine.</dd>
            </div>
            <div>
              <dt>Code gets the last word</dt>
              <dd>A model can propose anything. Whether it goes through is up to plain code, which I can read, test and trust to do the same thing twice.</dd>
            </div>
            <div>
              <dt>AI writes with me, not for me</dt>
              <dd>I use Claude Code heavily, with my own hooks, skills and review agents to check its work.</dd>
            </div>
          </dl>
        </section>

        <section id="projects" className="band">
          <h2>Projects</h2>
          <article className="project">
            <div>
              <h3>Sift, a research engine you host yourself</h3>
              <p>Ask a question and it searches five sources at the same time, then writes an answer with numbered citations you can check.</p>
              <p><b>The bug worth telling:</b> two people asking at the same moment could corrupt the one connection their results came back on. Every question after that failed until a restart. Now results are read through a pool, so no two questions use the same connection at once, and a test fails if the shared one ever comes back.</p>
              <p className="stack">Python, FastAPI, Celery, Redis, PostgreSQL, ChromaDB, Next.js</p>
              <p className="links">
                <a className="button" href={SIFT_FIX}>Read the fix</a>
                <a className="button" href={SIFT}>See the code</a>
              </p>
            </div>
            <div className="fix">
              <div className="panel">
                <h4>Before</h4>
                <div className="pipes shared">
                  <span className="node">Question 1</span>
                  <span className="node">Question 2</span>
                  <span className="node bad">One shared connection</span>
                </div>
              </div>
              <div className="panel">
                <h4>After</h4>
                <div className="pipes">
                  <span className="node">Question 1</span>
                  <span className="node hot">Pooled connection</span>
                  <span className="node">Question 2</span>
                  <span className="node hot">Pooled connection</span>
                </div>
              </div>
            </div>
          </article>
          <div className="project">
            <article>
              <h3>AquaGeo Insights, water quality on a live map</h3>
              <p>A 2023 departmental project at IIT (BHU). It took in more than 50,000 readings from 15 or more sensor stations and checked them on the way in, which cut bad readings by 25%.</p>
              <p className="stack">Python, Flask, PostgreSQL, Plotly, Leaflet</p>
            </article>
            <aside>
              <h3>The rest, briefly</h3>
              <ul>
                <li>B.Tech in Information Technology, IIT (BHU) Varanasi, 2024</li>
                <li>Star of the Quarter at GSPANN, 2025</li>
                <li>Knight on LeetCode, peak rating 1914</li>
              </ul>
            </aside>
          </div>
        </section>

        <section id="contact" className="band">
          <h2>Got a system that's slow, fragile or expensive?</h2>
          <p className="lead">I'd like to hear about it.</p>
          <a className="email" href={`mailto:${profile.email}`}>{profile.email}</a>
          <p className="links">
            <CopyEmail email={profile.email} />
            <a className="button" href={profile.linkedin}>LinkedIn</a>
            <a className="button" href={profile.github}>GitHub</a>
          </p>
        </section>
      </main>
    </>
  );
}
