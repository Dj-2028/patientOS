'use client';

import { useState, useEffect } from 'react';

export default function OcrModule() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [lang, setLang] = useState('en');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('text');

  const API_BASE_URL = 'http://localhost:8000';

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResult(null);
      setError(null);
    }
  };

  const handleProcessImage = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/ocr/extract?lang=${lang}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to extract text from image');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Error connecting to OCR backend service');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = () => {
    if (result?.full_text) {
      navigator.clipboard.writeText(result.full_text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Box */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-soft">
        <h3 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
          <span className="material-symbols-outlined text-sm text-blue-600">upload_file</span>
          Medical Document OCR
        </h3>

        <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 text-center bg-slate-50 relative">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            id="ocr-upload"
          />
          <label htmlFor="ocr-upload" className="cursor-pointer block w-full">
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="max-h-48 mx-auto object-contain rounded" />
            ) : (
              <div className="py-4 space-y-1">
                <span className="material-symbols-outlined text-3xl text-blue-600">add_photo_alternate</span>
                <p className="text-xs font-medium text-slate-700">Click to upload medical report image</p>
                <p className="text-[10px] text-slate-400">PNG, JPG, CBC reports, prescriptions</p>
              </div>
            )}
          </label>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs rounded-md px-2 py-1 text-slate-700"
          >
            <option value="en">English (en)</option>
            <option value="es">Spanish (es)</option>
            <option value="fr">French (fr)</option>
          </select>

          <button
            onClick={handleProcessImage}
            disabled={!file || loading}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold shadow-sm transition-all"
          >
            {loading ? 'Processing PaddleOCR...' : 'Extract Text'}
          </button>
        </div>
      </div>

      {/* OCR Results Display */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs">
          <strong>OCR Error:</strong> {error}
        </div>
      )}

      {result && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Extracted Text ({result.line_count} lines)</span>
            <button
              onClick={handleCopyText}
              className="text-[11px] px-2.5 py-1 bg-slate-100 rounded text-slate-700 font-medium"
            >
              {copied ? 'Copied!' : 'Copy Text'}
            </button>
          </div>

          <pre className="p-3 rounded-lg bg-slate-900 font-mono text-xs text-emerald-400 whitespace-pre-wrap max-h-56 overflow-y-auto leading-relaxed">
            {result.full_text}
          </pre>
        </div>
      )}
    </div>
  );
}
