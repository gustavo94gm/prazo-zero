import Link from "next/link";
import { createClient } from "@/app/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TbEaseOutControlPoint } from "react-icons/tb";
import { RiAlarmWarningLine } from "react-icons/ri";
import {
  MdOutlineSpaceDashboard,
  MdOutlineAppRegistration,
} from "react-icons/md";
import { BiDonateHeart } from "react-icons/bi";

function saudacaoPorHorario() {
  const hora = new Date().getHours();
  if (hora >= 5 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}

const cards = [
  {
    icon: MdOutlineSpaceDashboard,
    href: "/dashboard",
    titulo: "Dashboard",
    descricao:
      "Tenha a visão geral de quantos produtos entraram e saíram do seu estoque",
  },
  {
    icon: RiAlarmWarningLine,
    href: "/avisos",
    titulo: "Avisos de validade",
    descricao:
      "Acompanhe a validade de todos os seus produtos, incluindo produtos com validade próxima",
  },
  {
    icon: TbEaseOutControlPoint,
    href: "/controle",
    titulo: "Controle",
    descricao: "Gerencie todos os seus produtos cadastrados em nosso sistema",
  },
  {
    icon: BiDonateHeart,
    href: "/doe",
    titulo: "Doe",
    descricao:
      "Escolha produtos para doação, sem custos, diretamente para o Mesa Brasil",
  },
  {
    icon: MdOutlineAppRegistration,
    href: "/cadastro",
    titulo: "Cadastro de produtos",
    descricao:
      "Cadastre novos produtos no sistema, incluindo informações detalhadas",
  },
];

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const nome = user?.user_metadata?.full_name || user?.email || "Usuário";
  const saudacao = saudacaoPorHorario();

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl text-center font-bold mb-4">
        {saudacao}, {nome}
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <Card
            key={idx}
            className="cursor-pointer transition hover:shadow-lg h-full"
          >
            <Link href={card.href} className="flex flex-col h-full">
              <CardHeader className="flex flex-col items-center justify-center gap-2 pt-6">
                <card.icon className="w-8 h-8 text-primary" />
                <CardTitle className="text-center">{card.titulo}</CardTitle>
              </CardHeader>
              <CardContent className="mt-2 flex-grow flex items-center">
                <p className="text-center text-muted-foreground">
                  {card.descricao}
                </p>
              </CardContent>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
