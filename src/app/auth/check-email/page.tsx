import { Metadata } from "next";
import { CheckEmailForm } from "@/app/components/auth/CheckEmailForm";
import { createEmailParam } from "@/app/lib/params";

export const metadata: Metadata = {
  title: "Verificar Email | PrazoZero",
  description: "Verifique seu email para continuar acessando o PrazoZero",
};

export default async function CheckEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  // Aguardando a resolução da Promise dos parâmetros de busca
  const resolvedParams = await searchParams;

  // Obtendo o parâmetro 'e' da URL
  const eParam = resolvedParams.e;

  // Decodificando o email usando o serializador
  let email = "";
  if (eParam) {
    email = createEmailParam.decode(eParam);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#007a55] via-[#1d293d] to-[#1a2536]" />
        <div className="absolute bottom-0 h-1/4 w-full bg-gradient-to-b from-[#1a2536] to-[#ffffff33] opacity-40" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIHN0b3AtY29sb3I9IiMwMDdhNTUiIG9mZnNldD0iMCUiLz48c3RvcCBzdG9wLWNvbG9yPSIjMWQyOTNkIiBvZmZzZXQ9IjgwJSIvPjxzdG9wIHN0b3AtY29sb3I9IiMxYTI1MzYiIG9mZnNldD0iMTAwJSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZykiIC8+PC9zdmc+')] opacity-30" />
        <div className="absolute inset-0 animate-stripes bg-[linear-gradient(135deg,#007a55 25%,transparent 25%,transparent 50%,#1d293d 50%,#1d293d 75%,transparent 75%,transparent)] bg-[length:20px_20px] opacity-20" />
      </div>
      <div className="mx-auto w-full max-w-md space-y-6 relative z-10">
        <div className="backdrop-blur-md bg-white/90 rounded-2xl p-8 shadow-2xl w-full">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Verifique seu Email
            </h1>
            <p className="text-sm text-muted-foreground">
              Enviamos um link de acesso para o seu email
            </p>
          </div>

          <CheckEmailForm email={email} />
        </div>
      </div>
    </div>
  );
}
