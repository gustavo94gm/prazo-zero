"use client";

import { useState } from "react";
import { useDonation } from "../context/DonationContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { LuBadgeCheck, LuLoader, LuPackageCheck } from "react-icons/lu";
import { sendDonationEmail } from "../actions/sendDonationEmail";

export function ReviewTab() {
  const { donationProducts, collectionData, goToPreviousTab, reset } =
    useDonation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Calcula o total de itens doados
  const totalItems = donationProducts.reduce(
    (acc, item) => acc + item.quantity,
    0
  );

  const handleSubmission = async () => {
    setIsSubmitting(true);
    setResult(null);

    try {
      const response = await sendDonationEmail({
        donationProducts,
        collectionData,
      });

      setResult(response);

      if (response.success) {
        // Limpa os dados após submissão bem-sucedida
        setTimeout(() => {
          reset();
        }, 3000);
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Ocorreu um erro ao processar sua doação. Tente novamente.";

      setResult({
        success: false,
        message: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Se a submissão foi bem-sucedida, mostra mensagem de sucesso
  if (result?.success) {
    return (
      <Card className="w-full">
        <CardContent className="pt-6 flex flex-col items-center justify-center text-center">
          <div className="rounded-full bg-green-100 p-3 mb-4">
            <LuBadgeCheck className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Doação Confirmada!</h2>
          <p className="text-muted-foreground mb-6">
            Agradecemos sua contribuição. Entraremos em contato para organizar a
            coleta.
          </p>
          <Button onClick={() => reset()}>Fazer nova doação</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LuPackageCheck className="h-5 w-5" />
          Revisar e Confirmar Doação
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <section>
          <h3 className="font-semibold text-lg mb-3">Produtos Selecionados</h3>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Validade</TableHead>
                  <TableHead>Quantidade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donationProducts.map((item) => (
                  <TableRow key={item.product.id}>
                    <TableCell className="font-medium">
                      {item.product.nome_do_produto}
                    </TableCell>
                    <TableCell>
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {format(
                        new Date(
                          item.product.data_de_validade ||
                            (item.product as any).data_de_validade_do_produto ||
                            ""
                        ),
                        "dd/MM/yyyy",
                        {
                          locale: ptBR,
                        }
                      )}
                    </TableCell>
                    <TableCell>{item.quantity}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={2} className="text-right font-semibold">
                    Total:
                  </TableCell>
                  <TableCell className="font-semibold">
                    {totalItems} item(ns)
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </section>

        <section>
          <h3 className="font-semibold text-lg mb-3">Dados de Coleta</h3>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="py-1">
              <dt className="font-medium text-muted-foreground">
                Responsável:
              </dt>
              <dd>{collectionData.name}</dd>
            </div>
            <div className="py-1">
              <dt className="font-medium text-muted-foreground">E-mail:</dt>
              <dd>{collectionData.email}</dd>
            </div>
            <div className="py-1">
              <dt className="font-medium text-muted-foreground">Telefone:</dt>
              <dd>{collectionData.phone}</dd>
            </div>
            <div className="py-1">
              <dt className="font-medium text-muted-foreground">
                Endereço completo:
              </dt>
              <dd>
                {collectionData.address}, {collectionData.city} -{" "}
                {collectionData.state}, {collectionData.zip}
              </dd>
            </div>
          </dl>
        </section>

        {result?.success === false && (
          <div className="rounded-md bg-red-50 p-4 border border-red-200">
            <p className="text-red-700">{result.message}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button
          variant="outline"
          onClick={goToPreviousTab}
          disabled={isSubmitting}
        >
          Voltar: Dados de Coleta
        </Button>
        <Button
          onClick={handleSubmission}
          disabled={isSubmitting}
          className="relative"
        >
          {isSubmitting && <LuLoader className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? "Enviando..." : "Confirmar Doação"}
        </Button>
      </CardFooter>
    </Card>
  );
}
