"use client";

import { useRealtimeProductLogs } from "@/app/(protected)/dashboard/hooks/useRealtimeProductLogs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";
import { HiArrowPath } from "react-icons/hi2";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getStylizedFieldName,
  getOperationText,
} from "../utils/fieldFormatters";
import { ProductLog, ProductLogChange } from "../types/productLogs";

export function ProductLogsSideBySide() {
  const { logs, isLoading, refetch, isRealtimeConnected } =
    useRealtimeProductLogs();
  const [selectedLogId, setSelectedLogId] = useState<number | null>(null);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Data não informada";
    try {
      return format(new Date(dateString), "dd/MM/yyyy HH:mm", { locale: ptBR });
    } catch {
      return "Data inválida";
    }
  };

  const getOperationBadge = (operation: string) => {
    switch (operation.toUpperCase()) {
      case "INSERT":
        return <Badge variant="success">{getOperationText("INSERT")}</Badge>;
      case "UPDATE":
        return <Badge variant="warning">{getOperationText("UPDATE")}</Badge>;
      case "DELETE":
        return (
          <Badge variant="destructive">{getOperationText("DELETE")}</Badge>
        );
      default:
        return <Badge>{getOperationText(operation)}</Badge>;
    }
  };

  const findChanges = (log: ProductLog): ProductLogChange[] => {
    if (!log.dados_antigos || !log.dados_novos) return [];

    const changes: ProductLogChange[] = [];

    // Garantir que temos objetos não nulos para trabalhar
    const dadosAntigos = log.dados_antigos || {};
    const dadosNovos = log.dados_novos || {};

    Object.keys(dadosAntigos).forEach((key) => {
      // Ignorar campo mercado_reference conforme solicitado
      if (key === "mercado_reference") return;

      if (
        JSON.stringify(dadosAntigos[key]) !== JSON.stringify(dadosNovos[key])
      ) {
        changes.push({
          field: key,
          displayName: getStylizedFieldName(key),
          old: dadosAntigos[key],
          new: dadosNovos[key],
        });
      }
    });

    return changes;
  };

  const getSelectedLog = () => {
    return logs.find((log) => log.id === selectedLogId) || null;
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex flex-col justify-center items-center h-40">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-gray-500">Buscando logs de produtos...</p>
        </div>
      </Card>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center py-10">
          <h3 className="text-lg font-medium text-gray-900">
            Nenhum log encontrado
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {isRealtimeConnected
              ? "Não há registros de alterações em produtos ainda, mas a conexão Realtime está ativa."
              : "Não há registros de alterações em produtos ainda."}
          </p>
          <div className="flex justify-center gap-4 mt-4">
            <Button onClick={() => refetch()} className="mt-2">
              <HiArrowPath className="h-4 w-4 mr-2" />
              Buscar Logs
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  const selectedLog = getSelectedLog();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Lista de logs no lado esquerdo */}
      <Card className="md:col-span-1 overflow-hidden">
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg font-medium">
                Registros de Alterações
              </CardTitle>
              {isRealtimeConnected && (
                <Badge variant="success" className="ml-2">
                  <div className="w-2 h-2 rounded-full bg-green-100 mr-1 animate-pulse"></div>
                  Realtime
                </Badge>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <HiArrowPath className="h-4 w-4 mr-2" />
              Buscar Logs
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[600px]">
            <div className="space-y-0.5">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className={`p-3 hover:bg-muted/50 cursor-pointer transition-colors ${
                    selectedLogId === log.id
                      ? "bg-gray-100 border-l-4 border-gray-700 shadow-sm dark:bg-primary/20"
                      : ""
                  }`}
                  onClick={() => setSelectedLogId(log.id)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p
                        className={`truncate font-medium text-sm ${selectedLogId === log.id ? "text-primary-foreground dark:text-primary" : ""}`}
                      >
                        {log.dados_novos?.nome_do_produto ||
                          log.dados_antigos?.nome_do_produto ||
                          "N/A"}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {getOperationBadge(log.operacao)}
                        <span className="text-xs text-muted-foreground">
                          {formatDate(log.criado_em)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Detalhes do log selecionado no lado direito */}
      <Card className="md:col-span-2 h-full">
        {selectedLog ? (
          <>
            <CardHeader className="p-4 pb-2">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium">
                    {selectedLog.dados_novos?.nome_do_produto ||
                      selectedLog.dados_antigos?.nome_do_produto ||
                      "Detalhes do produto"}
                  </CardTitle>
                  {getOperationBadge(selectedLog.operacao)}
                </div>
                <div className="text-sm text-muted-foreground">
                  <span>Alteração em {formatDate(selectedLog.criado_em)}</span>
                  <span> • Mercado Ref: {selectedLog.mercado_reference}</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-2">
              <ScrollArea className="h-[550px] pr-4">
                {selectedLog.operacao.toUpperCase() === "UPDATE" && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium">
                      Comparação de valores:
                    </h3>

                    <div className="border rounded-md overflow-hidden">
                      <div className="grid grid-cols-3 bg-muted/50 p-2 text-sm font-medium">
                        <div>Campo</div>
                        <div>Valor anterior</div>
                        <div>Novo valor</div>
                      </div>
                      <Separator />
                      {findChanges(selectedLog).map((change, idx) => (
                        <div key={idx}>
                          <div className="grid grid-cols-3 p-3 text-sm items-center">
                            <div className="font-medium">
                              {change.displayName}
                            </div>
                            <div className="text-red-600">
                              {typeof change.old === "string" &&
                              change.field.includes("data")
                                ? formatDate(change.old)
                                : String(change.old)}
                            </div>
                            <div className="text-green-600">
                              {typeof change.new === "string" &&
                              change.field.includes("data")
                                ? formatDate(change.new)
                                : String(change.new)}
                            </div>
                          </div>
                          {idx < findChanges(selectedLog).length - 1 && (
                            <Separator />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedLog.operacao.toUpperCase() === "INSERT" && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium">
                      Novo produto adicionado:
                    </h3>

                    <Tabs defaultValue="basic" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="basic">
                          Informações Básicas
                        </TabsTrigger>
                        <TabsTrigger value="details">
                          Detalhes Técnicos
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent value="basic" className="space-y-4 pt-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {getStylizedFieldName("id")}
                              </p>
                              <p className="font-medium">
                                {selectedLog.dados_novos?.id}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {getStylizedFieldName("nome_do_produto")}
                              </p>
                              <p className="font-medium">
                                {selectedLog.dados_novos?.nome_do_produto}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {getStylizedFieldName("ean")}
                              </p>
                              <p className="font-medium">
                                {selectedLog.dados_novos?.ean}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {getStylizedFieldName("lote_do_produto")}
                              </p>
                              <p className="font-medium">
                                {selectedLog.dados_novos?.lote_do_produto}
                              </p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Data de Cadastro
                              </p>
                              <p className="font-medium">
                                {formatDate(
                                  selectedLog.dados_novos?.data_de_cadastro
                                )}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Mercado Reference
                              </p>
                              <p className="font-medium">
                                {selectedLog.dados_novos?.mercado_reference}
                              </p>
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                      <TabsContent value="details" className="space-y-4 pt-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Data de Validade
                              </p>
                              <p className="font-medium">
                                {formatDate(
                                  selectedLog.dados_novos
                                    ?.data_de_validade_do_produto
                                )}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Quantidade em Estoque
                              </p>
                              <p className="font-medium">
                                {selectedLog.dados_novos?.quantidade_em_estoque}
                              </p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Peso do Produto
                              </p>
                              <p className="font-medium">
                                {selectedLog.dados_novos?.peso_do_produto} kg
                              </p>
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                )}

                {selectedLog.operacao.toUpperCase() === "DELETE" && (
                  <div className="space-y-4">
                    <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                      <p className="text-red-700">
                        Este produto foi excluído do sistema.
                      </p>
                    </div>

                    <h3 className="text-sm font-medium mt-4">
                      Detalhes do produto excluído:
                    </h3>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <div>
                          <p className="text-xs text-muted-foreground">ID</p>
                          <p className="font-medium">
                            {selectedLog.dados_antigos?.id}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Nome do Produto
                          </p>
                          <p className="font-medium">
                            {selectedLog.dados_antigos?.nome_do_produto}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">EAN</p>
                          <p className="font-medium">
                            {selectedLog.dados_antigos?.ean}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Lote</p>
                          <p className="font-medium">
                            {selectedLog.dados_antigos?.lote_do_produto}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Data de Validade
                          </p>
                          <p className="font-medium">
                            {formatDate(
                              selectedLog.dados_antigos
                                ?.data_de_validade_do_produto
                            )}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Quantidade em Estoque
                          </p>
                          <p className="font-medium">
                            {selectedLog.dados_antigos?.quantidade_em_estoque}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Peso do Produto
                          </p>
                          <p className="font-medium">
                            {selectedLog.dados_antigos?.peso_do_produto} kg
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center p-6">
              <h3 className="text-lg font-medium text-gray-900">
                Selecione um log
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Clique em um item na lista para visualizar seus detalhes
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
