import React, { useEffect, useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { User, Star } from 'lucide-react';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

interface TelegramAuthProps {
  onAuth: (user: TelegramUser) => void;
}

// Объявляем глобальные типы для Telegram WebApp
declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        initDataUnsafe: {
          user?: TelegramUser;
        };
        ready: () => void;
        expand: () => void;
        themeParams: {
          bg_color?: string;
          text_color?: string;
          hint_color?: string;
          link_color?: string;
          button_color?: string;
          button_text_color?: string;
          secondary_bg_color?: string;
        };
        colorScheme: 'light' | 'dark';
      };
    };
  }
}

export function TelegramAuth({ onAuth }: TelegramAuthProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Проверяем, запущено ли приложение в Telegram
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();

      // Проверяем наличие пользователя
      if (tg.initDataUnsafe?.user) {
        onAuth(tg.initDataUnsafe.user);
      } else {
        setError('Не удалось получить данные пользователя из Telegram');
        setIsLoading(false);
      }
    } else {
      setError('Приложение должно запускаться из Telegram');
      setIsLoading(false);
    }
  }, [onAuth]);

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    
    setTimeout(() => {
      if (window.Telegram?.WebApp?.initDataUnsafe?.user) {
        onAuth(window.Telegram.WebApp.initDataUnsafe.user);
      } else {
        setError('Не удалось получить данные пользователя из Telegram');
        setIsLoading(false);
      }
    }, 500);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-sm p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="mb-2">Конкурс Красоты</h1>
            <p className="text-sm text-muted-foreground">
              Инициализация...
            </p>
          </div>
          <div className="flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-sm p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-destructive rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-destructive-foreground" />
            </div>
            <h1 className="mb-2">Ошибка</h1>
            <p className="text-sm text-muted-foreground mb-4">
              {error}
            </p>
          </div>
          
          <Button onClick={handleRetry} className="w-full">
            <User className="w-4 h-4 mr-2" />
            Повторить
          </Button>
          
          <p className="text-xs text-muted-foreground mt-4">
            Убедитесь, что приложение запущено из Telegram
          </p>
        </Card>
      </div>
    );
  }

  return null;
}