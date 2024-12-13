import AuthTabs from "@/app/components/auth/AuthTabs";
import * as Typography from "@/app/components/Typography";
import Link from "next/link";

export default function SignInPage() {
  return (
    <div className="min-h-screen relative flex items-center justify-center">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C1326] to-emerald-900" />
      </div>

      <div className="relative z-10 flex w-full mx-auto max-sm:p-4 md:pl-6 max-sm:flex-col">
        <div className="backdrop-blur-sm bg-white/95 rounded-2xl my-10 p-12 max-sm:m-0 max-sm:p-6">
          <div className="pb-4">
            <Typography.H1 className="text-3xl font-bold text-gray-800">
              Bem vindo de volta!
            </Typography.H1>
            <Typography.P className="text-gray-600">
              Faça login para continuar gerenciando seus produtos
            </Typography.P>
          </div>
          <AuthTabs />
        </div>

        <div className="flex-1 flex items-center justify-center md:p-12 max-sm:p-4">
          <div className="text-white max-w-xl">
            <Typography.H1 className="text-5xl font-bold mb-6 max-sm:pt-12">
              Gerencie seus produtos com eficiência
            </Typography.H1>
            <Typography.P className="text-xl leading-relaxed">
              Com o Prazo-Zero, você tem o poder de{" "}
              <span className="font-bold text-[#37ecb0]">
                gerenciar as datas de validade
              </span>{" "}
              dos produtos do seu mercado de forma{" "}
              <span className="font-bold text-[#37ecb0]">
                prática e automatizada
              </span>
              . Receba alertas sobre itens próximos ao vencimento, evite perdas
              e mantenha a segurança alimentar dos seus clientes. Mantenha o
              controle, otimize o seu estoque e faça a diferença com o
              Prazo-Zero! <br />
              <br />
              <Link href="https://projetoprazozero.vercel.app" target="_blank" className="font-bold text-[#37ecb0] border-b-2 pb-2">Tem dúvidas? Clique aqui para saber mais</Link>
            </Typography.P>
          </div>
        </div>
      </div>
    </div>
  );
}
