"use client";

import { useId, useReducer, useRef } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { company } from "@/lib/site";
import {
  EMPTY_VALUES,
  FIELD_RULES,
  LIMITS,
  QUOTE_SERVICE_OPTIONS,
  SERVICE_INTEREST_OPTIONS,
  validateSubmission,
} from "@/lib/submission/contract";
import type { FieldErrors, FieldName, FormValues, SubmissionCategory } from "@/lib/submission/contract";
import { isSubmissionBackendAvailable, sendSubmission } from "@/lib/submission/transport";
import { ChatIcon, MailIcon, PhoneIcon } from "./icons";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "unavailable" }
  | { kind: "failed"; reason: "not_persisted" | "rate_limited" | "blocked"; retryAfterSeconds?: number }
  | { kind: "success"; id: string; category: SubmissionCategory };

interface State {
  modality: SubmissionCategory;
  values: FormValues;
  errors: FieldErrors;
  status: Status;
}

type Action =
  | { type: "field"; name: keyof FormValues; value: string }
  | { type: "modality"; value: SubmissionCategory }
  | { type: "errors"; errors: FieldErrors }
  | { type: "status"; status: Status }
  | { type: "reset" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "field": {
      const errors = { ...state.errors };
      delete errors[action.name as FieldName];
      if (action.name === "phone" || action.name === "email") delete errors.contactChannel;
      return { ...state, values: { ...state.values, [action.name]: action.value }, errors };
    }
    case "modality":
      // Mudar de modalidade nunca envia nem apaga dados já introduzidos.
      return { ...state, modality: action.value, errors: {}, status: { kind: "idle" } };
    case "errors":
      return { ...state, errors: action.errors };
    case "status":
      return { ...state, status: action.status };
    case "reset":
      return { ...state, values: EMPTY_VALUES, errors: {}, status: { kind: "idle" } };
  }
}

const MODALITIES: ReadonlyArray<{ value: SubmissionCategory; title: string; desc: string }> = [
  { value: "CONTACT_MESSAGE", title: "Enviar uma mensagem", desc: "Dúvidas, informações ou qualquer outro assunto." },
  { value: "QUOTE_REQUEST", title: "Solicitar orçamento", desc: "Serviço, medidas, quantidade e prazo pretendido." },
];

const FOCUS_ORDER: readonly FieldName[] = [
  "name", "contactChannel", "phone", "email", "serviceInterest", "quoteServiceType",
  "measures", "quantity", "deadline", "message",
];

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
}

