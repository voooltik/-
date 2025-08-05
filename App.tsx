import React, { useState, useEffect } from 'react';
import { TelegramAuth } from './components/TelegramAuth';
import { MobileNavigation } from './components/MobileNavigation';
import { PhotoUpload } from './components/PhotoUpload';
import { FairFeed } from './components/FairFeed';
import { TopPhotos } from './components/TopPhotos';
import { UserProfile } from './components/UserProfile';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

interface Photo {
  id: string;
  url: string;
  likes: number;
  author: string;
  authorId?: number;
}

export default function App() {
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [activeTab, setActiveTab] = useState<'feed' | 'upload' | 'top' | 'profile'>('feed');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  // Настройка темы и Telegram WebApp
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      
      // Определяем тему
      const isDark = tg.colorScheme === 'dark';
      setIsDarkTheme(isDark);
      
      // Применяем тему
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      // Настраиваем CSS переменные из Telegram
      const themeParams = tg.themeParams;
      if (themeParams.bg_color) {
        document.documentElement.style.setProperty('--tg-theme-bg-color', themeParams.bg_color);
      }
      if (themeParams.text_color) {
        document.documentElement.style.setProperty('--tg-theme-text-color', themeParams.text_color);
      }
      if (themeParams.secondary_bg_color) {
        document.documentElement.style.setProperty('--tg-theme-secondary-bg-color', themeParams.secondary_bg_color);
      }
    } else {
      // Fallback для разработки вне Telegram
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDarkTheme(prefersDark);
      if (prefersDark) {
        document.documentElement.classList.add('dark');
      }
    }
  }, []);

  const handleAuth = (telegramUser: TelegramUser) => {
    setUser(telegramUser);
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('feed');
  };

  const handlePhotoUploaded = (newPhoto: Photo) => {
    setPhotos(prev => [...prev, newPhoto]);
    setActiveTab('feed');
  };

  const handleUpdatePhoto = (photoId: string, updates: Partial<Photo>) => {
    setPhotos(prev => 
      prev.map(photo => 
        photo.id === photoId ? { ...photo, ...updates } : photo
      )
    );
  };

  if (!user) {
    return <TelegramAuth onAuth={handleAuth} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'upload':
        return (
          <PhotoUpload 
            onPhotoUploaded={handlePhotoUploaded}
            currentUser={user}
          />
        );
      case 'top':
        return <TopPhotos photos={photos} />;
      case 'profile':
        return (
          <UserProfile 
            user={user}
            photos={photos}
            onLogout={handleLogout}
          />
        );
      case 'feed':
      default:
        return (
          <FairFeed 
            photos={photos} 
            onUpdatePhoto={handleUpdatePhoto}
            currentUserId={user.id}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">      
      <main className="container mx-auto px-4 py-6 max-w-md">
        {renderContent()}
      </main>
      
      <MobileNavigation 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        photoCount={photos.length}
      />
    </div>
  );
}