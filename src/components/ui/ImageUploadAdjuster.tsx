import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, Link2, RotateCcw, Trash2, Upload, ZoomIn, Square, Circle, Move } from 'lucide-react';

interface ImageUploadAdjusterProps {
  value?: string;
  onChange: (dataUrlOrUrl: string | undefined) => void;
  label?: string;
  helperText?: string;
  required?: boolean;
  defaultShape?: 'circle' | 'square';
  sizePx?: number;
  allowUrl?: boolean;
  compact?: boolean;
}

/**
 * Componente reutilizável para upload OU link de imagem/logo/foto
 * com ajuste interativo de zoom, posição (arrastar) e recorte final em Canvas.
 */
export const ImageUploadAdjuster: React.FC<ImageUploadAdjusterProps> = ({
  value,
  onChange,
  label = 'Foto ou Logo',
  helperText = 'Envie um arquivo (PNG, JPG, WEBP) ou cole um link de imagem e ajuste o enquadramento.',
  required = false,
  defaultShape = 'circle',
  sizePx = 280,
  allowUrl = true,
  compact = false,
}) => {
  const [sourceMode, setSourceMode] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [draftSrc, setDraftSrc] = useState<string | null>(null);
  const [draftIsExternalUrl, setDraftIsExternalUrl] = useState(false);
  const [shape, setShape] = useState<'circle' | 'square'>(defaultShape);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgNatural, setImgNatural] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    setShape(defaultShape);
  }, [defaultShape]);

  const previewSize = compact ? 132 : 168;

  const openEditorWithSrc = (src: string, isExternal: boolean) => {
    setError(null);
    setDraftSrc(src);
    setDraftIsExternalUrl(isExternal);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setImgNatural(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Selecione um arquivo de imagem válido (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 6 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        openEditorWithSrc(reader.result, false);
      }
    };
    reader.onerror = () => setError('Não foi possível ler o arquivo selecionado.');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleLoadUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('data:image/')) {
      setError('Informe um link válido começando com https:// ou http://');
      return;
    }
    openEditorWithSrc(trimmed, !trimmed.startsWith('data:image/'));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draftSrc) return;
    e.preventDefault();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    const maxShift = previewSize * 0.9 * zoom;
    setOffset({
      x: Math.max(-maxShift, Math.min(maxShift, dragStartRef.current.startX + dx)),
      y: Math.max(-maxShift, Math.min(maxShift, dragStartRef.current.startY + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleApplyCrop = () => {
    if (!draftSrc) return;
    const imgEl = imgRef.current;

    if (imgEl && imgNatural && imgNatural.w > 0 && imgNatural.h > 0) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = sizePx;
        canvas.height = sizePx;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, sizePx, sizePx);

        const baseScale = Math.max(sizePx / imgNatural.w, sizePx / imgNatural.h);
        const drawW = imgNatural.w * baseScale * zoom;
        const drawH = imgNatural.h * baseScale * zoom;
        const ratio = sizePx / previewSize;
        const drawX = (sizePx - drawW) / 2 + offset.x * ratio;
        const drawY = (sizePx - drawH) / 2 + offset.y * ratio;

        ctx.drawImage(imgEl, drawX, drawY, drawW, drawH);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
        onChange(dataUrl);
        setDraftSrc(null);
        setError(null);
        return;
      } catch {
        // External URL without CORS headers: preserve URL cleanly
        if (draftIsExternalUrl) {
          onChange(draftSrc);
          setDraftSrc(null);
          setError(null);
          return;
        }
        setError('Não foi possível processar o recorte desta imagem.');
        return;
      }
    }

    onChange(draftSrc);
    setDraftSrc(null);
    setError(null);
  };

  const baseRenderMetrics = (() => {
    if (!imgNatural || imgNatural.w === 0 || imgNatural.h === 0) {
      return { width: previewSize, height: previewSize };
    }
    const baseScale = Math.max(previewSize / imgNatural.w, previewSize / imgNatural.h);
    return {
      width: imgNatural.w * baseScale,
      height: imgNatural.h * baseScale,
    };
  })();

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <Camera className="w-3.5 h-3.5 text-[#F26522]" />
          <span>
            {label}{' '}
            {required ? (
              <span className="text-rose-500">*</span>
            ) : (
              <span className="text-slate-400 font-normal">(Opcional)</span>
            )}
          </span>
        </label>

        {allowUrl && !draftSrc && (
          <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setSourceMode('upload')}
              className={`px-2 py-1 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors ${
                sourceMode === 'upload'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Upload className="w-3 h-3" />
              <span>Upload</span>
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('url')}
              className={`px-2 py-1 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors ${
                sourceMode === 'url'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Link2 className="w-3 h-3" />
              <span>Link URL</span>
            </button>
          </div>
        )}
      </div>

      {/* Editor interativo de ajuste/recorte */}
      {draftSrc ? (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ width: previewSize, height: previewSize }}
              className={`relative shrink-0 overflow-hidden bg-slate-900 border-2 border-[#F26522] shadow-md select-none touch-none ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              } ${shape === 'circle' ? 'rounded-full' : 'rounded-2xl'}`}
              title="Arraste para posicionar a imagem"
            >
              <img
                ref={imgRef}
                src={draftSrc}
                alt="Pré-visualização do ajuste"
                crossOrigin={draftIsExternalUrl ? 'anonymous' : undefined}
                draggable={false}
                onLoad={(e) => {
                  const t = e.currentTarget;
                  setImgNatural({ w: t.naturalWidth, h: t.naturalHeight });
                }}
                onError={() => {
                  if (draftIsExternalUrl) {
                    setError('Não foi possível carregar este link de imagem. Verifique a URL.');
                  }
                }}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: `${baseRenderMetrics.width}px`,
                  height: `${baseRenderMetrics.height}px`,
                  maxWidth: 'none',
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
              />
            </div>

            <div className="flex-1 w-full space-y-3">
              <div className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-semibold">
                <Move className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
                <span>Arraste a imagem para centralizar e use o zoom abaixo</span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Zoom</span>
                  </span>
                  <span className="font-mono">{zoom.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full accent-[#F26522] cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShape('circle')}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    shape === 'circle'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent'
                      : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Circle className="w-3 h-3" />
                  <span>Redondo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShape('square')}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    shape === 'square'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent'
                      : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Square className="w-3 h-3" />
                  <span>Quadrado</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                  }}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-[11px] font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Centralizar</span>
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleApplyCrop}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Aplicar Ajuste</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftSrc(null);
                    setError(null);
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
          {/* Preview da imagem salva */}
          <div
            className={`shrink-0 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center ${
              compact ? 'w-14 h-14' : 'w-16 h-16'
            } ${shape === 'circle' ? 'rounded-full' : 'rounded-xl'}`}
          >
            {value ? (
              <img src={value} alt={label} className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-6 h-6 text-slate-300 dark:text-slate-600" />
            )}
          </div>

          <div className="flex-1 w-full space-y-2 min-w-0">
            {sourceMode === 'upload' ? (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#F26522] text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-[#F26522]" />
                  <span>{value ? 'Trocar Imagem' : 'Enviar Foto / Logo'}</span>
                </button>
                {value && (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditorWithSrc(value, !value.startsWith('data:image/'))}
                      className="px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold cursor-pointer"
                    >
                      Ajustar
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange(undefined)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Remover imagem"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://exemplo.com/logo.png"
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleLoadUrl}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer shrink-0"
                >
                  Carregar
                </button>
              </div>
            )}

            {helperText && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {helperText}
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400">{error}</p>
      )}
    </div>
  );
};
