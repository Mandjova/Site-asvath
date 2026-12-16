"use client";

import { INTRO_REPLAY_EVENT } from "./Intro";

/** Botão discreto para reproduzir a abertura cinematográfica (validação e demonstração). */
export function ReplayIntro() {
  return (
    <button type="button" className="replay-intro" onClick={() => window.dispatchEvent(new Event(INTRO_REPLAY_EVENT))}>
      Rever introdução
    </button>
  );
}
