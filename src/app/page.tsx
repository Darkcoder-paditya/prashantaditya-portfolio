import Image from "next/image";
import { Clock } from "@/components/Clock";
import { Console } from "@/components/Console";
import { CopyEmail } from "@/components/CopyEmail";
import { Reactor } from "@/components/Reactor";
import { aquageo, background, facts, profile, roles, sections, sift, skills, systems } from "@/lib/content";
import { siftActivity } from "@/lib/github";
import { search } from "@/lib/search";

export const revalidate = 3600;

const FIRST_QUESTION = "What did you make faster?";

const Bar = ({ label, value, share }: { label: string; value: string; share: number }) => (
  <div className="bar">
    <span>{label}</span>
    <b>{value}</b>
    <i style={{ width: `${share}%` }} />
  </div>
);

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function Page() {
  const activity = await siftActivity();
  const busiest = Math.max(1, ...(activity?.days.map((d) => d.commits) ?? []));
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: roles[0].title,
    worksFor: { "@type": "Organization", name: "GSPANN Technologies" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Indian Institute of Technology (BHU) Varanasi" },
    email: `mailto:${profile.email}`,
    sameAs: [profile.linkedin, profile.github],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <a className="skip" href="#work">Skip to my work</a>
      <header>
        <nav aria-label="Sections">
          {sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
        </nav>
        <nav aria-label="Profiles" className="profiles">
          <a href={profile.github}>GitHub</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <a className="button solid" href={`mailto:${profile.email}`}>Email me</a>
        </nav>
      </header>

      <main>
        <div className="hero">
          <svg className="wires" viewBox="0 0 1440 700" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 96H400L520 190M0 330H470M0 590H400L520 500M1440 96H1040L920 190M1440 330H970M1440 590H1040L920 500" />
          </svg>

          <div className="stage">
            <Reactor>
              <h1>{profile.name}</h1>
            </Reactor>
            <p className="role">{profile.role}<span>{profile.location}</span></p>
          </div>

          <div className="side left">
            <section className="panel">
              <h2>RAG platform response time</h2>
              <p className="big">12x faster</p>
              <Bar label="Before" value="100%" share={100} />
              <Bar label="After" value="8.3%" share={8.3} />
              <p>At more than 10,000 queries a day</p>
            </section>
            <section className="panel">
              <h2>RAG answer accuracy</h2>
              <p className="big">94.4%</p>
              <div className="meter" aria-hidden="true"><i style={{ width: "94.4%" }} /></div>
            </section>
            <section className="panel">
              <h2>Leaner compliance service</h2>
              <Bar label="Time per fix" value="about half" share={50} />
              <Bar label="Cost per fix" value="about a third" share={33.3} />
              <p>Compared with before I removed layers</p>
            </section>
          </div>

          <div className="side right">
            <section className="panel">
              <h2>Time in Gurugram</h2>
              <Clock />
            </section>
            <section className="panel">
              <h2>Commits to Sift</h2>
              {activity ? (
                <>
                  <div className="spikes" role="img" aria-label={activity.days.map((d) => `${longDate(d.date)}: ${d.commits}`).join(", ")}>
                    {activity.days.map((d) => <i key={d.date} title={`${longDate(d.date)}: ${d.commits}`} style={{ height: `${(d.commits / busiest) * 100}%` }} />)}
                  </div>
                  <p>Last {activity.days.length} active days, up to {longDate(activity.last)}. From GitHub, refreshed hourly.</p>
                </>
              ) : (
                <p>GitHub isn&apos;t answering right now. <a href={sift.links[0].href}>See the commits there</a>.</p>
              )}
            </section>
            <section className="panel">
              <h2>LeetCode</h2>
              <p className="big">Knight</p>
              <p>Peak rating 1914, more than 1,200 problems solved</p>
            </section>
          </div>
        </div>

        <section id="ask" className="band">
          <Console email={profile.email} initial={{ query: FIRST_QUESTION, searched: facts.length, hits: search(FIRST_QUESTION) }} />
        </section>

        <section id="work" className="band">
          <h2>Systems I&apos;ve worked on at GSPANN</h2>
          <p className="lead">{profile.summary}</p>
          <ol className="roles">
            {roles.map((r) => <li key={r.title}><b>{r.title}</b><span>{r.dates}</span></li>)}
          </ol>
          <div className="systems">
            {systems.map((s) => (
              <article key={s.name}>
                <p className="figure"><b>{s.figure}</b> {s.unit}</p>
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                </div>
                <p className="stack">{s.stack}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="sift" className="band">
          <h2>Sift, a research engine you host yourself</h2>
          <p className="lead">{sift.intro}</p>
          <div className="flow" role="img" aria-label={`A question goes to ${sift.sources.join(", ")} at the same time. The passages are ranked, then written up as a cited answer and saved to a knowledge graph.`}>
            <span className="node">Your question</span>
            <span className="lanes">{sift.sources.map((s) => <span key={s}>{s}</span>)}</span>
            <span className="node">Best passages<small>BM25 and vectors</small></span>
            <span className="node hot">Cited answer<small>saved to a knowledge graph</small></span>
          </div>
          <div className="split">
            <div>
              <h3>5.6x faster by searching in parallel</h3>
              <Bar label="One source at a time" value="45 s" share={100} />
              <Bar label="Five at once" value="8 s" share={17.8} />
              <dl>
                {sift.points.map((p) => <div key={p.name}><dt>{p.name}</dt><dd>{p.text}</dd></div>)}
              </dl>
              <p className="stack">{sift.stack}</p>
              <p className="links">{sift.links.map((l) => <a key={l.href} className="button" href={l.href}>{l.label}</a>)}</p>
            </div>
            <figure>
              <Image src={sift.screenshot} width={1440} height={900} sizes="(max-width: 900px) 92vw, 640px" alt="Sift showing a finished answer with numbered citations beside its list of five sources" />
              <figcaption>Sift&apos;s interface, shown with demo data. Reddit is an optional source that needs its own API key.</figcaption>
            </figure>
          </div>
          <article className="panel earlier">
            <h3>{aquageo.name}</h3>
            <p>{aquageo.meta}</p>
            <p>{aquageo.text}</p>
            <p className="stack">{aquageo.stack}</p>
          </article>
        </section>

        <section id="skills" className="band">
          <h2>Skills</h2>
          <div className="skills">
            {skills.map((s) => (
              <section key={s.group} className="panel">
                <h3>{s.group}</h3>
                <ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </section>
            ))}
          </div>
        </section>

        <section id="background" className="band">
          <h2>Education and awards</h2>
          <div className="background">
            {background.map((b) => <article key={b.title}><h3>{b.title}</h3><p>{b.text}</p></article>)}
          </div>
        </section>

        <section id="contact" className="band">
          <h2>Get in touch</h2>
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
