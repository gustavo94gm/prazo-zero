"use client";

import * as React from "react";
import {
  LuAudioWaveform,
  LuCommand,
  LuFrame,
  LuGalleryVerticalEnd,
  LuMap,
  LuChartPie,
  LuLayoutDashboard,
  LuTags,
  // LuUsers,
  // LuSettings,
} from "react-icons/lu";
import { TbEaseInOutControlPoints } from "react-icons/tb";
import { NavMain } from "@/app/(protected)/components/nav-main";
// import { NavProjects } from "@/app/(protected)/components/nav-projects";
import { NavUser } from "@/app/(protected)/components/nav-user";
import { TeamSwitcher } from "@/app/(protected)/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { LiaCalendarSolid } from "react-icons/lia";
import * as Typography from "@/app/components/Typography";
import { useSidebar } from "@/components/ui/sidebar";
import { AiOutlineHome } from "react-icons/ai";
import { BiDonateHeart } from "react-icons/bi";
import { title } from "process";

interface User {
  name: string | null;
  email: string | null;
  avatar_url: string | null;
}

const data = {
  teams: [
    {
      name: "Mini Mercado",
      logo: LuGalleryVerticalEnd,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: LuAudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: LuCommand,
      plan: "Free",
    },
  ],
  navMain: [
    { title: "Home", url: "/home", icon: AiOutlineHome },
    { title: "Dashboard", url: "/dashboard", icon: LuLayoutDashboard },
    { title: "Cadastro de Produtos", url: "/cadastro", icon: LuChartPie },
    { title: "Geração de Etiquetas", url: "/etiquetas", icon: LuTags },
    // { title: "Usuários", url: "/users", icon: LuUsers },
    { title: "Doações", url: "/doe", icon: BiDonateHeart },
    // {
    //   title: "Configurações",
    //   url: "#",
    //   icon: LuSettings,
    //   items: [
    //     { title: "Configurações Gerais", url: "/settings" },
    //     { title: "Perfil do Usuário", url: "/profile" },
    //   ],
    // },
    {
      title: "Controle de Produtos",
      url: "#",
      icon: TbEaseInOutControlPoints,
      items: [
        {
          title: "Tabela de Produtos Cadastrados",
          url: "/controle",
        },
        {
          title: "Avisos de Validade de Produtos",
          url: "/avisos",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: LuFrame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: LuChartPie,
    },
    {
      name: "Travel",
      url: "#",
      icon: LuMap,
    },
  ],
};

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: User;
}

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  const { isCollapsed } = useSidebar();
  return (
    <Sidebar collapsible="icon" {...props}>
      <div
        className={`flex h-14 items-center border-b lg:h-[60px] ${
          isCollapsed ? "px-2" : "px-1"
        }`}
      >
        <LiaCalendarSolid size={isCollapsed ? 32 : 40} />
        <Typography.H3
          className={`ml-2 text-lg font-bold text-primary ${
            isCollapsed ? "hidden" : ""
          }`}
        >
          Prazo-zero
        </Typography.H3>
      </div>
      <SidebarSeparator className="mt-0" />
      <TeamSwitcher teams={data.teams} />
      <SidebarContent>
        <NavMain items={data.navMain} />
        {/* <NavProjects projects={data.projects} /> */}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
