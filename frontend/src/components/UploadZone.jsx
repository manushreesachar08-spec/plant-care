import React, { useState, useRef } from 'react';
import { UploadCloud, Camera, Image as ImageIcon, X, AlertCircle } from 'lucide-react';
import { useLanguage } from '../i18n';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const UploadZone = ({ onFileSelected, selectedFile, onClear, analyzing = false, onAnalyze }) => {
  const { t } = useLanguage();
  const [dragOver, setDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [validationError, setValidationError] = useState(null);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Validate file client-side
  const validateFile = (file) => {
    setValidationError(null);
    if (!file) return false;

    // Check extension
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTS.includes(ext) && !ALLOWED_TYPES.includes(file.type)) {
      setValidationError(t('diagnose.clientValidation.invalidType'));
      return false;
    }

    // Check size
    if (file.size > MAX_FILE_SIZE) {
      setValidationError(t('diagnose.clientValidation.fileTooLarge'));
      return false;
    }

    // Check dimensions (min 64x64)
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (img.width < 64 || img.height < 64) {
        setValidationError(t('diagnose.clientValidation.tooSmall'));
        URL.revokeObjectURL(url);
        onClear();
      } else {
        setPreviewUrl(url);
        onFileSelected(file);
      }
    };
    img.onerror = () => {
      setValidationError(t('diagnose.clientValidation.invalidType'));
      URL.revokeObjectURL(url);
      onClear();
    };
    img.src = url;
    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateFile(e.target.files[0]);
    }
  };

  const handleClear = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setValidationError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    onClear();
  };

  return (
    <div className="w-full">
      {/* Hidden Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Validation Error Banner */}
      {validationError && (
        <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5 shadow-sm">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Upload Box or Preview */}
      {!selectedFile ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition cursor-pointer ${
            dragOver
              ? 'border-forest bg-forest/5 scale-[0.99]'
              : 'border-forest/20 bg-white/70 hover:bg-white hover:border-forest/40'
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-16 h-16 rounded-2xl bg-forest/10 mx-auto flex items-center justify-center text-forest mb-4 shadow-sm">
            <UploadCloud className="w-8 h-8 text-forest" />
          </div>

          <h3 className="text-base sm:text-lg font-bold text-soft">
            {t('diagnose.uploadTitle')}
          </h3>
          <p className="text-xs sm:text-sm text-soft-muted mt-1 mb-6">
            {t('diagnose.uploadHint')}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-forest hover:bg-forest-hover text-white shadow-sm transition"
            >
              <ImageIcon className="w-4 h-4" />
              {t('diagnose.chooseFile')}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                cameraInputRef.current?.click();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-forest/20 bg-white hover:bg-forest/5 text-forest shadow-sm transition"
            >
              <Camera className="w-4 h-4" />
              {t('diagnose.takePhoto')}
            </button>
          </div>

          <p className="text-[11px] text-soft-light mt-6">
            {t('diagnose.supportedFormats')}
          </p>
        </div>
      ) : (
        /* Preview with Action Controls */
        <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-subtle space-y-6">
          <div className="relative rounded-2xl overflow-hidden bg-forest/5 flex items-center justify-center max-h-96">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Selected leaf preview"
                className="w-full h-full object-contain max-h-96 rounded-2xl"
              />
            )}
            <button
              type="button"
              onClick={handleClear}
              disabled={analyzing}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition shadow-md disabled:opacity-50"
              aria-label="Remove image"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="text-xs text-soft-muted truncate max-w-xs text-center sm:text-left">
              <p className="font-semibold text-soft truncate">{selectedFile.name}</p>
              <p>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleClear}
                disabled={analyzing}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-sm font-semibold border border-forest/20 text-soft hover:bg-forest/5 transition disabled:opacity-50"
              >
                {t('diagnose.clear')}
              </button>

              <button
                type="button"
                onClick={onAnalyze}
                disabled={analyzing}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-forest hover:bg-forest-hover text-white shadow-sm transition disabled:opacity-50"
              >
                {analyzing ? t('diagnose.analyzing') : t('diagnose.analyze')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
