"use client";

import { Suspense } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import SignUpForm from "@/app/components/auth/SignUpForm";

function SignUpFormWrapper() {
  return <SignUpForm />;
}

export default function SignUpContent() {
  return (
    <div className="min-h-screen bg-[#E8ECED] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white shadow-lg">
        <CardHeader className="text-center pb-4">
          <h1 className="text-2xl font-bold text-gray-900">Criar Conta</h1>
          <p className="text-sm text-muted-foreground">
            Crie sua conta para acessar o sistema
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          <Suspense
            fallback={
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              </div>
            }
          >
            <SignUpFormWrapper />
          </Suspense>

          <Separator />

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Já tem uma conta? </span>
            <Link
              href="/sign-in"
              className="font-medium text-primary hover:underline"
            >
              Faça login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
