import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Trash2, ImageOff, CheckCircle2, Activity, HelpCircle, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../i18n';

export const ScanTable = ({
  scans = [],
  total = 0,
  page = 1,
  pageSize = 10,
  onPageChange,
  onDeleteClick
}) => {
  const { t } = useLanguage();

  const totalPages = Math.ceil(total / pageSize) || 1;

  const renderStatusBadge = (status, is_healthy) => {
    if (is_healthy === true) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-leaf/15 text-leaf-dark border border-leaf/30">
          <CheckCircle2 className="w-3 h-3" />
          {t('result.statusHealthy')}
        </span>
      );
    }
    if (status === 'uncertain') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
          <AlertTriangle className="w-3 h-3" />
          {t('result.statusUncertain')}
        </span>
      );
    }
    if (status === 'unsupported') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
          <HelpCircle className="w-3 h-3" />
          {t('result.statusUnsupported')}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        <Activity className="w-3 h-3" />
        {t('result.statusDiseased')}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-subtle">
        <table className="min-w-full divide-y divide-forest/10 text-left text-xs sm:text-sm">
          <thead className="bg-forest/5 text-forest font-bold">
            <tr>
              <th scope="col" className="px-5 py-3.5">{t('history.thThumbnail')}</th>
              <th scope="col" className="px-5 py-3.5">{t('history.thPlant')}</th>
              <th scope="col" className="px-5 py-3.5">{t('history.thCondition')}</th>
              <th scope="col" className="px-5 py-3.5">{t('history.thStatus')}</th>
              <th scope="col" className="px-5 py-3.5">{t('history.thConfidence')}</th>
              <th scope="col" className="px-5 py-3.5">{t('history.thDate')}</th>
              <th scope="col" className="px-5 py-3.5 text-right">{t('history.thActions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest/5 text-soft">
            {scans.map((scan) => {
              const formattedDate = scan.created_at
                ? new Date(scan.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })
                : '—';

              return (
                <tr key={scan.id} className="hover:bg-forest/5 transition-colors">
                  {/* Thumbnail */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="w-12 h-12 rounded-xl bg-forest/5 overflow-hidden flex items-center justify-center border border-forest/10">
                      {!scan.image_missing && scan.image_url ? (
                        <img
                          src={scan.image_url}
                          alt={scan.plant_name || 'Leaf'}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <ImageOff className="w-5 h-5 text-soft-light" />
                      )}
                    </div>
                  </td>

                  {/* Plant */}
                  <td className="px-5 py-3.5 font-medium whitespace-nowrap">
                    {scan.plant_name || '—'}
                  </td>

                  {/* Condition */}
                  <td className="px-5 py-3.5 font-semibold text-forest">
                    {scan.condition_name || (scan.status === 'unsupported' ? t('result.statusUnsupported') : '—')}
                  </td>

                  {/* Status Badge */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    {renderStatusBadge(scan.status, scan.is_healthy)}
                  </td>

                  {/* Confidence */}
                  <td className="px-5 py-3.5 font-bold whitespace-nowrap">
                    {scan.confidence !== null && scan.confidence !== undefined
                      ? `${Math.round(scan.confidence * 100)}%`
                      : '—'}
                  </td>

                  {/* Date */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-soft-muted">
                    {formattedDate}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-right space-x-2">
                    <Link
                      to={`/diagnose/${scan.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-forest/10 text-forest hover:bg-forest/20 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {t('history.view')}
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDeleteClick(scan.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t('history.delete')}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View */}
      <div className="md:hidden space-y-3">
        {scans.map((scan) => {
          const formattedDate = scan.created_at
            ? new Date(scan.created_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })
            : '—';

          return (
            <div
              key={scan.id}
              className="bg-white rounded-2xl p-4 border border-forest/10 shadow-subtle flex gap-4 items-center"
            >
              <div className="w-16 h-16 rounded-xl bg-forest/5 overflow-hidden flex-shrink-0 flex items-center justify-center border border-forest/10">
                {!scan.image_missing && scan.image_url ? (
                  <img
                    src={scan.image_url}
                    alt={scan.plant_name || 'Leaf'}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <ImageOff className="w-6 h-6 text-soft-light" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs text-soft-muted">{formattedDate}</span>
                  {renderStatusBadge(scan.status, scan.is_healthy)}
                </div>

                <h4 className="text-sm font-bold text-forest truncate">
                  {scan.condition_name || (scan.status === 'unsupported' ? t('result.statusUnsupported') : '—')}
                </h4>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-soft-muted truncate">{scan.plant_name || '—'}</span>
                  {scan.confidence !== null && (
                    <span className="font-bold text-soft">
                      {Math.round(scan.confidence * 100)}%
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-forest/5">
                  <Link
                    to={`/diagnose/${scan.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-forest/10 text-forest hover:bg-forest/20 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {t('history.view')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => onDeleteClick(scan.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t('history.delete')}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 px-2">
          <p className="text-xs sm:text-sm text-soft-muted">
            {t('history.page')} <span className="font-bold text-soft">{page}</span> {t('history.of')}{' '}
            <span className="font-bold text-soft">{totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border border-forest/20 bg-white text-soft hover:bg-forest/5 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {t('history.previous')}
            </button>
            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border border-forest/20 bg-white text-soft hover:bg-forest/5 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {t('history.next')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
