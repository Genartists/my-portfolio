import { useEffect, useState } from 'react';

interface TypingTextProps {
  phrases: readonly string[];
  loop?: boolean;
  typeSpeedMs?: number;
  deleteSpeedMs?: number;
  pauseMs?: number;
  showCursor?: boolean;
  hideCursorOnDone?: boolean;
  reserveSpace?: boolean;
  className?: string;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function TypingText({
  phrases,
  loop = true,
  typeSpeedMs = 50,
  deleteSpeedMs = 28,
  pauseMs = 1800,
  showCursor = true,
  hideCursorOnDone = false,
  reserveSpace = false,
  className = '',
}: TypingTextProps) {
  const reduced = prefersReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(() =>
    reduced ? (phrases[0]?.length ?? 0) : 0
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const currentPhrase = phrases[phraseIndex % Math.max(phrases.length, 1)] ?? '';
  const isDone = !loop && !isDeleting && charIndex >= currentPhrase.length;

  useEffect(() => {
    if (reduced || phrases.length === 0) return;

    if (!isDeleting && charIndex < currentPhrase.length) {
      const timer = window.setTimeout(
        () => setCharIndex((prev) => prev + 1),
        typeSpeedMs
      );
      return () => window.clearTimeout(timer);
    }

    if (!isDeleting && charIndex >= currentPhrase.length) {
      if (!loop) return;
      const timer = window.setTimeout(() => setIsDeleting(true), pauseMs);
      return () => window.clearTimeout(timer);
    }

    if (isDeleting && charIndex > 0) {
      const timer = window.setTimeout(
        () => setCharIndex((prev) => prev - 1),
        deleteSpeedMs
      );
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [
    reduced,
    phrases.length,
    currentPhrase,
    charIndex,
    isDeleting,
    loop,
    typeSpeedMs,
    deleteSpeedMs,
    pauseMs,
  ]);

  const visibleText = currentPhrase.slice(0, charIndex);
  const renderCursor = showCursor && !(hideCursorOnDone && isDone);

  if (reserveSpace) {
    return (
      <span
        className={`relative inline-block ${className}`}
        data-typing-done={isDone ? 'true' : 'false'}
      >
        <span className="invisible select-none" aria-hidden="true">
          {phrases[0] ?? ''}
        </span>
        <span className="absolute inset-0" data-typing-visible="">
          {visibleText}
          {renderCursor && <span aria-hidden="true" className="os-cursor" />}
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-block min-h-[1em] ${className}`}
      data-typing-done={isDone ? 'true' : 'false'}
    >
      <span data-typing-visible="">
        {visibleText}
        {renderCursor && <span aria-hidden="true" className="os-cursor" />}
      </span>
    </span>
  );
}
