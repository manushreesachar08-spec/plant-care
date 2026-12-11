import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Stethoscope, ArrowLeft, AlertCircle } from 'lucide-react';

import { useLanguage } from '../i18n';
import { api } from '../services/api';
import { UploadZone } from '../components/UploadZone';
import { ResultCard } from '../components/ResultCard';
import { ErrorBanner } from '../components/ErrorBanner';
import { Spinner } from '../components/Spinner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';

export const Diagnose = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, lang } = useLanguage();

  const [selectedFile, setSelectedFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [loadingScan, setLoadingScan] = useState(false);
  const [error, setError] = useState(null);
  const [healthError, setHealthError] = useState(null);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Check health on mount to detect MODEL_UNAVAILABLE early
  useEffect(() => {
    let isMounted = true;
    api.getHealth()
      .then((data) => {
        if (isMounted && data && data.model_loaded === false) {
          setHealthError({
            code: 'MODEL_UNAVAILABLE',
            message: t('diagnose.modelUnavailableBanner')
          });
        }
      })
      .catch((err) => {
        // Network or server down
        if (isMounted) {
          console.warn('Health check failed:', err);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [t]);

  // Load existing scan if ID is in URL
  useEffect(() => {
    if (!id) {
      setScanResult(null);
      return;
    }

    let isMounted = true;
    setLoadingScan(true);
    setError(null);

    api.getScan(id, lang)
      .then((data) => {
        if (isMounted) {
          setScanResult(data);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoadingScan(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id, lang]);

  const handleFileSelected = (file) => {
    setSelectedFile(file);
    setError(null);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    try {
      setAnalyzing(true);
      setError(null);
      const data = await api.diagnoseLeaf(selectedFile, lang);
      setScanResult(data);
      // Navigate to /diagnose/:id to enable permalinks
      navigate(`/diagnose/${data.id}`, { replace: true });
    } catch (err) {
      console.error('Diagnosis failed:', err);
      setError(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleNewScan = () => {
    setSelectedFile(null);
    setScanResult(null);
    setError(null);
    navigate('/diagnose');
  };

  const handleDeleteConfirm = async () => {
    const scanId = scanResult?.id || id;
    if (!scanId) return;

    try {
      setDeleting(true);
      await api.deleteScan(scanId);
      setDeleteModalOpen(false);
      navigate('/history');
    } catch (err) {
      console.error('Failed to delete scan:', err);
      setError(err);
    } finally {
      setDeleting(false);
    }
  };

  // If loading a permalink
  if (loadingScan) {
    return (
      <div className="py-12">
        <Spinner size="lg" label={t('diagnose.analyzing')} />
      </div>
    );
  }

  // Not found 404 state for permalink
  if (error && error.status === 404) {
    return (
      <div className="py-8">
        <EmptyState
          icon={AlertCircle}
          title={t('errors.notFoundTitle')}
          subtitle={t('errors.notFoundMessage')}
          actionButton={
            <button
              onClick={handleNewScan}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white text-sm font-semibold transition"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('result.newScan')}
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Title */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-forest tracking-tight flex items-center gap-2.5">
          <Stethoscope className="w-7 h-7 text-leaf" />
          {t('diagnose.title')}
        </h1>
        <p className="text-xs sm:text-sm text-soft-muted">
          {t('diagnose.subtitle')}
        </p>
      </div>

      {/* Model unavailable warning banner if early detected */}
      {healthError && <ErrorBanner error={healthError} />}

      {/* General error banner */}
      {error && <ErrorBanner error={error} onRetry={id ? () => window.location.reload() : handleAnalyze} />}

      {/* If we have a diagnosis result, show ResultCard */}
      {scanResult ? (
        <ResultCard
          scan={scanResult}
          onNewScan={handleNewScan}
          onDeleteScan={() => setDeleteModalOpen(true)}
        />
      ) : (
        /* Upload Area */
        <div className="space-y-6">
          <UploadZone
            selectedFile={selectedFile}
            onFileSelected={handleFileSelected}
            onClear={handleClear}
            analyzing={analyzing}
            onAnalyze={handleAnalyze}
          />
        </div>
      )}

      {/* Confirm Deletion Dialog */}
      <ConfirmDialog
        isOpen={deleteModalOpen}
        title={t('confirm.title')}
        message={t('confirm.message')}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModalOpen(false)}
        loading={deleting}
      />
    </div>
  );
};
