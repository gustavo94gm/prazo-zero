import React from "react";

type StatusType = "normal" | "near_expiration" | "expired";

interface ProductStatusBadgeProps {
  status: StatusType;
  daysUntilExpiration?: number;
}

export function ProductStatusBadge({
  status,
  daysUntilExpiration,
}: ProductStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case "normal":
        return {
          bgColor: "bg-green-100",
          textColor: "text-green-800",
          borderColor: "border-green-200",
          label: "Normal",
          detail: "Produto dentro do prazo",
        };
      case "near_expiration":
        return {
          bgColor: "bg-yellow-100",
          textColor: "text-yellow-800",
          borderColor: "border-yellow-200",
          label: "Próximo ao Vencimento",
          detail: `${daysUntilExpiration} dia${
            daysUntilExpiration === 1 ? "" : "s"
          } restante${daysUntilExpiration === 1 ? "" : "s"}`,
        };
      case "expired":
        return {
          bgColor: "bg-red-100",
          textColor: "text-red-800",
          borderColor: "border-red-200",
          label: "Vencido",
          detail: `Vencido há ${Math.abs(daysUntilExpiration || 0)} dia${
            Math.abs(daysUntilExpiration || 0) === 1 ? "" : "s"
          }`,
        };
      default:
        return {
          bgColor: "bg-gray-100",
          textColor: "text-gray-800",
          borderColor: "border-gray-200",
          label: "Desconhecido",
          detail: "",
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div
      className={`flex flex-col items-center px-3 py-1 rounded-md ${config.bgColor} ${config.textColor} border ${config.borderColor}`}
    >
      <span className="font-medium">{config.label}</span>
      {config.detail && <span className="text-xs mt-1">{config.detail}</span>}
    </div>
  );
}
