/**
 * Utilitários para codificação e decodificação de parâmetros na URL
 * Implementação personalizada para substituir o uso da biblioteca nuqs
 */

/**
 * Serializador para o email
 */
export const createEmailParam = {
  // Codifica o email para uso na URL (base64)
  encode: (email: string): string => {
    if (!email) return "";
    // Usamos Buffer para compatibilidade com Node.js e universal encoding
    return Buffer.from(email).toString("base64").replace(/=/g, "");
  },

  // Decodifica o email da URL
  decode: (encoded: string): string => {
    if (!encoded) return "";
    try {
      // Adicionamos padding se necessário
      const paddedEncoded = encoded.padEnd(
        encoded.length + ((4 - (encoded.length % 4)) % 4),
        "="
      );
      return Buffer.from(paddedEncoded, "base64").toString("utf-8");
    } catch (error) {
      console.error("Erro ao decodificar email:", error);
      return "";
    }
  },
};
