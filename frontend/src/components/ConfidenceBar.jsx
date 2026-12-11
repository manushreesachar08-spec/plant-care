import React, { useState } from 'react';
import { HelpCircle, X, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../i18n';

export const ConfidenceBar = ({ confidence = 0, showTooltip = true }) => {
  const { t } = useLanguage();
  const [tooltipOpen, setTooltipOpen] = useState(false);

  const percentage = Math.round((confidence || 0) * 100);

  // Determine bar colour based on confidence level
  let barColor = 'bg-leaf';
  let badgeColor = 'text-leaf-dark bg-leaf/10';
  if (confidence < 0.40) {
    barColor = 'bg-gray-400';
    badgeColor = 'text-gray-700 bg-gray-100';
  } else if (confidence < 0.70) {
    barColor = 'bg-amber-500';
    badgeColor = 'text-amber-800 bg-amber-100';
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <div className="flex items-center gap-1.5 font-medium text-soft">
          <span>{t('result.confidence')}</span>
          {showTooltip && (
            <button
              type="button"
              onClick={() => setTooltipOpen(true)}
              className="text-soft-muted hover:text-forest transition inline-flex items-center p-0.5"
              aria-label="Explain confidence score"
              title={t('diagnose.whyConfidence')}
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${badgeColor}`}>
          {percentage}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-forest/5 h-2.5 rounded-full overflow-hidden">
        <div
          className={`h-full ${barColor} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
        />
      </div>

      {/* Explanation Tooltip Modal */}
      {tooltipOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-premium border border-forest/10 relative">
            <button
              onClick={() => setTooltipOpen(false)}
              className="absolute top-4 right-4 p-1 text-soft-light hover:text-soft rounded-lg hover:bg-forest/5 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-10 h-10 rounded-xl bg-forest/10 flex items-center justify-center text-forest mb-3">
              <ShieldAlert className="w-5 h-5 text-forest" />
            </div>

            <h4 className="text-base font-bold text-soft mb-2">
              {t('diagnose.confidenceTooltipTitle')}
            </h4>
            <p className="text-xs sm:text-sm text-soft-muted leading-relaxed mb-5">
              {t('diagnose.confidenceTooltipText')}
            </p>

            <button
              onClick={() => setTooltipOpen(false)}
              className="w-full py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white text-xs font-semibold tracking-wide transition shadow-sm"
            >
              {t('diagnose.closeTooltip')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
