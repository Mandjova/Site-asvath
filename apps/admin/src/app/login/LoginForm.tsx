"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";
import type { LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="filters login-form" aria-label="Iniciar sessão">
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required maxLength={254} />
      </div>
      <div className="field">
        <label htmlFor="password">Palavra-passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={128} />
      </div>
      {state.error ? <p className="notice" role="alert">{state.error}</p> : null}
      <button type="submit" className="tab" disabled={pending} aria-pressed="true">{pending ? "A entrar…" : "Entrar"}</button>
    </form>
  );
}
