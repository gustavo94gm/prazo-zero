import React from "react";
import { EmailTemplate } from "@/app/(protected)/components/email-template";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST() {
  try {
    // Criando o elemento React explicitamente para evitar problemas de tipagem
    const emailComponent = React.createElement(EmailTemplate, {
      firstName: "John",
    });

    const { data, error } = await resend.emails.send({
      from: "Prazo-zero <onboarding@resend.dev>",
      to: ["gustavomueller94@gmail.com"],
      subject: "Doação de Produtos do Mercado Parceiro Prazo-zero",
      react: emailComponent,
    });

    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    return Response.json({ error }, { status: 500 });
  }
}
