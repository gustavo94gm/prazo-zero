import { useState, useEffect } from 'react';
import { getUserId, getAccessToken } from '@prazo-zero/session';
import type {
  UserPreferences,
  UpdateUserPreferencesRequest,
} from '../types/user-preferences';

const API_BASE_URL =
  import.meta.env.MODE === 'production'
    ? 'https://persons.prazozero.com.br'
    : 'http://localhost:3002';

export function useUserPreferences() {
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPreferences = async () => {
    const userId = getUserId();
    const token = getAccessToken();

    if (!userId || !token) {
      setError('Usuário não autenticado');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/users/${userId}/preferences`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar preferências');
      }

      const data = await response.json();
      setPreferences(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const updatePreferences = async (updates: UpdateUserPreferencesRequest) => {
    const userId = getUserId();
    const token = getAccessToken();

    if (!userId || !token) {
      setError('Usuário não autenticado');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/users/${userId}/preferences`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updates),
        }
      );

      if (!response.ok) {
        throw new Error('Erro ao atualizar preferências');
      }

      const data = await response.json();
      setPreferences(data);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreferences();
  }, []);

  return {
    preferences,
    loading,
    error,
    updatePreferences,
    refetch: fetchPreferences,
  };
}
