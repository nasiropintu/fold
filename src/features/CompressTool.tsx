import { useRef, useState } from 'react';
import { Download, FileDown, RotateCcw, Sparkles } from 'lucide-react';
import FileDropzone from '../components/FileDropzone';
import Feedback from '../components/Feedback';
import { compressPdfRasterized, downloadBytes, formatBytes } from '../lib/pdf';

type Preset = 'smaller' | 'balanced' | 'clearer';
const settings: Record<Preset, { label: string; detail: string; dpi: number; quality: number }> = {
  smaller: { label: 'Smaller file', detail: '150 DPI · more image loss', dpi: 150, quality: 0.85 },
  balanced: { label: 'Balanced', detail: '220 DPI · high JPEG quality', dpi: 220, quality: 0.92 },
  clearer: { label: 'Clearest', detail: '300 DPI · highest detail', dpi: 300, quality: 0.96 },
};

export default function CompressTool() {
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<Preset>('clearer');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number>();
  const [outputSize, setOutputSize] = useState<number>();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const abortController = useRef<AbortController | null>(null);

  const reset = () => {
    abortController.current?.abort();
    setFile(null);
    setOutputSize(undefined);
    setProgress(undefined);
    setError('');
    setSuccess('');
  };

  const compress = async () => {
    if (!file) return;
    setError('');
    setSuccess('');
    setOutputSize(undefined);
    setProgress(0);
    setBusy(true);
    const controller = new AbortController();
    abortController.current = controller;
    try {
      const selected = settings[preset];
      const output = await compressPdfRasterized(file, selected.dpi, selected.quality, setProgress, controller.signal);
      setOutputSize(output.byteLength);
      const difference = file.size - output.byteLength;
      if (difference <= 0) {
        setError(difference < 0
          ? `No download: this rasterized copy is ${formatBytes(Math.abs(difference))} larger than the original. The original file is unchanged. Try a lower setting or keep the original.`
          : 'No download: the output is the same size as the original. The original file is unchanged.');
        return;
      }

      const percentage = (difference / file.size) * 100;
      const reduction = percentage < 0.1 ? 'less than 0.1%' : `${percentage.toFixed(1)}%`;
      setSuccess(`File size reduced by ${reduction} (${formatBytes(file.size)} → ${formatBytes(output.byteLength)}). Download started.`);
      downloadBytes(output, `${file.name.replace(/\.pdf$/i, '')}-compressed.pdf`);
    } catch (cause) {
      setError(controller.signal.aborted ? 'Compression cancelled. No file was downloaded.' : cause instanceof Error ? cause.message : 'Could not compress this PDF.');
    } finally {
      abortController.current = null;
      setBusy(false);
    }
  };

  return <>
    <FileDropzone
      accept="application/pdf,.pdf"
      disabled={busy}
      onInvalid={setError}
      onFiles={(selected) => {
        setFile(selected[0]);
        setOutputSize(undefined);
        setError('');
        setSuccess('');
      }}
      title={file ? file.name : 'Choose a PDF to reduce in size'}
      hint="Processing stays in this browser. Your original file is never changed."
    />
    {file && <section className="work-card">
      <div className="section-head">
        <div><span className="eyebrow">COMPRESSION</span><h2>Choose the image quality</h2></div>
        <span className="size-pill">Original · {formatBytes(file.size)}</span>
      </div>
      <div className="preset-list">
        {(Object.keys(settings) as Preset[]).map((key) => <button
          key={key}
          disabled={busy}
          className={`preset-card${preset === key ? ' selected' : ''}`}
          aria-pressed={preset === key}
          onClick={() => setPreset(key)}
        >
          <span className="preset-dot" />
          <strong>{settings[key].label}</strong>
          <small>{settings[key].detail}</small>
        </button>)}
      </div>
      <div className="notice">
        <Sparkles size={17} />
        <p><strong>Image-based compression:</strong> this redraws every page as a JPEG image. The output is not searchable, selectable, or interactive, and very fine detail can still change. The clearest setting is selected by default. A download starts only if the result is smaller; otherwise Fold keeps the original and explains why.</p>
      </div>
      <div className="button-row">
        <button className="button button-quiet" disabled={busy} onClick={reset}><RotateCcw size={16} /> Reset</button>
        <button className="button button-primary" disabled={busy} onClick={compress}><FileDown size={17} /> Create smaller copy <Download size={15} /></button>
      </div>
      {outputSize !== undefined && <div className="size-comparison">
        <div><span>Before</span><strong>{formatBytes(file.size)}</strong></div>
        <span className="comparison-arrow">→</span>
        <div><span>After</span><strong>{formatBytes(outputSize)}</strong></div>
      </div>}
    </section>}
    <Feedback error={error} success={success} busy={busy} progress={progress} busyLabel={`Rendering at ${settings[preset].dpi} DPI…`} onCancel={() => abortController.current?.abort()} />
  </>;
}
