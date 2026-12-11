import React from 'react';
import { AlertTriangle, AlertCircle, RefreshCw } from 'lucide-react';
import { useLanguage } from '../i18n';

export const ErrorBanner = ({ error, onRetry, className = '' }) => {
  const { t } = useLanguage();

  if (!error) return null;

  const isModelUnavailable =
    error.code === 'MODEL_UNAVAILABLE' ||
    (typeof error === 'string' && error.includes('MODEL_UNAVAILABLE'));

  if (isModelUnavailable) {
    return (
      <div className={`rounded-2xl bg-amber-50 border border-amber-200 p-4 sm:p-5 shadow-sm ${className}`}>
        <div className="flex items-start gap-3.5">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-amber-900">
              {t('diagnose.title')} Unavailable
            </h4>
            <p className="text-xs sm:text-sm text-amber-800 mt-1 leading-relaxed">
              {t('diagnose.modelUnavailableBanner')}
            </p>
          </div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-amber-900 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t('errors.retry')}
            </button>
          )}
        </div>
      </div>
    );
  }

  const message =
    error.message ||
    (typeof error === 'string' ? error : t('errors.generic'));

  return (
    <div className={`rounded-2xl bg-red-50 border border-red-200 p-4 sm:p-5 shadow-sm ${className}`}>
      <div className="flex items-start gap-3.5">
        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="text-sm font-bold text-red-900">
            {error.code ? `${error.code}` : 'Error'}
          </h4>
          <p className="text-xs sm:text-sm text-red-800 mt-1 leading-relaxed">
            {message}
          </p>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-100 hover:bg-red-200 text-red-900 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t('errors.retry')}
          </button>
        )}
      </div>
    </div>
  );
};
