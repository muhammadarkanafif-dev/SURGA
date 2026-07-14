import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { LanguageContext } from '../context/LanguageContext';
import { ShieldAlert } from 'lucide-react';

export const ForbiddenPage = () => {
  const { t } = useContext(LanguageContext);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center p-6">
      <div className="rounded-full bg-red-50 dark:bg-red-950/20 p-6 mb-6 text-red-500 animate-pulse">
        <ShieldAlert className="h-16 w-16" />
      </div>
      <h1 className="text-4xl font-extrabold font-display mb-2 text-text-main">403 - {t('forbidden')}</h1>
      <p className="text-text-muted mb-8 max-w-md">{t('forbiddenDesc')}</p>
      <Link
        to="/"
        className="rounded-full bg-primary hover:bg-primary-hover px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all"
      >
        {t('backToHome')}
      </Link>
    </div>
  );
};
export default ForbiddenPage;
