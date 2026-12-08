import Link from "next/link";
import { ArrowIcon } from "./icons";
import { Reveal } from "./Reveal";
import { units } from "@/lib/units";

/** Mosaico dos universos aprovados em D3-R1: cada um com tema e forma próprios (CSS por .tile-<id>). */
export function UnitTiles() {
  return (
    <ul className="unit-tiles">
      {units.map((u, i) => (
        <li key={u.id}>
          <Reveal delay={i * 90} className="tile-wrap">
            <article className={`unit-tile tile-${u.id}`} data-theme={u.dark}>
              <p className="eyebrow">Área</p>
              <h3 className="h3 tile-name">{u.name}</h3>
              <p className="tile-note">{u.identity}</p>
              <Link href={u.href} className="arrow-link">
                Ver a área <ArrowIcon width={18} height={18} />
              </Link>
            </article>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
