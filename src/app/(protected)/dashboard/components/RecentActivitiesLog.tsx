"use client";

import React from "react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { LuCircle, LuMinus, LuRefreshCw, LuClock } from "react-icons/lu";

interface Activity {
  id: string;
  type: "added" | "updated" | "removed";
  productName: string;
  timestamp: Date;
  details?: string;
}

interface RecentActivitiesLogProps {
  activities: Activity[];
}

export function RecentActivitiesLog({ activities }: RecentActivitiesLogProps) {
  const getActivityIcon = (type: Activity["type"]) => {
    switch (type) {
      case "added":
        return <LuCircle className="w-5 h-5 text-green-500" />;
      case "updated":
        return <LuRefreshCw className="w-5 h-5 text-blue-500" />;
      case "removed":
        return <LuMinus className="w-5 h-5 text-red-500" />;
      default:
        return <LuClock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getActivityText = (activity: Activity) => {
    switch (activity.type) {
      case "added":
        return `Produto adicionado: ${activity.productName}`;
      case "updated":
        return `Produto atualizado: ${activity.productName}`;
      case "removed":
        return `Produto removido: ${activity.productName}`;
      default:
        return `Ação desconhecida: ${activity.productName}`;
    }
  };

  const formatTimeAgo = (date: Date) => {
    try {
      return formatDistanceToNow(date, {
        addSuffix: true,
        locale: ptBR,
      });
    } catch (error) {
      console.error("Erro ao formatar data:", error);
      return "data desconhecida";
    }
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Logs de Atividades
      </h2>

      {activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <LuClock className="w-12 h-12 text-gray-300 mb-2" />
          <p className="text-gray-500">
            Não há atividades recentes para exibir.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {activities.map((activity) => (
            <div key={activity.id} className="py-4 flex items-start">
              <div className="flex-shrink-0 mr-3">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-grow min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  {getActivityText(activity)}
                </p>
                {activity.details && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    {activity.details}
                  </p>
                )}
              </div>
              <div className="flex-shrink-0 ml-3">
                <p className="text-xs text-gray-500 whitespace-nowrap">
                  {formatTimeAgo(activity.timestamp)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <button className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
          Ver histórico completo
        </button>
      </div>
    </div>
  );
}
