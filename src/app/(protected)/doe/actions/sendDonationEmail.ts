"use server";

import { DonationProduct, CollectionData } from "../types";
import { Resend } from "resend";
import { DonationEmailTemplate } from "../components/donation-email-template";

// Inicializa o cliente Resend com a API key do ambiente
const resend = new Resend(process.env.RESEND_API_KEY);

// Email do admin que receberá notificações de doações
const ADMIN_EMAIL = "contato@prazozero.com.br";
// Email de origem (sender) das mensagens
const FROM_EMAIL = "contato@prazozero.com.br";

interface SendDonationEmailParams {
  donationProducts: DonationProduct[];
  collectionData: CollectionData;
}

/**
 * Envia um e-mail com os detalhes da doação para o sistema e para o doador
 */
export async function sendDonationEmail({ 
  donationProducts, 
  collectionData 
}: SendDonationEmailParams): Promise<{ success: boolean; message: string }> {
  try {
    // Log para desenvolvimento
    console.log('Enviando e-mail de doação:', {
      destinatário: collectionData.name,
      email: collectionData.email,
      produtos: donationProducts.map(item => ({
        nome: item.product.nome_do_produto,
        quantidade: item.quantity,
      })),
    });
    
    // Enviar e-mail para o admin
    const adminEmailResponse = await resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `Nova doação de ${collectionData.name}`,
      react: DonationEmailTemplate({ 
        donationProducts, 
        collectionData, 
        isRecipientAdmin: true 
      }),
    });
    
    // Enviar e-mail de confirmação para o doador
    const userEmailResponse = await resend.emails.send({
      from: FROM_EMAIL,
      to: collectionData.email,
      subject: "Obrigado pela sua doação!",
      react: DonationEmailTemplate({ 
        donationProducts, 
        collectionData, 
        isRecipientAdmin: false 
      }),
    });
    
    // Verificar se os e-mails foram enviados com sucesso
    if (!adminEmailResponse.data?.id || !userEmailResponse.data?.id) {
      console.error('Erro ao enviar e-mails:', { 
        adminError: adminEmailResponse.error, 
        userError: userEmailResponse.error 
      });
      throw new Error('Falha ao enviar e-mails');
    }

    // Aqui você implementaria a atualização do estoque no banco de dados
    // por exemplo, usando uma chamada para uma API ou Server Action:
    // await updateProductStock(donationProducts);

    return { 
      success: true, 
      message: "Sua doação foi registrada com sucesso! Entraremos em contato em breve para organizar a coleta." 
    };
  } catch (error) {
    console.error('Erro ao processar doação:', error);
    return {
      success: false,
      message: "Ocorreu um erro ao processar sua doação. Por favor, tente novamente."
    };
  }
}

/**
 * Função para atualizar o estoque dos produtos após a doação
 * Esta seria a implementação real para atualizar o banco de dados
 */
// async function updateProductStock(donationProducts: DonationProduct[]): Promise<void> {
  // Implementação para atualizar o estoque no banco de dados
  // Exemplo utilizando uma API REST ou supabase
  /*
  for (const item of donationProducts) {
    await supabase
      .from('produtos')
      .update({ 
        quantidade_em_estoque: item.product.quantidade_em_estoque - item.quantity 
      })
      .eq('id', item.product.id);
  }
  */
// }
