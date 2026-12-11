import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ArrowUpDown, History as HistoryIcon, PlusCircle, RefreshCw } from 'lucide-react';
import { useLanguage } from '../i18n';
import { api } from '../services/api';
import { ScanTable } from '../components/ScanTable';
import { Spinner } from '../components/Spinner';
import { ErrorBanner } from '../components/ErrorBanner';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';

export const History = () => {
  const { t } = useLanguage();

  const [scans, setScans] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  // Filters
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [healthyFilter, setHealthyFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  // Loading & Error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Delete modal state
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchScans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getScans({
        search: searchQuery,
        status: statusFilter,
        healthy: healthyFilter,
        sort: sortOrder,
        page,
        pageSize
      });
      setScans(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to fetch scans:', err);
      setError(err.message || t('errors.generic'));
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, healthyFilter, sortOrder, page, pageSize, t]);

  useEffect(() => {
    fetchScans();
  }, [fetchScans]);

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      await api.deleteScan(deleteTargetId);
      setDeleteTargetId(null);
      // If we deleted the only item on a page > 1, go back one page
      if (scans.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchScans();
      }
    } catch (err) {
      console.error('Failed to delete scan:', err);
      alert(err.message || 'Failed to delete record');
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveFilters = searchQuery !== '' || statusFilter !== '' || healthyFilter !== '';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest tracking-tight">
            {t('history.title')}
          </h1>
          <p className="text-sm text-soft-muted mt-1">
            {t('history.subtitle')}
          </p>
        </div>

        <Link
          to="/diagnose"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-forest text-cream font-bold text-sm shadow-subtle hover:bg-forest-light hover:shadow-card active:scale-[0.98] transition"
        >
          <PlusCircle className="w-4 h-4 text-leaf-light" />
          {t('dashboard.diagnoseButton')}
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/10 shadow-subtle space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4">
          {/* Search Box */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-soft-light absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('history.searchPlaceholder')}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-forest/15 bg-cream/30 text-soft placeholder-soft-light focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf/50 focus:border-forest/30 transition"
            />
          </div>

          {/* Status Filter */}
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-sm rounded-xl border border-forest/15 bg-cream/30 text-soft focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf/50 focus:border-forest/30 transition"
            >
              <option value="">{t('history.filterStatus')}</option>
              <option value="confident">{t('history.confidentOnly')}</option>
              <option value="uncertain">{t('history.uncertainOnly')}</option>
              <option value="unsupported">{t('history.unsupportedOnly')}</option>
            </select>
          </div>

          {/* Condition Filter (Healthy vs Diseased) */}
          <div className="md:col-span-2">
            <select
              value={healthyFilter}
              onChange={(e) => {
                setHealthyFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-sm rounded-xl border border-forest/15 bg-cream/30 text-soft focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf/50 focus:border-forest/30 transition"
            >
              <option value="">{t('history.filterHealthy')}</option>
              <option value="true">{t('history.healthyOnly')}</option>
              <option value="false">{t('history.diseasedOnly')}</option>
            </select>
          </div>

          {/* Sort Order */}
          <div className="md:col-span-2">
            <select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-sm rounded-xl border border-forest/15 bg-cream/30 text-soft focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf/50 focus:border-forest/30 transition"
            >
              <option value="newest">{t('history.sortNewest')}</option>
              <option value="oldest">{t('history.sortOldest')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {error ? (
        <ErrorBanner message={error} onRetry={fetchScans} />
      ) : loading ? (
        <div className="py-20 flex justify-center items-center">
          <Spinner message={t('common.loading') || 'Loading records...'} />
        </div>
      ) : scans.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            title={t('history.emptyTitle')}
            description={t('history.emptySubtitle')}
            actionText={t('common.clearFilters') || 'Clear Filters'}
            onAction={() => {
              setSearchInput('');
              setSearchQuery('');
              setStatusFilter('');
              setHealthyFilter('');
              setPage(1);
            }}
          />
        ) : (
          <EmptyState
            title={t('history.emptyNoScans')}
            description={t('dashboard.emptyRecent')}
            actionText={t('history.scanFirstLeaf')}
            actionLink="/diagnose"
          />
        )
      ) : (
        <ScanTable
          scans={scans}
          total={total}
          page={page}
          pageSize={pageSize}
          onPageChange={(newPage) => setPage(newPage)}
          onDeleteClick={(id) => setDeleteTargetId(id)}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        title={t('confirm.title')}
        message={t('confirm.message')}
        confirmLabel={t('confirm.confirmButton')}
        cancelLabel={t('confirm.cancelButton')}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
export default History;