export function IntegratedForm({
  initialModality = "CONTACT_MESSAGE",
  initialServiceInterest = "",
  initialQuoteService = "",
}: {
  initialModality?: SubmissionCategory;
  initialServiceInterest?: string;
  initialQuoteService?: string;
}) {
  const base = useId();
  const [state, dispatch] = useReducer(reducer, {
    modality: initialModality,
    values: { ...EMPTY_VALUES, serviceInterest: initialServiceInterest, quoteServiceType: initialQuoteService },
    errors: {},
    status: { kind: "idle" },
  });
  const submittingRef = useRef(false);
  const clientIdRef = useRef("");
  const summaryRef = useRef<HTMLDivElement>(null);

  const { modality, values, errors, status } = state;
  const rules = FIELD_RULES[modality];
  const isQuote = modality === "QUOTE_REQUEST";
  const submitting = status.kind === "submitting";
  const backendReady = isSubmissionBackendAvailable();

  const fid = (k: string) => `${base}-${k}`;
  const describedBy = (k: FieldName, hasHint = false) =>
    [hasHint ? `${fid(k)}-hint` : null, errors[k] ? `${fid(k)}-err` : null].filter(Boolean).join(" ") || undefined;
  const onText = (name: keyof FormValues) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    dispatch({ type: "field", name, value: e.target.value });

  function focusFirstError(errs: FieldErrors) {
    const first = FOCUS_ORDER.find((k) => errs[k]);
    if (!first) return;
    const target = first === "contactChannel" ? "phone" : first;
    window.setTimeout(() => document.getElementById(fid(target))?.focus(), 0);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submittingRef.current) return;

    if (!clientIdRef.current) clientIdRef.current = newId();
    const result = validateSubmission(modality, values, clientIdRef.current);
    if (!result.ok) {
      if (result.blocked) {
        dispatch({ type: "status", status: { kind: "failed", reason: "blocked" } });
        return;
      }
      dispatch({ type: "errors", errors: result.errors });
      dispatch({ type: "status", status: { kind: "idle" } });
      focusFirstError(result.errors);
      return;
    }

    submittingRef.current = true;
    dispatch({ type: "errors", errors: {} });
    dispatch({ type: "status", status: { kind: "submitting" } });
    const r = await sendSubmission(result.payload);
    submittingRef.current = false;

    switch (r.kind) {
      case "unavailable":
        dispatch({ type: "status", status: { kind: "unavailable" } });
        break;
      case "persisted":
        clientIdRef.current = "";
        dispatch({ type: "reset" });
        dispatch({ type: "status", status: { kind: "success", id: r.id, category: r.category } });
        break;
      case "invalid":
        dispatch({ type: "errors", errors: r.errors });
        dispatch({ type: "status", status: { kind: "idle" } });
        focusFirstError(r.errors);
        break;
      case "rate_limited":
        dispatch({ type: "status", status: { kind: "failed", reason: "rate_limited", retryAfterSeconds: r.retryAfterSeconds } });
        break;
      case "not_persisted":
        dispatch({ type: "status", status: { kind: "failed", reason: "not_persisted" } });
        break;
    }
  }

  if (status.kind === "success") {
    return (
      <div className="form-result form-result-ok" role="status" id="formulario">
        <h2 className="h3">{status.category === "QUOTE_REQUEST" ? "Pedido de orçamento recebido" : "Mensagem recebida"}</h2>
        <p>Registámos a sua submissão. Referência: <strong>{status.id}</strong></p>
        <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: "reset" })}>
          Enviar outra
        </button>
      </div>
    );
  }

  const errorEntries = FOCUS_ORDER.filter((k) => errors[k]);

  return (
    <form className="form" noValidate onSubmit={onSubmit} aria-labelledby={fid("title")} id="formulario">
      <h2 id={fid("title")} className="h2 form-title">
        {isQuote ? "Solicitar orçamento" : "Enviar uma mensagem"}
      </h2>

      {!backendReady ? (
        <p className="notice" role="note">
          O envio por este formulário ainda não está ativo. Pode contactar-nos diretamente por telefone, WhatsApp ou email.
        </p>
      ) : null}

      <fieldset className="modality" disabled={submitting}>
        <legend>O que pretende?</legend>
        <div className="modality-grid">
          {MODALITIES.map((m) => (
            <label key={m.value} className="modality-option">
              <input
                type="radio"
                name={fid("modality")}
                value={m.value}
                checked={modality === m.value}
                onChange={() => dispatch({ type: "modality", value: m.value })}
              />
              <span className="mo-title">{m.title}</span>
              <span className="mo-desc">{m.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {errorEntries.length > 0 ? (
        <div className="error-summary" role="alert" ref={summaryRef}>
          <p>Reveja os campos assinalados:</p>
          <ul>
            {errorEntries.map((k) => (
              <li key={k}>{errors[k]}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <fieldset className="fields" disabled={submitting}>
        <legend className="sr-only">Os seus dados</legend>

        <div className="field" data-invalid={errors.name ? "true" : undefined}>
          <label htmlFor={fid("name")}>
            Nome <span className="req">{rules.name ? "(obrigatório)" : "(opcional)"}</span>
          </label>
          <input id={fid("name")} name="name" type="text" autoComplete="name" maxLength={LIMITS.name} value={values.name} onChange={onText("name")} aria-invalid={errors.name ? true : undefined} aria-describedby={describedBy("name")} />
          {errors.name ? <p id={fid("name-err")} className="error">{errors.name}</p> : null}
        </div>

        <div className="field-pair">
          <div className="field" data-invalid={errors.phone || errors.contactChannel ? "true" : undefined}>
            <label htmlFor={fid("phone")}>
              Telefone <span className="req">(telefone ou email)</span>
            </label>
            <input id={fid("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={LIMITS.phone} value={values.phone} onChange={onText("phone")} aria-invalid={errors.phone || errors.contactChannel ? true : undefined} aria-describedby={[describedBy("phone"), errors.contactChannel ? `${fid("contactChannel")}-err` : null].filter(Boolean).join(" ") || undefined} />
            {errors.phone ? <p id={fid("phone-err")} className="error">{errors.phone}</p> : null}
          </div>
          <div className="field" data-invalid={errors.email || errors.contactChannel ? "true" : undefined}>
            <label htmlFor={fid("email")}>
              Email <span className="req">(telefone ou email)</span>
            </label>
            <input id={fid("email")} name="email" type="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} value={values.email} onChange={onText("email")} aria-invalid={errors.email || errors.contactChannel ? true : undefined} aria-describedby={[describedBy("email"), errors.contactChannel ? `${fid("contactChannel")}-err` : null].filter(Boolean).join(" ") || undefined} />
            {errors.email ? <p id={fid("email-err")} className="error">{errors.email}</p> : null}
          </div>
        </div>
        {errors.contactChannel ? (
          <p id={fid("contactChannel-err")} className="error">{errors.contactChannel}</p>
        ) : null}

        {isQuote ? (
          <>
            <div className="field" data-invalid={errors.quoteServiceType ? "true" : undefined}>
              <label htmlFor={fid("quoteServiceType")}>
                Tipo de serviço <span className="req">{rules.quoteServiceType ? "(obrigatório)" : "(opcional)"}</span>
              </label>
              <select id={fid("quoteServiceType")} name="quoteServiceType" value={values.quoteServiceType} onChange={onText("quoteServiceType")} aria-invalid={errors.quoteServiceType ? true : undefined} aria-describedby={describedBy("quoteServiceType")}>
                <option value="">Escolha uma opção</option>
                {QUOTE_SERVICE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {errors.quoteServiceType ? <p id={fid("quoteServiceType-err")} className="error">{errors.quoteServiceType}</p> : null}
            </div>

            <div className="field-pair">
              <div className="field" data-invalid={errors.measures ? "true" : undefined}>
                <label htmlFor={fid("measures")}>
                  Medidas <span className="req">(opcional)</span>
                </label>
                <input id={fid("measures")} name="measures" type="text" maxLength={LIMITS.measures} value={values.measures} onChange={onText("measures")} aria-invalid={errors.measures ? true : undefined} aria-describedby={describedBy("measures", true)} />
                <p id={fid("measures-hint")} className="hint">Por exemplo: 2 m × 3 m.</p>
                {errors.measures ? <p id={fid("measures-err")} className="error">{errors.measures}</p> : null}
              </div>
              <div className="field" data-invalid={errors.quantity ? "true" : undefined}>
                <label htmlFor={fid("quantity")}>
                  Quantidade <span className="req">(opcional)</span>
                </label>
                <input id={fid("quantity")} name="quantity" type="text" inputMode="numeric" maxLength={6} value={values.quantity} onChange={onText("quantity")} aria-invalid={errors.quantity ? true : undefined} aria-describedby={describedBy("quantity")} />
                {errors.quantity ? <p id={fid("quantity-err")} className="error">{errors.quantity}</p> : null}
              </div>
            </div>

            <div className="field" data-invalid={errors.deadline ? "true" : undefined}>
              <label htmlFor={fid("deadline")}>
                Prazo pretendido <span className="req">(opcional)</span>
              </label>
              <input id={fid("deadline")} name="deadline" type="text" maxLength={LIMITS.deadline} value={values.deadline} onChange={onText("deadline")} aria-invalid={errors.deadline ? true : undefined} aria-describedby={describedBy("deadline")} />
              {errors.deadline ? <p id={fid("deadline-err")} className="error">{errors.deadline}</p> : null}
            </div>
          </>
        ) : (
          <div className="field" data-invalid={errors.serviceInterest ? "true" : undefined}>
            <label htmlFor={fid("serviceInterest")}>
              Serviço pretendido <span className="req">(opcional)</span>
            </label>
            <select id={fid("serviceInterest")} name="serviceInterest" value={values.serviceInterest} onChange={onText("serviceInterest")} aria-invalid={errors.serviceInterest ? true : undefined} aria-describedby={describedBy("serviceInterest")}>
              <option value="">Escolha uma opção</option>
              {SERVICE_INTEREST_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            {errors.serviceInterest ? <p id={fid("serviceInterest-err")} className="error">{errors.serviceInterest}</p> : null}
          </div>
        )}

        <div className="field" data-invalid={errors.message ? "true" : undefined}>
          <label htmlFor={fid("message")}>
            {isQuote ? "Mais detalhes" : "Mensagem"} <span className="req">{rules.message ? "(obrigatório)" : "(opcional)"}</span>
          </label>
          <textarea id={fid("message")} name="message" rows={5} maxLength={LIMITS.message} value={values.message} onChange={onText("message")} aria-invalid={errors.message ? true : undefined} aria-describedby={describedBy("message", true)} />
          <p id={fid("message-hint")} className="hint">Anexos ainda não estão disponíveis neste formulário.</p>
          {errors.message ? <p id={fid("message-err")} className="error">{errors.message}</p> : null}
        </div>

        <div className="hp" aria-hidden="true">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={onText("website")} />
          </label>
        </div>
      </fieldset>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting} aria-busy={submitting}>
          <span>{submitting ? "A enviar…" : isQuote ? "Enviar pedido de orçamento" : "Enviar mensagem"}</span>
        </button>
      </div>

      <div className="form-status" aria-live="polite">
        {status.kind === "unavailable" ? (
          <div className="form-result form-result-warn">
            <h3 className="h4">O envio online ainda não está disponível</h3>
            <p>
              {isQuote ? "O seu pedido" : "A sua mensagem"} <strong>não foi enviado nem guardado</strong>. Os dados que preencheu foram mantidos. Contacte-nos diretamente:
            </p>
            <div className="btn-row">
              <a className="btn btn-ghost btn-sm" href={`tel:${company.phones[0].tel}`}>
                <PhoneIcon width={16} height={16} /> <span>Ligar</span>
              </a>
              <a className="btn btn-ghost btn-sm" href={company.whatsapp.url} target="_blank" rel="noopener noreferrer">
                <ChatIcon width={16} height={16} /> <span>WhatsApp</span>
              </a>
              <a className="btn btn-ghost btn-sm" href={`mailto:${company.email}`}>
                <MailIcon width={16} height={16} /> <span>Email</span>
              </a>
            </div>
          </div>
        ) : null}
        {status.kind === "failed" ? (
          <div className="form-result form-result-err">
            <h3 className="h4">Não foi possível registar a submissão</h3>
            <p>
              {status.reason === "rate_limited"
                ? "Foram feitas demasiadas tentativas. Aguarde um pouco e tente novamente."
                : "A submissão não foi registada. Pode tentar novamente ou contactar-nos por telefone."}
              {status.reason === "rate_limited" && status.retryAfterSeconds ? ` (cerca de ${status.retryAfterSeconds} s)` : ""}
            </p>
          </div>
        ) : null}
      </div>
    </form>
  );
}
