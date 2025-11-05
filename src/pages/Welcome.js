import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import Button from '../components/UI/Button';

const Welcome = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'fr' ? 'ar' : 'fr';
    i18n.changeLanguage(newLang);
  };

  return (
    <div className="min-h-screen flex flex-col bg-lightLavender">
      {/* Language Toggle */}
      <div className="absolute top-4 right-4">
        <button
          onClick={toggleLanguage}
          className="flex items-center space-x-1 rtl:space-x-reverse px-4 py-2 bg-white rounded-full shadow-sm text-sm font-medium text-gray-700"
        >
          <span className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100">
            🌐
          </span>
          <span>{i18n.language === 'fr' ? 'FR / AR' : 'AR / FR'}</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* Logo */}
        <div className="mb-8">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-md">
            <Calendar className="h-12 w-12 text-primary-400" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl font-bold text-center text-darkText mb-2">
          {t('welcome.title', 'Welcome to')}
          <br />
          PlanifPro
        </h1>

        {/* Subtitle */}
        <p className="text-center text-lightText max-w-xs mb-16">
          {t('welcome.subtitle', 'Organize your appointments, save time, and offer better customer service.')}
        </p>

        {/* Buttons */}
        <div className="w-full max-w-xs space-y-4">
          <Button
            variant="light"
            size="lg"
            fullWidth
            onClick={() => navigate('/login')}
          >
            {t('auth.login', 'Log In')}
          </Button>

          <Button
            variant="white"
            size="lg"
            fullWidth
            onClick={() => navigate('/signup')}
          >
            {t('auth.signup', 'Sign Up')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
