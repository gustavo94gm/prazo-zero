import AuthTabs from "@/app/components/auth/AuthTabs";
import * as Typography from "@/app/components/Typography";
import Image from "next/image";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 to-white">
      <div className="w-1/2 flex flex-col items-center justify-center p-12">
        <div className="max-w-lg">
          <div className="mb-8">
            <Image
              src="/logo.png"
              alt="Illustration"
              width={500}
              height={500}
              className="w-full h-auto"
              priority
            />
          </div>
          <Typography.H1 className="text-3xl font-bold text-gray-800 text-center mb-4">
            Bem vindo ao seu gerenciador de validade
          </Typography.H1>
          <Typography.P className="text-gray-600 text-center leading-relaxed">
            Gerencie o controle de validade dos seus produtos de forma eficiente
            e evite perdas desnecessárias com nossa plataforma intuitiva.
          </Typography.P>
        </div>
      </div>

      <div className="w-1/2 flex items-center justify-center p-12 bg-white">
        <div className="w-full max-w-md">
          <AuthTabs />
        </div>
      </div>
    </div>
  );
}
