"use client";

import { LuChevronRight } from "react-icons/lu";
import { usePathname } from "next/navigation"; // Importar usePathname
import Link from "next/link";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: React.ElementType;
    items?: {
      title: string;
      url: string;
    }[];
  }[];
}) {
  const pathname = usePathname(); // Obter o pathname atual

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Plataforma</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const isActive = pathname === item.url; // Verificar se o item principal está ativo

          // Se não tiver subitens, renderiza como link direto
          if (!item.items?.length) {
            return (
              <SidebarMenuItem key={item.title} isActive={isActive}>
                {/* Passar isActive para o item */}
                <SidebarMenuButton asChild tooltip={item.title}>
                  <Link href={item.url}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          }

          // Se tiver subitens, renderiza como dropdown
          // Verificar se algum subitem está ativo
          const isSubItemActive = item.items.some(
            (sub) =>
              pathname === sub.url ||
              (pathname?.startsWith(sub.url) && sub.url !== "#")
          );

          return (
            <Collapsible
              key={item.title}
              asChild
              className="group/collapsible"
              defaultOpen={isSubItemActive}
            >
              {/* Abrir se subitem ativo */}
              <SidebarMenuItem isActive={isSubItemActive}>
                {/* Marcar como ativo se subitem ativo */}
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton tooltip={item.title}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                    <LuChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => {
                      const isCurrentSubItemActive = pathname === subItem.url;
                      return (
                        <SidebarMenuSubItem
                          key={subItem.title}
                          isActive={isCurrentSubItemActive}
                          className="flex"
                        >
                          {/* Passar isActive para o subitem */}
                          <SidebarMenuSubButton asChild className="w-full">
                            <Link href={subItem.url} className="flex w-full">
                              <span className="break-words mt-1 whitespace-normal mr-7">
                                {subItem.title}
                              </span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      );
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
