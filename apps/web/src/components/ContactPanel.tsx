import { company } from "@/lib/site";
import { ButtonLink } from "./ui";
import { ChatIcon, ClockIcon, MailIcon, PhoneIcon, PinIcon } from "./icons";

export function ContactPanel() {
  return (
    <div className="contact-panel">
      <section aria-labelledby="cp-contact">
        <h2 id="cp-contact" className="h3">
          <PhoneIcon /> Falar connosco
        </h2>
        <ul className="plain">
          {company.phones.map((p) => (
            <li key={p.tel}>
              <a href={`tel:${p.tel}`}>{p.display}</a>
            </li>
          ))}
          <li>
            <ChatIcon width={16} height={16} />{" "}
            <a href={company.whatsapp.url} target="_blank" rel="noopener noreferrer">
              WhatsApp {company.whatsapp.display}
            </a>
          </li>
          <li>
            <MailIcon width={16} height={16} /> <a href={`mailto:${company.email}`}>{company.email}</a>
          </li>
        </ul>
      </section>

      <section aria-labelledby="cp-hours">
        <h2 id="cp-hours" className="h3">
          <ClockIcon /> Horário de atendimento
        </h2>
        <ul className="plain hours-list">
          {company.hours.map((h) => (
            <li key={h.days}>
              <span>{h.days}</span>
              <strong>{h.time}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cp-where" id="como-chegar">
        <h2 id="cp-where" className="h3">
          <PinIcon /> Como chegar
        </h2>
        <address>
          {company.address.street}
          <br />
          {company.address.locality}, {company.address.country}
        </address>
        <div className="btn-row">
          <ButtonLink href={company.mapsUrl} variant="ghost" small>
            Abrir no mapa
          </ButtonLink>
          <ButtonLink href={company.routeUrl} variant="ghost" small>
            Traçar rota
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
