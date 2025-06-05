"use client";

import { Suspense } from "react";
import { Toaster } from "react-hot-toast";
import { LuPlus } from "react-icons/lu";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useProductForm } from "./hooks/useProductForm";
import { ProductForm } from "./components/ProductForm";
import { EANInput } from "./components/EANInput";
import { LabelPrinter } from "./components/LabelPrinter";

function ProductRegistrationContent() {
  const {
    form,
    onSubmit,
    handleProductFound,
    handleEANValidated,
    handleLabelPrinterClose,
    isSubmitting,
    isFormEnabled,
    searchResult,
    showLabelPrinter,
    labelData,
  } = useProductForm();

  return (
    <div className="mx-auto py-8">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Cadastro de Produtos
          </h1>
          <p className="text-muted-foreground">
            Cadastre novos produtos no sistema digitando manualmente ou
            escaneando códigos de barras
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>EAN / Código de Barras</CardTitle>
                <CardDescription>
                  Digite o EAN ou use o scanner para buscar produtos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EANInput
                  form={form}
                  onProductFound={handleProductFound}
                  onEANValidated={handleEANValidated}
                />
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
              <CardContent>
                <div className="flex items-start gap-3">
                  <LuPlus className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-blue-900">
                      Dica / Observação
                    </h4>
                    <p className="text-sm text-blue-700">
                      {!isFormEnabled
                        ? "Digite ou escaneie um EAN para habilitar o formulário de cadastro"
                        : searchResult
                          ? "Produto encontrado! Os campos Nome e Peso foram preenchidos automaticamente"
                          : "Produto não encontrado pelo EAN. Preencha os campos para cadastrar um novo produto. OBS: Produtos não encontrados pelo EAN deverão ser cadastrados uma vez, depois quando escanear o código, as informações serão preenchidas automaticamente."}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <ProductForm
              form={form}
              onSubmit={onSubmit}
              isSubmitting={isSubmitting}
              isFormEnabled={isFormEnabled}
              searchResult={searchResult}
            />
          </div>
          {/* Modal de impressão de etiquetas */}
          {showLabelPrinter && labelData && (
            <LabelPrinter
              isOpen={showLabelPrinter}
              onClose={handleLabelPrinterClose}
              lote={labelData.lote}
              quantidade={labelData.quantidade}
              nomeProduto={labelData.nomeProduto}
              ean={labelData.ean}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function CadastroPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      }
    >
      <ProductRegistrationContent />
      <Toaster
        position="top-right"
        toastOptions={{
          position: "top-right",
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
    </Suspense>
  );
}
