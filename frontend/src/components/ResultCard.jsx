import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ShieldCheck,
  Calendar,
  RotateCcw,
  Trash2,
  ImageOff,
  Activity,
  ShieldAlert,
  Sprout
} from 'lucide-react';
import { useLanguage } from '../i18n';
import { ConfidenceBar } from './ConfidenceBar';

export const ResultCard = ({ scan, onNewScan, onDeleteScan }) => {
  const { t } = useLanguage();

  if (!scan) return null;

  const {
    id,
    image_url,
    image_missing,
    status,
    plant_name,
    condition_name,
    is_healthy,
    confidence,
    top3 = [],
    report = {},
    disclaimer,
    created_at
  } = scan;

  const isConfident = status === 'confident';
  const isUncertain = status === 'uncertain';
  const isUnsupported = status === 'unsupported';

  // Format date
  const formattedDate = created_at
    ? new Date(created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '';

  return (
    <div className="bg-white rounded-3xl border border-forest/10 shadow-premium overflow-hidden transition-all animate-in fade-in duration-200">
      {/* Top Banner for Status */}
      {isUncertain && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-3.5 flex items-center gap-3 text-amber-900 text-xs sm:text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <span>{t('result.uncertainNotice')}</span>
        </div>
      )}

      {isUnsupported && (
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-3.5 flex items-center gap-3 text-slate-800 text-xs sm:text-sm">
          <HelpCircle className="w-5 h-5 text-slate-600 flex-shrink-0" />
          <span>{t('result.unsupportedNotice')}</span>
        </div>
      )}

      <div className="p-6 sm:p-8 space-y-8">
        {/* Header / Main identification strip */}
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
          {/* Image preview */}
          <div className="w-full md:w-56 h-56 rounded-2xl bg-forest/5 overflow-hidden flex-shrink-0 border border-forest/10 flex items-center justify-center relative shadow-sm">
            {!image_missing && image_url ? (
              <img
                src={image_url}
                alt={condition_name || plant_name || 'Diagnosed leaf'}
                className="w-full h-full object-cover rounded-2xl"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-4 text-center text-soft-light gap-2">
                <ImageOff className="w-8 h-8 text-soft-light" />
                <span className="text-xs">{t('result.imageMissing')}</span>
              </div>
            )}
          </div>

          {/* Plant & Condition details */}
          <div className="flex-1 space-y-3 w-full">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {is_healthy === true && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-leaf/15 text-leaf-dark border border-leaf/30">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t('result.statusHealthy')}
                  </span>
                )}
                {is_healthy === false && !isUnsupported && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    <Activity className="w-3.5 h-3.5" />
                    {t('result.statusDiseased')}
                  </span>
                )}
                {isUnsupported && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-300">
                    <HelpCircle className="w-3.5 h-3.5" />
                    {t('result.statusUnsupported')}
                  </span>
                )}
                {isUncertain && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {t('result.statusUncertain')}
                  </span>
                )}
              </div>

              {formattedDate && (
                <div className="flex items-center gap-1 text-xs text-soft-muted">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{formattedDate}</span>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-forest tracking-tight">
                {condition_name || (isUnsupported ? t('result.statusUnsupported') : t('result.title'))}
              </h2>
              {plant_name && (
                <p className="text-sm sm:text-base font-semibold text-soft-muted mt-0.5 flex items-center gap-1.5">
                  <Sprout className="w-4 h-4 text-leaf" />
                  {plant_name}
                </p>
              )}
            </div>

            {/* Confidence bar */}
            {!isUnsupported && confidence !== null && confidence !== undefined && (
              <div className="pt-2 max-w-md">
                <ConfidenceBar confidence={confidence} />
              </div>
            )}
          </div>
        </div>

        {/* Top-3 Breakdown */}
        {top3 && top3.length > 0 && !isUnsupported && (
          <div className="bg-forest/5 rounded-2xl p-4 sm:p-5 border border-forest/10 space-y-3">
            <h4 className="text-xs font-bold text-forest uppercase tracking-wider">
              {t('result.top3Title')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {top3.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-3 border border-forest/10 shadow-sm flex items-center justify-between"
                >
                  <span className="text-xs font-medium text-soft truncate mr-2" title={item.label}>
                    {item.label}
                  </span>
                  <span className="text-xs font-bold text-forest bg-forest/10 px-2 py-0.5 rounded-full">
                    {Math.round(item.confidence * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Report Description */}
        {report.description && (
          <div className="prose prose-sm max-w-none text-soft-muted leading-relaxed">
            <p className="text-sm sm:text-base bg-cream/70 p-4 sm:p-5 rounded-2xl border border-forest/10 text-soft">
              {report.description}
            </p>
          </div>
        )}

        {/* Section Accordions / Cards: Symptoms, Prevention, Management, Care Tips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Symptoms */}
          {report.symptoms && report.symptoms.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-forest/10 shadow-subtle space-y-3">
              <h4 className="text-sm font-bold text-forest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                {t('result.symptoms')}
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-soft-muted">
                {report.symptoms.map((sym, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-forest mt-1">•</span>
                    <span>{sym}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Prevention */}
          {report.prevention && report.prevention.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-forest/10 shadow-subtle space-y-3">
              <h4 className="text-sm font-bold text-forest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-leaf" />
                {t('result.prevention')}
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-soft-muted">
                {report.prevention.map((prev, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-forest mt-1">•</span>
                    <span>{prev}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Management */}
          {report.management && report.management.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-forest/10 shadow-subtle space-y-3">
              <h4 className="text-sm font-bold text-forest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                {t('result.management')}
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-soft-muted">
                {report.management.map((mgmt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-forest mt-1">•</span>
                    <span>{mgmt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Care Tips */}
          {report.care_tips && report.care_tips.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-forest/10 shadow-subtle space-y-3">
              <h4 className="text-sm font-bold text-forest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-forest" />
                {t('result.careTips')}
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-soft-muted">
                {report.care_tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-forest mt-1">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Disclaimer Note */}
        {disclaimer && (
          <div className="bg-amber-50/70 rounded-2xl p-4 sm:p-5 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">{t('result.disclaimerHeading')}: </span>
              <span className="leading-relaxed">{disclaimer}</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-forest/10">
          <button
            type="button"
            onClick={onNewScan}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-forest hover:bg-forest-hover text-white shadow-sm transition"
          >
            <RotateCcw className="w-4 h-4" />
            {t('result.newScan')}
          </button>

          {onDeleteScan && (
            <button
              type="button"
              onClick={onDeleteScan}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 transition"
            >
              <Trash2 className="w-4 h-4" />
              {t('result.deleteScan')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
