import React, { useEffect, useRef, useState } from 'react';

interface TypewriterHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  style?: React.CSSProperties;
  charDelayMs?: number;
  startDelayMs?: number;
  triggerOnMount?: boolean;
  ready?: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const TypewriterHeading: React.FC<TypewriterHeadingProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  style,
  charDelayMs = 34,
  startDelayMs = 120,
  triggerOnMount = false,
  ready = true,
}) => {
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const [hasTriggered, setHasTriggered] = useState<boolean>(() => prefersReducedMotion());
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    prefersReducedMotion() ? text.length : 0
  );
  const [isDone, setIsDone] = useState<boolean>(() => prefersReducedMotion());

  // Reset if text prop changes
  useEffect(() => {
    if (prefersReducedMotion()) {
      setHasTriggered(true);
      setVisibleCount(text.length);
      setIsDone(true);
    }
  }, [text]);

  // Trigger via IntersectionObserver or mount
  useEffect(() => {
    if (!ready || hasTriggered) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setHasTriggered(true);
      setVisibleCount(text.length);
      setIsDone(true);
      return;
    }

    if (triggerOnMount) {
      setHasTriggered(true);
      return;
    }

    const node = containerRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setHasTriggered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasTriggered(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);

    // Fail-safe so heading is never permanently blank
    const failSafe = window.setTimeout(() => {
      setHasTriggered(true);
    }, 3500);

    return () => {
      observer.disconnect();
      window.clearTimeout(failSafe);
    };
  }, [ready, hasTriggered, triggerOnMount, text.length]);

  // Progressive character reveal
  useEffect(() => {
    if (!hasTriggered || isDone) return;

    let intervalId: number | undefined;
    const startTimer = window.setTimeout(() => {
      setVisibleCount(1);
      intervalId = window.setInterval(() => {
        setVisibleCount((prev) => {
          if (prev >= text.length) {
            if (intervalId) window.clearInterval(intervalId);
            setIsDone(true);
            return text.length;
          }
          return prev + 1;
        });
      }, charDelayMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [hasTriggered, isDone, text, charDelayMs, startDelayMs]);

  const typedText = isDone ? text : text.slice(0, visibleCount);

  return (
    <Tag
      ref={containerRef}
      aria-label={text}
      className={`relative ${className}`.trim()}
      style={style}
    >
      {/* Invisible full text reserves exact multi-line dimensions so layout never jumps */}
      <span aria-hidden="true" className="invisible select-none block">
        {text}
      </span>

      {/* Animated progressive text layer */}
      <span aria-hidden="true" className="absolute inset-0 block">
        <span>{typedText}</span>
        {!isDone && hasTriggered && (
          <span
            className="inline-block align-baseline ml-1 w-[2.5px] h-[0.86em] translate-y-[0.08em] rounded-full bg-gradient-to-b from-[#A855F7] via-[#7C3AED] to-[#22D3EE] shadow-[0_0_10px_rgba(168,85,247,0.85),0_0_14px_rgba(34,211,238,0.65)] animate-typewriter-cursor"
          />
        )}
      </span>
    </Tag>
  );
};
