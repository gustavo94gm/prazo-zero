"use client";

import * as React from "react";
import {
  LuAudioWaveform,
  LuCommand,
  LuFrame,
  LuGalleryVerticalEnd,
  LuMap,
  LuChartPie,
} from "react-icons/lu";
import { TbEaseInOutControlPoints } from "react-icons/tb";
import { LuSettings2, LuHouse } from "react-icons/lu";
import { NavMain } from "@/app/(protected)/components/nav-main";
import { NavProjects } from "@/app/(protected)/components/nav-projects";
import { NavUser } from "@/app/(protected)/components/nav-user";
import { TeamSwitcher } from "@/app/(protected)/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

interface User {
  name: string | null;
  email: string | null;
  avatar_url: string | null;
}

const data = {
  teams: [
    {
      name: "Acme Inc",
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
    {
      title: "Página Inicial",
      url: "/home",
      icon: LuHouse,
    },
    {
      title: "Controle de Produtos",
      url: "#",
      icon: TbEaseInOutControlPoints,
      isActive: true,
      items: [
        {
          title: "Tabela de Produtos",
          url: "/controle",
        },
      ],
    },
    {
      title: "Configurações",
      url: "#",
      icon: LuSettings2,
      items: [
        {
          title: "Geral",
          url: "#",
        },
        {
          title: "Usuários",
          url: "#",
        },
        {
          title: "Proteção de conta",
          url: "#",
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
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
