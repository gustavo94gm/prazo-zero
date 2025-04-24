import * as React from "react";
import { DonationProduct, CollectionData } from "../types";

interface DonationEmailTemplateProps {
  donationProducts: DonationProduct[];
  collectionData: CollectionData;
  isRecipientAdmin?: boolean;
}

export const DonationEmailTemplate = ({
  donationProducts,
  collectionData,
  isRecipientAdmin = false,
}: Readonly<DonationEmailTemplateProps>) => {
  return (
    <div style={{
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '24px',
      maxWidth: '600px',
      margin: '0 auto',
    }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h1 style={{ color: '#1a4d66', fontSize: '24px', margin: '0 0 12px' }}>
          {isRecipientAdmin 
            ? 'Nova Doação Recebida!' 
            : 'Agradecemos pela sua Doação!'}
        </h1>
        <p style={{ fontSize: '16px', color: '#555' }}>
          {isRecipientAdmin
            ? `O usuário ${collectionData.name} realizou uma doação.`
            : 'Sua doação foi registrada com sucesso!'}
        </p>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '18px', color: '#1a4d66', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
          Dados da Coleta
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ padding: '8px 0', color: '#555', width: '120px' }}>Nome:</td>
              <td style={{ padding: '8px 0' }}>{collectionData.name}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px 0', color: '#555' }}>Email:</td>
              <td style={{ padding: '8px 0' }}>{collectionData.email}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px 0', color: '#555' }}>Telefone:</td>
              <td style={{ padding: '8px 0' }}>{collectionData.phone}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px 0', color: '#555' }}>Endereço:</td>
              <td style={{ padding: '8px 0' }}>
                {collectionData.address}, {collectionData.city}/{collectionData.state} - CEP: {collectionData.zip}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div>
        <h2 style={{ fontSize: '18px', color: '#1a4d66', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
          Itens Doados
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
              <th style={{ textAlign: 'left', padding: '12px 8px', color: '#555', fontWeight: 500 }}>Produto</th>
              <th style={{ textAlign: 'right', padding: '12px 8px', color: '#555', fontWeight: 500 }}>Quantidade</th>
            </tr>
          </thead>
          <tbody>
            {donationProducts.map((item, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: '12px 8px' }}>{item.product.nome_do_produto}</td>
                <td style={{ padding: '12px 8px', textAlign: 'right' }}>{item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '32px', textAlign: 'center', color: '#555', fontSize: '14px' }}>
        <p>
          {isRecipientAdmin
            ? 'Entre em contato com o doador para organizar a coleta.'
            : 'Entraremos em contato em breve para organizar a coleta dos itens doados.'}
        </p>
        <p style={{ marginTop: '16px' }}>
          Prazo Zero &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
};
