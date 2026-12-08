import { redirect } from "next/navigation";
import { currentSession } from "@/lib/server/context";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Iniciar sessão" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentSession()) redirect("/");
  return (
    <section className="panel login" aria-labelledby="login-h">
      <p className="eyebrow">Acesso restrito</p>
      <h1 id="login-h">Iniciar sessão</h1>
      <LoginForm />
    </section>
  );
}
