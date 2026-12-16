import { useEffect } from 'react';

export type LightboxState = {
  items: { src: string; alt: string }[];
  index: number;
} | null;

export function Lightbox({
  state,
  onClose,
  onStep,
}: {
  state: LightboxState;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state, onClose, onStep]);

  if (!state) return null;
  const current = state.items[state.index];
  if (!current) return null;

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={current.alt} onClick={onClose}>
      <div className="lightbox__frame" onClick={(e) => e.stopPropagation()}>
        <img src={current.src} alt={current.alt} />
      </div>
      <div className="lightbox__bar" onClick={(e) => e.stopPropagation()}>
        {state.items.length > 1 && (
          <button type="button" className="lightbox__btn" onClick={() => onStep(-1)}>
            ← Prev
          </button>
        )}
        <span>
          {current.alt} ({state.index + 1} / {state.items.length})
        </span>
        {state.items.length > 1 && (
          <button type="button" className="lightbox__btn" onClick={() => onStep(1)}>
            Next →
          </button>
        )}
        <button type="button" className="lightbox__btn" onClick={onClose}>
          Close (Esc)
        </button>
      </div>
    </div>
  );
}
