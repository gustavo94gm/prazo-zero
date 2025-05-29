"use client";

import { UseFormReturn } from "react-hook-form";
import { LuCalendarDays, LuPackage, LuHash, LuWeight } from "react-icons/lu";
import { GoNumber } from "react-icons/go";
import { MdDriveFileRenameOutline } from "react-icons/md";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProductFormData } from "../utils/productFormSchema";

interface ProductFormProps {
  form: UseFormReturn<ProductFormData>;
  onSubmit: (data: ProductFormData) => void;
  isSubmitting: boolean;
  isFormEnabled: boolean;
  searchResult: { nome_do_produto: string; peso_do_produto: number } | null;
}

export function ProductForm({
  form,
  onSubmit,
  isSubmitting,
  isFormEnabled,
  searchResult,
}: ProductFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <Card className={!isFormEnabled ? "opacity-50" : ""}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LuPackage className="h-5 w-5" />
          Informações do Produto
        </CardTitle>
        <CardDescription>
          {!isFormEnabled
            ? "Digite ou escaneie um EAN para habilitar o formulário"
            : searchResult
              ? "Produto encontrado - edite as informações conforme necessário"
              : "Produto não encontrado - preencha todas as informações"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="nome_do_produto" className="flex items-center gap-2">
                <MdDriveFileRenameOutline className="h-4 w-4" />
                Nome do Produto *</Label>
              <Input
                {...register("nome_do_produto")}
                id="nome_do_produto"
                placeholder="Ex: Arroz Branco Tipo 1"
                disabled={!isFormEnabled}
              />
              {errors.nome_do_produto && (
                <p className="text-sm text-red-500">
                  {errors.nome_do_produto.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="data_de_validade_do_produto"
                className="flex items-center gap-2"
              >
                <LuCalendarDays className="h-4 w-4" />
                Data de Validade *
              </Label>
              <Input
                {...register("data_de_validade_do_produto")}
                id="data_de_validade_do_produto"
                type="date"
                min={new Date().toISOString().split("T")[0]}
                disabled={!isFormEnabled}
              />
              {errors.data_de_validade_do_produto && (
                <p className="text-sm text-red-500">
                  {errors.data_de_validade_do_produto.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="lote_do_produto"
                className="flex items-center gap-2"
              >
                <LuHash className="h-4 w-4" />
                Lote do Produto *
              </Label>
              <Input
                {...register("lote_do_produto")}
                id="lote_do_produto"
                placeholder="Ex: L2024001"
                disabled={!isFormEnabled}
              />
              {errors.lote_do_produto && (
                <p className="text-sm text-red-500">
                  {errors.lote_do_produto.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="quantidade_em_estoque"
                className="flex items-center gap-2"
              >
                <GoNumber className="h-4 w-4" />
                Quantidade em Estoque *
              </Label>
              <Input
                {...register("quantidade_em_estoque", { valueAsNumber: true })}
                id="quantidade_em_estoque"
                type="number"
                step="1"
                min="1"
                placeholder="Ex: 50"
                disabled={!isFormEnabled}
              />
              {errors.quantidade_em_estoque && (
                <p className="text-sm text-red-500">
                  {errors.quantidade_em_estoque.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="peso_do_produto"
                className="flex items-center gap-2"
              >
                <LuWeight className="h-4 w-4" />
                Peso (kg) *
              </Label>
              <Input
                {...register("peso_do_produto", { valueAsNumber: true })}
                id="peso_do_produto"
                type="number"
                step="0.001"
                min="0.001"
                placeholder="Ex: 1.5"
                disabled={!isFormEnabled}
              />
              {errors.peso_do_produto && (
                <p className="text-sm text-red-500">
                  {errors.peso_do_produto.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting || !isFormEnabled}
              className="flex-1"
            >
              {isSubmitting ? "Cadastrando..." : "Cadastrar Produto"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
              disabled={isSubmitting || !isFormEnabled}
            >
              Limpar Formulário
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
