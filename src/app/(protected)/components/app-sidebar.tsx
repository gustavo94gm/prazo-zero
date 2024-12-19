"use client"

import * as React from "react"
import {
  AudioWaveform,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
} from "lucide-react"
import { TbEaseInOutControlPoints } from "react-icons/tb";
import { LuSettings2 } from "react-icons/lu";
import { NavMain } from "@/app/(protected)/components/nav-main"
import { NavProjects } from "@/app/(protected)/components/nav-projects"
import { NavUser } from "@/app/(protected)/components/nav-user"
import { TeamSwitcher } from "@/app/(protected)/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

type NavItem = {
  title: string;
  url: string;
  icon: React.ElementType;
  isActive?: boolean;
  items: { title: string; url: string; }[];
}

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: AudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: Command,
      plan: "Free",
    },
  ],
  navMain: [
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
        }
      ],
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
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
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
