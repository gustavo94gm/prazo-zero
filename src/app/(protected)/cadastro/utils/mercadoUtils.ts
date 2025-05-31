export function generateMercadoReference(userId: string): number {
  const userIdHash = userId.replace(/-/g, "");
  return (parseInt(userIdHash.slice(0, 8), 16) % 999999) + 1;
}
