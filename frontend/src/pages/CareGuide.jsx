import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Sprout, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  AlertTriangle, 
  SunMedium, 
  BookOpen,
  ChevronsUpDown
} from 'lucide-react';
import { useLanguage } from '../i18n';
import { api } from '../services/api';
import { Spinner } from '../components/Spinner';
import { ErrorBanner } from '../components/ErrorBanner';
import { EmptyState } from '../components/EmptyState';

export const CareGuide = () => {
  const { t, language } = useLanguage();

  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedPlants, setExpandedPlants] = useState({});

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchGuides = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCareGuides(searchQuery, language);
      setGuides(data || []);
    } catch (err) {
      console.error('Failed to load care guides:', err);
      setError(err.message || t('errors.generic'));
    } finally {
      setLoading(false);
    }
  }, [searchQuery, language, t]);

  useEffect(() => {
    fetchGuides();
  }, [fetchGuides]);

  const toggleExpand = (plantName) => {
    setExpandedPlants((prev) => ({
      ...prev,
      [plantName]: !prev[plantName]
    }));
  };

  const toggleAll = () => {
    const allExpanded = guides.length > 0 && guides.every((g) => expandedPlants[g.plant_name]);
    const newState = {};
    if (!allExpanded) {
      guides.forEach((g) => {
        newState[g.plant_name] = true;
      });
    }
    setExpandedPlants(newState);
  };

  const isAllExpanded = guides.length > 0 && guides.every((g) => expandedPlants[g.plant_name]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest tracking-tight">
            {t('careGuide.title')}
          </h1>
          <p className="text-sm text-soft-muted mt-1 max-w-2xl">
            {t('careGuide.subtitle')}
          </p>
        </div>

        {guides.length > 0 && (
          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-forest/15 bg-white text-forest hover:bg-forest/5 transition shadow-subtle"
          >
            <ChevronsUpDown className="w-4 h-4 text-leaf" />
            {isAllExpanded ? (t('common.collapseAll') || 'Collapse All') : (t('common.expandAll') || 'Expand All')}
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/10 shadow-subtle">
        <div className="relative">
          <Search className="w-5 h-5 text-soft-light absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('careGuide.searchPlaceholder')}
            className="w-full pl-12 pr-4 py-2.5 text-sm sm:text-base rounded-2xl border border-forest/15 bg-cream/30 text-soft placeholder-soft-light focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf/50 focus:border-forest/30 transition"
          />
        </div>
      </div>

      {/* Content Area */}
      {error ? (
        <ErrorBanner message={error} onRetry={fetchGuides} />
      ) : loading ? (
        <div className="py-20 flex justify-center items-center">
          <Spinner message={t('common.loading')} />
        </div>
      ) : guides.length === 0 ? (
        <EmptyState
          title={t('careGuide.noResultsTitle')}
          description={t('careGuide.noResultsSubtitle')}
          actionText={t('common.clearFilters')}
          onAction={() => {
            setSearchInput('');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {guides.map((item) => {
            const isExpanded = Boolean(expandedPlants[item.plant_name]);

            return (
              <div
                key={item.plant_name}
                className={`bg-white rounded-3xl border transition-all duration-200 overflow-hidden shadow-subtle hover:shadow-card ${
                  isExpanded ? 'border-leaf/40 ring-1 ring-leaf/20' : 'border-forest/10'
                }`}
              >
                {/* Header Card / Clickable banner */}
                <button
                  type="button"
                  onClick={() => toggleExpand(item.plant_name)}
                  className="w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 hover:bg-forest/[0.02] transition"
                  aria-expanded={isExpanded}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-forest/5 flex items-center justify-center flex-shrink-0 text-leaf-dark border border-forest/10 mt-0.5">
                      <Sprout className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-forest">
                        {item.plant_name}
                      </h3>
                      <p className="text-xs sm:text-sm text-soft-muted mt-1 leading-relaxed line-clamp-2">
                        {item.overview}
                      </p>
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-xl bg-forest/5 flex items-center justify-center flex-shrink-0 text-forest/70 mt-1">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-5 pb-6 sm:px-6 pt-2 border-t border-forest/5 space-y-5 animate-in fade-in duration-200">
                    {/* Full Overview if was clamped */}
                    <div className="bg-cream/40 p-4 rounded-2xl border border-forest/5">
                      <h4 className="text-xs font-bold text-forest uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-leaf" />
                        {t('careGuide.overview')}
                      </h4>
                      <p className="text-xs sm:text-sm text-soft leading-relaxed">
                        {item.overview}
                      </p>
                    </div>

                    {/* Care Instructions */}
                    {item.care_instructions && item.care_instructions.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold text-forest uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                          <SunMedium className="w-3.5 h-3.5 text-amber-600" />
                          {t('careGuide.instructions')}
                        </h4>
                        <ul className="grid grid-cols-1 gap-2">
                          {item.care_instructions.map((ins, idx) => (
                            <li
                              key={idx}
                              className="text-xs sm:text-sm text-soft bg-forest/5 rounded-xl px-3.5 py-2.5 flex items-start gap-2.5"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-leaf mt-1.5 flex-shrink-0" />
                              <span>{ins}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Common Diseases */}
                    {item.common_diseases && item.common_diseases.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold text-forest uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          {t('careGuide.commonDiseases')}
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {item.common_diseases.map((dis, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-50 text-rose-800 border border-rose-100"
                            >
                              {dis}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Prevention Guidelines */}
                    {item.prevention && item.prevention.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold text-forest uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-leaf-dark" />
                          {t('careGuide.preventionAdvice')}
                        </h4>
                        <ul className="space-y-2">
                          {item.prevention.map((prev, idx) => (
                            <li
                              key={idx}
                              className="text-xs sm:text-sm text-soft-dark flex items-start gap-2"
                            >
                              <span className="text-leaf-dark font-bold">✓</span>
                              <span>{prev}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default CareGuide;
