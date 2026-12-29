import { sections } from "@/lib/content";
import { arc, coils, core, glow, scale, sector, teeth } from "@/lib/reactor";

const Layer = ({ name, markup }: { name: string; markup: string }) => (
  <svg className={name} viewBox="0 0 800 800" aria-hidden="true" dangerouslySetInnerHTML={{ __html: markup }} />
);

/** The site's sections sit on the ring; the lower labels run backwards so they read upright. */
function Ring() {
  const step = 360 / sections.length;
  return (
    <svg className="ring" viewBox="0 0 800 800" role="navigation" aria-label="Sections on the reactor">
      {sections.map((s, i) => {
        const mid = -90 + i * step;
        const half = step / 2 - 2;
        const below = Math.sin((mid * Math.PI) / 180) > 0.1;
        return (
          <a key={s.id} href={`#${s.id}`}>
            <path d={sector(322, 364, mid - half, mid + half)} />
            <path id={`ring-${s.id}`} className="guide" d={below ? arc(351, mid + half, mid - half) : arc(335, mid - half, mid + half)} />
            <text><textPath href={`#ring-${s.id}`} startOffset="50%">{s.label}</textPath></text>
          </a>
        );
      })}
    </svg>
  );
}

export function Reactor({ children }: { children: React.ReactNode }) {
  return (
    <div className="reactor">
      <Layer name="glow" markup={glow} />
      <Layer name="scale" markup={scale} />
      <Layer name="teeth" markup={teeth} />
      <Layer name="coils" markup={coils} />
      <Layer name="core" markup={core} />
      <Ring />
      <div className="name">{children}</div>
    </div>
  );
}
