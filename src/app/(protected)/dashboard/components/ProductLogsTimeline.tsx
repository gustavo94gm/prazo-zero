'use client'

import { useProductLogs } from '@/app/(protected)/dashboard/hooks/useProductLogs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useState } from 'react'
import { HiArrowPath } from "react-icons/hi2"
import { 
  HiOutlinePlusCircle, 
  HiOutlinePencil, 
  HiOutlineTrash,
  HiChevronRight,
  HiChevronDown
} from "react-icons/hi"
import { ScrollArea } from '@/components/ui/scroll-area'
import { getStylizedFieldName, getOperationText } from '../utils/fieldFormatters'
import { ProductLog, ProductLogChange } from '../types/productLogs'

export function ProductLogsTimeline() {
  const { logs, isLoading, refetch } = useProductLogs()
  const [expandedLogId, setExpandedLogId] = useState<number | null>(null)

  const toggleDetails = (logId: number) => {
    setExpandedLogId(expandedLogId === logId ? null : logId)
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy HH:mm', { locale: ptBR })
    } catch {
      return 'Data inválida'
    }
  }

  const getOperationIcon = (operation: string) => {
    switch(operation.toUpperCase()) {
      case 'INSERT':
        return <HiOutlinePlusCircle className="h-5 w-5 text-green-500" />
      case 'UPDATE':
        return <HiOutlinePencil className="h-5 w-5 text-amber-500" />
      case 'DELETE':
        return <HiOutlineTrash className="h-5 w-5 text-red-500" />
      default:
        return null
    }
  }
  
  const getOperationBadge = (operation: string) => {
    switch(operation.toUpperCase()) {
      case 'INSERT':
        return <Badge variant="success">{getOperationText('INSERT')}</Badge>
      case 'UPDATE':
        return <Badge variant="warning">{getOperationText('UPDATE')}</Badge>
      case 'DELETE':
        return <Badge variant="destructive">{getOperationText('DELETE')}</Badge>
      default:
        return <Badge>{getOperationText(operation)}</Badge>
    }
  }

  const findChanges = (log: ProductLog): ProductLogChange[] => {
    if (!log.dados_antigos || !log.dados_novos) return []
    
    const changes: ProductLogChange[] = []
    
    // Garantir que temos objetos não nulos para trabalhar
    const dadosAntigos = log.dados_antigos || {};
    const dadosNovos = log.dados_novos || {};
    
    Object.keys(dadosAntigos).forEach(key => {
      // Ignorar campo mercado_reference conforme solicitado
      if (key === 'mercado_reference') return;
      
      if (JSON.stringify(dadosAntigos[key]) !== JSON.stringify(dadosNovos[key])) {
        changes.push({
          field: key,
          displayName: getStylizedFieldName(key),
          old: dadosAntigos[key],
          new: dadosNovos[key]
        })
      }
    })
    
    return changes
  }

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </Card>
    )
  }

  if (!logs || logs.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center py-10">
          <h3 className="text-lg font-medium text-gray-900">Nenhum log encontrado</h3>
          <p className="mt-1 text-sm text-gray-500">
            Não há registros de alterações em produtos ainda.
          </p>
          <Button onClick={() => refetch()} className="mt-4">
            <HiArrowPath className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex justify-between items-center p-4 border-b">
        <h3 className="text-lg font-medium">Histórico de Alterações em Produtos</h3>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <HiArrowPath className="h-4 w-4 mr-2" />
          Atualizar
        </Button>
      </div>

      <ScrollArea className="h-[600px] p-4">
        <div className="relative pl-8 border-l-2 border-muted ml-6 space-y-8">
          {logs.map((log) => (
            <div key={log.id} className="relative">
              {/* Marcador da timeline */}
              <div className="absolute -left-[25px] p-1 bg-background rounded-full border-2 border-muted">
                {getOperationIcon(log.operacao)}
              </div>

              <div className="bg-muted/10 p-4 rounded-lg border shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {log.dados_novos?.nome_do_produto || log.dados_antigos?.nome_do_produto || 'Produto'}
                      </span>
                      {getOperationBadge(log.operacao)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDate(log.criado_em)} • Ref. Mercado: {log.mercado_reference}
                    </p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => toggleDetails(log.id)}
                    className="text-xs flex items-center gap-1"
                  >
                    {expandedLogId === log.id ? (
                      <>Ocultar detalhes <HiChevronDown className="h-3 w-3" /></>
                    ) : (
                      <>Ver detalhes <HiChevronRight className="h-3 w-3" /></>
                    )}
                  </Button>
                </div>

                {expandedLogId === log.id && (
                  <div className="bg-background p-3 rounded-md border mt-2">
                    {log.operacao.toUpperCase() === 'UPDATE' && (
                      <div className="space-y-2">
                        <h5 className="text-sm font-medium">Alterações:</h5>
                        {findChanges(log).map((change, idx) => (
                          <div key={idx} className="grid grid-cols-1 gap-1 text-sm">
                            <p className="font-medium">{change.displayName}:</p>
                            <div className="flex flex-col sm:flex-row sm:gap-6">
                              <div className="flex items-center gap-2">
                                <span className="text-xs px-1.5 py-0.5 rounded bg-red-50 text-red-700 line-through">
                                  {typeof change.old === 'string' && change.field.includes('data') 
                                    ? formatDate(change.old) 
                                    : String(change.old)
                                  }
                                </span>
                                <span className="text-xs arrow-right">→</span>
                              </div>
                              <span className="text-xs px-1.5 py-0.5 rounded bg-green-50 text-green-700">
                                {typeof change.new === 'string' && change.field.includes('data') 
                                  ? formatDate(change.new) 
                                  : String(change.new)
                                }
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {log.operacao.toUpperCase() === 'INSERT' && (
                      <div className="space-y-2">
                        <h5 className="text-sm font-medium">Novo produto cadastrado:</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                          <div>
                            <p className="font-medium">Informações básicas:</p>
                            <ul className="text-xs space-y-1 mt-1">
                              <li><span className="font-medium">{getStylizedFieldName('id')}:</span> {log.dados_novos?.id}</li>
                              <li><span className="font-medium">{getStylizedFieldName('nome_do_produto')}:</span> {log.dados_novos?.nome_do_produto}</li>
                              <li><span className="font-medium">{getStylizedFieldName('ean')}:</span> {log.dados_novos?.ean}</li>
                              <li><span className="font-medium">{getStylizedFieldName('lote_do_produto')}:</span> {log.dados_novos?.lote_do_produto}</li>
                            </ul>
                          </div>
                          <div>
                            <p className="font-medium">Detalhes:</p>
                            <ul className="text-xs space-y-1 mt-1">
                              <li><span className="font-medium">{getStylizedFieldName('data_de_validade_do_produto')}:</span> {formatDate(log.dados_novos?.data_de_validade_do_produto)}</li>
                              <li><span className="font-medium">{getStylizedFieldName('quantidade_em_estoque')}:</span> {log.dados_novos?.quantidade_em_estoque}</li>
                              <li><span className="font-medium">{getStylizedFieldName('peso_do_produto')}:</span> {log.dados_novos?.peso_do_produto} g</li>
                              <li><span className="font-medium">{getStylizedFieldName('data_de_cadastro')}:</span> {formatDate(log.dados_novos?.data_de_cadastro)}</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {log.operacao.toUpperCase() === 'DELETE' && (
                      <div className="p-2 bg-red-50 border border-red-200 rounded-md">
                        <p className="text-sm text-red-700">
                          O produto <span className="font-medium">{log.dados_antigos?.nome_do_produto}</span> foi excluído do sistema.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  )
}
