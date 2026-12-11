import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  CheckCircle2,
  Activity,
  AlertTriangle,
  Stethoscope,
  ArrowRight,
  TrendingUp,
  BarChart3,
  ImageOff
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

import { useLanguage } from '../i18n';
import { api } from '../services/api';
import { StatCard } from '../components/StatCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';

export const Dashboard = () => {
  const { t, lang } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStatsData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatsData();
  }, [lang]);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-44 bg-forest/5 rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="h-32 bg-white rounded-3xl border border-forest/10" />
          <div className="h-32 bg-white rounded-3xl border border-forest/10" />
          <div className="h-32 bg-white rounded-3xl border border-forest/10" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-white rounded-3xl border border-forest/10" />
          <div className="h-72 bg-white rounded-3xl border border-forest/10" />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorBanner error={error} onRetry={fetchStatsData} className="my-6" />;
  }

  const {
    total_scans = 0,
    healthy_count = 0,
    disease_count = 0,
    uncertain_count = 0,
    scans_per_day = [],
    top_conditions = [],
    recent = []
  } = stats || {};

  const hasScans = total_scans > 0;

  return (
    <div className="space-y-8">
      {/* Hero Strip */}
      <div className="rounded-3xl bg-gradient-to-br from-forest to-forest-light text-white p-6 sm:p-10 shadow-premium relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Decorative background element */}
        <div className="absolute right-0 bottom-0 translate-x-8 translate-y-8 opacity-10 pointer-events-none">
          <Sprout className="w-64 h-64 text-leaf" />
        </div>

        <div className="relative z-10 max-w-xl space-y-2">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {t('dashboard.heroGreeting')}
          </h1>
          <p className="text-sm sm:text-base text-cream/90 font-normal leading-relaxed">
            {t('dashboard.heroSubtitle')}
          </p>
        </div>

        <div className="relative z-10 flex-shrink-0">
          <Link
            to="/diagnose"
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-leaf hover:bg-leaf-hover text-white text-sm font-bold shadow-md transition transform hover:-translate-y-0.5"
          >
            <Stethoscope className="w-5 h-5" />
            {t('dashboard.diagnoseButton')}
          </Link>
        </div>
      </div>

      {/* 3 StatCards (+ Uncertain) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title={t('dashboard.totalScans')}
          value={total_scans}
          icon={Sprout}
          color="forest"
          subtitle={uncertain_count > 0 ? `${uncertain_count} ${t('dashboard.uncertainCount')}` : null}
        />
        <StatCard
          title={t('dashboard.healthyCount')}
          value={healthy_count}
          icon={CheckCircle2}
          color="leaf"
        />
        <StatCard
          title={t('dashboard.diseaseCount')}
          value={disease_count}
          icon={Activity}
          color="rose"
        />
      </div>

      {!hasScans ? (
        <EmptyState
          icon={Sprout}
          title={t('dashboard.emptyRecent')}
          subtitle={t('dashboard.heroSubtitle')}
          actionButton={
            <Link
              to="/diagnose"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white text-sm font-semibold shadow-sm transition"
            >
              <Stethoscope className="w-4 h-4" />
              {t('history.scanFirstLeaf')}
            </Link>
          }
        />
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Scans per day (Line/Area Chart) */}
            <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-subtle space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-forest flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-leaf" />
                  {t('dashboard.scansTrendTitle')}
                </h3>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scans_per_day} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scansColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6BBF59" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6BBF59" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      stroke="#9CA3AF"
                      fontSize={11}
                      tickFormatter={(val) => val ? val.slice(5) : ''}
                    />
                    <YAxis tickLine={false} stroke="#9CA3AF" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '0.75rem',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                        border: '1px solid rgba(31,77,58,0.1)'
                      }}
                      labelStyle={{ color: '#1F4D3A', fontWeight: 'bold' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      name="Scans"
                      stroke="#1F4D3A"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#scansColor)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Conditions (Bar Chart) */}
            <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-subtle space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-forest flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-leaf" />
                  {t('dashboard.topConditionsTitle')}
                </h3>
              </div>

              <div className="h-64 w-full">
                {top_conditions.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-soft-muted">
                    {t('dashboard.emptyChart')}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={top_conditions}
                      layout="vertical"
                      margin={{ top: 10, right: 20, left: 20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                      <XAxis type="number" tickLine={false} stroke="#9CA3AF" fontSize={11} allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tickLine={false}
                        stroke="#9CA3AF"
                        fontSize={11}
                        width={110}
                        tickFormatter={(val) => (val && val.length > 15 ? val.slice(0, 15) + '…' : val)}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderRadius: '0.75rem',
                          boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                          border: '1px solid rgba(31,77,58,0.1)'
                        }}
                      />
                      <Bar dataKey="count" name="Diagnoses" fill="#1F4D3A" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Recent Diagnoses List */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest/10 shadow-subtle space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-forest">
                {t('dashboard.recentScansTitle')}
              </h3>
              <Link
                to="/history"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-forest hover:text-leaf-dark transition"
              >
                <span>{t('dashboard.viewAll')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 divide-y divide-forest/5">
              {recent.map((scan) => {
                const formattedDate = scan.created_at
                  ? new Date(scan.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric'
                    })
                  : '';

                return (
                  <Link
                    key={scan.id}
                    to={`/diagnose/${scan.id}`}
                    className="py-3.5 flex items-center justify-between gap-4 hover:bg-forest/5 px-3 rounded-2xl transition group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-forest/5 overflow-hidden flex items-center justify-center border border-forest/10 flex-shrink-0">
                        {!scan.image_missing && scan.image_url ? (
                          <img
                            src={scan.image_url}
                            alt={scan.plant_name || 'Leaf'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageOff className="w-5 h-5 text-soft-light" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-soft group-hover:text-forest transition truncate">
                          {scan.condition_name || (scan.status === 'unsupported' ? t('result.statusUnsupported') : '—')}
                        </h4>
                        <p className="text-xs text-soft-muted truncate">
                          {scan.plant_name || '—'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      {scan.is_healthy === true && (
                        <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-leaf/15 text-leaf-dark">
                          {t('result.statusHealthy')}
                        </span>
                      )}
                      {scan.confidence !== null && (
                        <span className="text-xs font-bold text-soft bg-forest/5 px-2 py-1 rounded-lg">
                          {Math.round(scan.confidence * 100)}%
                        </span>
                      )}
                      <span className="text-xs text-soft-muted hidden sm:inline-block">
                        {formattedDate}
                      </span>
                      <ArrowRight className="w-4 h-4 text-soft-light group-hover:text-forest group-hover:translate-x-0.5 transition" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
