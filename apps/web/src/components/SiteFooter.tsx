import Link from "next/link";
import { allAreas, company } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer" data-theme="dark">
      <div className="container footer-grid">
        <div className="footer-brand">
          <p className="brand-large">ASVATH</p>
          <p className="footer-tag">{company.tagline}</p>
          <p className="footer-legal">{company.legalName}</p>
        </div>

        <nav aria-label="Áreas">
          <h2 className="footer-h">Áreas</h2>
          <ul>
            {allAreas.map((a) => (
              <li key={a.id}>
                <Link href={a.href}>{a.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Empresa">
          <h2 className="footer-h">Empresa</h2>
          <ul>
            <li>
              <Link href="/sobre">Sobre</Link>
            </li>
            <li>
              <Link href="/portfolio">Portefólio</Link>
            </li>
            <li>
              <Link href="/contactos">Contactos</Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="footer-h">Contactos</h2>
          <ul>
            {company.phones.map((p) => (
              <li key={p.tel}>
                <a href={`tel:${p.tel}`}>{p.display}</a>
              </li>
            ))}
            <li>
              <a href={company.whatsapp.url} rel="noopener noreferrer" target="_blank">
                WhatsApp {company.whatsapp.display}
              </a>
            </li>
            <li>
              <a href={`mailto:${company.email}`}>{company.email}</a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="footer-h">Atendimento</h2>
          <address>
            {company.address.street}
            <br />
            {company.address.locality}, {company.address.country}
          </address>
          <ul className="hours">
            {company.hours.map((h) => (
              <li key={h.days}>
                <span>{h.days}</span> <span>{h.time}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container footer-base">
        <p>© {new Date().getFullYear()} {company.legalName}</p>
      </div>
    </footer>
  );
}
