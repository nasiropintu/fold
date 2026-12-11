import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Image as ImageIcon, RotateCcw } from 'lucide-react';
import FileDropzone from '../components/FileDropzone';
import Feedback from '../components/Feedback';
import { usePdfPreview } from '../components/usePdfPreview';
import {
  downloadBlob,
  estimatePageImage,
  exportPagesAsZip,
  MAX_EXPORT_IMAGE_PAGES,
  MAX_EXPORT_IMAGE_PIXELS,
} from '../lib/pdf';

export default function ExportImagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const { pages, loading, error: previewError } = usePdfPreview(file);
  const [selected, setSelected] = useState<number[]>([]);
  const [format, setFormat] = useState<'jpg' | 'png'>('png');
  const [dpi, setDpi] = useState<150 | 220 | 300>(300);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number>();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const abortController = useRef<AbortController | null>(null);

  useEffect(() => { setSelected([]); setError(''); setSuccess(''); }, [file]);

  const selectedSorted = useMemo(() => [...selected].sort((a, b) => a - b), [selected]);
  const selectedEstimates = useMemo(() => selectedSorted.flatMap((pageNumber) => {
    const page = pages.find((candidate) => candidate.pageNumber === pageNumber);
    return page ? [{ pageNumber, estimate: estimatePageImage(page.widthPoints, page.heightPoints, dpi) }] : [];
  }), [selectedSorted, pages, dpi]);
  const selectedPixels = selectedEstimates.reduce((sum, item) => sum + item.estimate.pixels, 0);
  const limitedPages = selectedEstimates.filter((item) => item.estimate.effectiveDpi < dpi - 0.1);
  const effectiveDpi = selectedEstimates.length > 0
    ? Math.min(...selectedEstimates.map((item) => item.estimate.effectiveDpi))
    : dpi;
  const firstSelected = selectedEstimates[0];
  const allSelected = pages.length > 0 && selected.length === pages.length;
  const firstBatch = useMemo(() => {
    const batch: number[] = [];
    let pixels = 0;
    for (const page of pages) {
      if (batch.length >= MAX_EXPORT_IMAGE_PAGES) break;
      const estimate = estimatePageImage(page.widthPoints, page.heightPoints, dpi);
      if (estimate.effectiveDpi < dpi - 0.1 || pixels + estimate.pixels > MAX_EXPORT_IMAGE_PIXELS) break;
      batch.push(page.pageNumber);
      pixels += estimate.pixels;
    }
    return batch;
  }, [pages, dpi]);
  const canExport = selected.length > 0 && selectedEstimates.length === selected.length &&
    selectedPixels <= MAX_EXPORT_IMAGE_PIXELS && limitedPages.length === 0;

  const toggle = (pageNumber: number) => {
    if (selected.includes(pageNumber)) {
      setSelected((current) => current.filter((number) => number !== pageNumber));
      setError('');
      return;
    }
    if (selected.length >= MAX_EXPORT_IMAGE_PAGES) {
      setError(`Choose up to ${MAX_EXPORT_IMAGE_PAGES} pages per export.`);
      return;
    }
    const page = pages.find((candidate) => candidate.pageNumber === pageNumber);
    if (page) {
      const estimate = estimatePageImage(page.widthPoints, page.heightPoints, dpi);
      if (selectedPixels + estimate.pixels > MAX_EXPORT_IMAGE_PIXELS) {
        setError('This selection exceeds the safe pixel limit. Export the selected pages as a smaller batch.');
        return;
      }
    }
    setSelected((current) => [...current, pageNumber]);
    setError('');
  };

  const reset = () => { setFile(null); setSelected([]); setError(''); setSuccess(''); setProgress(undefined); };

  const exportSelected = async () => {
    if (!file || !canExport) return;
    setError(''); setSuccess(''); setBusy(true); setProgress(0);
    const controller = new AbortController();
    abortController.current = controller;
    try {
      const zip = await exportPagesAsZip(file, selectedSorted, format, dpi, setProgress, controller.signal);
      downloadBlob(zip, `${file.name.replace(/\.pdf$/i, '')}-pages-${dpi}dpi-${format}.zip`);
      setSuccess(`${selected.length} page images exported at ${dpi} DPI. Download started.`);
    } catch (cause) {
      setError(controller.signal.aborted ? 'Export cancelled. No file was downloaded.' : cause instanceof Error ? cause.message : 'Could not export these pages.');
    } finally {
      abortController.current = null;
      setBusy(false);
    }
  };

  const chooseFirstBatch = () => {
    setSelected(allSelected ? [] : firstBatch);
    setError('');
    setSuccess('');
  };

  return <>
    <FileDropzone accept="application/pdf,.pdf" disabled={busy} onInvalid={setError} onFiles={(selectedFiles) => setFile(selectedFiles[0])} title={file ? file.name : 'Choose a PDF to turn into images'} hint="Choose resolution and format. Images are created locally and packed into a ZIP." />
    {file && <section className="work-card">
      <div className="section-head">
        <div><span className="eyebrow">PAGE IMAGES</span><h2>Select pages and output quality</h2></div>
        {pages.length > 0 && <span className="muted-count">{selected.length} of {pages.length} selected</span>}
      </div>
      {previewError && <p className="inline-error">{previewError}</p>}
      {loading && <p className="inline-status">Loading page previews…</p>}
      {pages.length > 0 && <>
        <div className="selection-toolbar">
          <button className="button button-quiet button-small" disabled={busy || (!allSelected && firstBatch.length === 0)} onClick={chooseFirstBatch}>
            {allSelected ? 'Clear selection' : firstBatch.length === pages.length ? 'Select all pages' : `Select first batch (${firstBatch.length} pages)`}
          </button>
          <span>Each export: up to {MAX_EXPORT_IMAGE_PAGES} pages and {Math.round(MAX_EXPORT_IMAGE_PIXELS / 1_000_000)} MP</span>
        </div>
        <div className="export-grid">
          {pages.map((page) => <button type="button" key={page.pageNumber} disabled={busy} className={`export-page${selected.includes(page.pageNumber) ? ' selected' : ''}`} aria-pressed={selected.includes(page.pageNumber)} onClick={() => toggle(page.pageNumber)}>
            <span className="export-check">{selected.includes(page.pageNumber) ? '✓' : ''}</span>
            <img src={page.thumbnail} alt={`Preview of page ${page.pageNumber}`} />
            <span>Page {page.pageNumber}</span>
          </button>)}
        </div>
        <div className="export-controls">
          <label className="form-field format-field">
            <span>Resolution</span>
            <select disabled={busy} value={dpi} onChange={(event) => setDpi(Number(event.target.value) as 150 | 220 | 300)}>
              <option value={150}>150 DPI · screen</option>
              <option value={220}>220 DPI · standard</option>
              <option value={300}>300 DPI · print</option>
            </select>
          </label>
          <label className="form-field format-field">
            <span>Image format</span>
            <select disabled={busy} value={format} onChange={(event) => setFormat(event.target.value as 'jpg' | 'png')}>
              <option value="png">PNG · best for text</option>
              <option value="jpg">JPG · smaller, lossy</option>
            </select>
          </label>
        </div>
        {selected.length > 0 && <div className="notice">
          <ImageIcon size={17} />
          <p><strong>Selected output:</strong> {dpi} DPI requested{firstSelected ? ` · page ${firstSelected.pageNumber} about ${firstSelected.estimate.width} × ${firstSelected.estimate.height} px` : ''} · {selectedPixels.toLocaleString()} pixels total ({(selectedPixels / 1_000_000).toFixed(1)} MP). Both formats export flat page images; PNG keeps text edges crisp, while JPG is lossy. {limitedPages.length > 0 ? `Effective resolution is capped at ${effectiveDpi.toFixed(1)} DPI on some pages. Choose 150 DPI or select fewer pages.` : selectedPixels > MAX_EXPORT_IMAGE_PIXELS ? 'This selection exceeds the safe pixel limit; remove pages to continue.' : `Effective resolution is about ${effectiveDpi.toFixed(1)} DPI on each selected page.`}</p>
        </div>}
        <div className="button-row">
          <button className="button button-quiet" disabled={busy} onClick={reset}><RotateCcw size={16} /> Reset</button>
          <button className="button button-primary" disabled={busy || !canExport} onClick={exportSelected}><ImageIcon size={17} /> Export {selected.length || ''} pages at {dpi} DPI <Download size={15} /></button>
        </div>
      </>}
    </section>}
    <Feedback error={error} success={success} busy={busy} progress={progress} busyLabel={`Rendering ${dpi} DPI page images…`} onCancel={() => abortController.current?.abort()} />
  </>;
}
