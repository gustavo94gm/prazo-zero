"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LuBell, LuBellDot } from "react-icons/lu";
import { formatDistanceToNow, isToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useProductStore } from "@/store/useProductStore";
import { normalizeDate } from "@/utils/dateUtils";

export const NotificationsDropdown = function NotificationsDropdown() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const store = useProductStore();
  const notifications = useProductStore((state) => state.notifications);
  const products = useProductStore((state) => state.products);
  const isHydrated = useProductStore((state) => state.isHydrated);

  // Handle hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && isHydrated) {
      store.initializeRealtimeSubscription();
    }
  }, [store, mounted, isHydrated]);

  // Don't render until hydrated to prevent hydration mismatches
  if (!mounted || !isHydrated) {
    return (
      <Button variant="outline" className="flex items-center gap-2">
        <LuBell className="h-5 w-5" />
        <p className="max-sm:hidden">Notificações</p>
      </Button>
    );
  }

  const expiringToday = products.filter((product) => {
    const normalizedDate = normalizeDate(
      product.data_de_validade_do_produto || product.data_de_validade
    );
    return isToday(normalizedDate);
  });

  const filteredNotifications = {
    expired: notifications.expired.filter((product) => {
      const normalizedDate = normalizeDate(
        product.data_de_validade_do_produto || product.data_de_validade
      );
      return !isToday(normalizedDate);
    }),
    nearExpiration: notifications.nearExpiration.filter((product) => {
      const normalizedDate = normalizeDate(
        product.data_de_validade_do_produto || product.data_de_validade
      );
      return !isToday(normalizedDate);
    }),
  };

  const hasNotifications =
    filteredNotifications.nearExpiration.length > 0 ||
    filteredNotifications.expired.length > 0 ||
    expiringToday.length > 0;
  const totalNotifications =
    filteredNotifications.nearExpiration.length +
    filteredNotifications.expired.length +
    expiringToday.length;

  const formatExpirationDate = (date: string) => {
    try {
      return formatDistanceToNow(new Date(date), {
        addSuffix: true,
        locale: ptBR,
      });
    } catch {
      console.error("Erro ao formatar data:", date);
      return "Data inválida";
    }
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2 relative">
          {hasNotifications ? (
            <>
              <LuBellDot className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 text-xs flex items-center justify-center">
                {totalNotifications}
              </span>
            </>
          ) : (
            <LuBell className="h-5 w-5" />
          )}
          <p className="max-sm:hidden">Notificações</p>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <ScrollArea className="h-[400px]">
          {expiringToday.length > 0 && (
            <>
              <DropdownMenuLabel className="text-orange-500 font-normal flex items-center justify-between">
                <span>Produtos que vencem hoje</span>
                <span className="bg-orange-500/20 text-orange-500 rounded px-2 py-0.5 text-xs">
                  {expiringToday.length}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {expiringToday.map((product) => (
                  <DropdownMenuItem
                    key={product.id}
                    className="flex flex-col items-start gap-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-medium">
                        {product.nome_do_produto}
                      </span>
                      <span className="text-xs bg-orange-500/20 text-orange-500 rounded px-1.5">
                        {product.quantidade_em_estoque} un
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Vence hoje
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </>
          )}

          {filteredNotifications.nearExpiration.length > 0 && (
            <>
              <DropdownMenuLabel className="text-amber-500 font-normal flex items-center justify-between">
                <span>Produtos perto do vencimento</span>
                <span className="bg-amber-500/20 text-amber-500 rounded px-2 py-0.5 text-xs">
                  {filteredNotifications.nearExpiration.length}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {filteredNotifications.nearExpiration.map((product) => (
                  <DropdownMenuItem
                    key={product.id}
                    className="flex flex-col items-start gap-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-medium">
                        {product.nome_do_produto}
                      </span>
                      <span className="text-xs bg-amber-500/20 text-amber-500 rounded px-1.5">
                        {product.quantidade_em_estoque} un
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {product.daysUntilExpiration === 1
                        ? "Vence amanhã"
                        : `Vence em ${product.daysUntilExpiration} dias`}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </>
          )}

          {filteredNotifications.expired.length > 0 && (
            <>
              <DropdownMenuLabel className="text-red-500 font-normal flex items-center justify-between">
                <span>Produtos vencidos</span>
                <span className="bg-red-500/20 text-red-500 rounded px-2 py-0.5 text-xs">
                  {filteredNotifications.expired.length}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {filteredNotifications.expired.map((product) => (
                  <DropdownMenuItem
                    key={product.id}
                    className="flex flex-col items-start gap-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-medium">
                        {product.nome_do_produto}
                      </span>
                      <span className="text-xs bg-red-500/20 text-red-500 rounded px-1.5">
                        {product.quantidade_em_estoque} un
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Venceu{" "}
                      {formatExpirationDate(
                        product.data_de_validade_do_produto ||
                          product.data_de_validade ||
                          ""
                      )}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </>
          )}

          {!hasNotifications && (
            <div className="py-6 text-center text-muted-foreground">
              Nenhuma notificação no momento
            </div>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationsDropdown;
