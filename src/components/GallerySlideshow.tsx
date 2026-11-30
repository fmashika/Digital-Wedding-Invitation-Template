import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { ResilientImage } from './ResilientImage';

export interface SlideshowPhoto {
  id: string;
  src: string;
  title: string;
  category: string;
  location: string;
  caption: string;
  imgClass?: string;
}

interface GallerySlideshowProps {
  photos: SlideshowPhoto[];
  filterCssClass: string;
  isModalOpen: boolean;
  onOpenPhoto: (index: number) => void;
}

const AUTOPLAY_INTERVAL_MS = 4500;
const SWIPE_THRESHOLD_PX = 42;

export function GallerySlideshow({
  photos,
  filterCssClass,
  isModalOpen,
  onOpenPhoto,
}: GallerySlideshowProps) {
  const shouldReduceMotion = useReducedMotion();
  const [slideIndex, setSlideIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(() => !shouldReduceMotion);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [isDocumentHidden, setIsDocumentHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const pointerStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);

  const safeIndex = photos.length > 0 ? slideIndex % photos.length : 0;
  const currentPhoto = photos[safeIndex];

  useEffect(() => {
    setSlideIndex(0);
  }, [photos]);

  useEffect(() => {
    if (shouldReduceMotion) {
      setIsAutoPlaying(false);
    }
  }, [shouldReduceMotion]);

  useEffect(() => {
    const handleVisibility = () => setIsDocumentHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const goToPrevious = useCallback(() => {
    if (photos.length <= 1) return;
    setSlideIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  const goToNext = useCallback(() => {
    if (photos.length <= 1) return;
    setSlideIndex((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

  const shouldTick =
    isAutoPlaying &&
    !isHovered &&
    !isFocusedWithin &&
    !isModalOpen &&
    !isDocumentHidden &&
    !shouldReduceMotion &&
    photos.length > 1;

  useEffect(() => {
    if (!shouldTick) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % photos.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [shouldTick, photos.length]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerStartXRef.current = e.clientX;
    didSwipeRef.current = false;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) return;
    const deltaX = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;

    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX && photos.length > 1) {
      didSwipeRef.current = true;
      if (deltaX < 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }
  };

  if (!currentPhoto) return null;

  const formattedCurrent = String(safeIndex + 1).padStart(2, '0');
  const formattedTotal = String(photos.length).padStart(2, '0');

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Wedding event photo slideshow"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocusedWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusedWithin(false);
        }
      }}
      className="mt-7 overflow-hidden rounded-2xl border border-[#DCE4EC] bg-[#F4F7FA]"
    >
      <div
        className="relative overflow-hidden select-none touch-pan-y"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStartXRef.current = null;
        }}
      >
        <div
          className={`flex will-change-transform ${
            shouldReduceMotion
              ? ''
              : 'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]'
          }`}
          style={{
            transform: `translate3d(-${safeIndex * 100}%, 0, 0)`,
          }}
        >
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              aria-hidden={index !== safeIndex}
              className="relative w-full shrink-0 h-[280px] sm:h-[400px] lg:h-[460px] bg-[#13212E]"
            >
              <button
                type="button"
                tabIndex={index === safeIndex ? 0 : -1}
                onClick={() => {
                  if (didSwipeRef.current) {
                    didSwipeRef.current = false;
                    return;
                  }
                  onOpenPhoto(index);
                }}
                aria-label={`Open ${photo.title} in full viewer`}
                className="group relative block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
              >
                <ResilientImage
                  src={photo.src}
                  alt={photo.title}
                  fallbackTitle={photo.title}
                  loading="eager"
                  className={`w-full h-full transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.02] ${
                    photo.imgClass ?? 'object-cover'
                  } ${filterCssClass}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1924]/85 via-[#0E1924]/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="max-w-2xl">
                    <p className="text-xs text-white/80">
                      {photo.category} · {photo.location}
                    </p>
                    <h3 className="mt-1 font-display text-2xl sm:text-3xl text-white">
                      {photo.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-white/85 line-clamp-2">
                      {photo.caption}
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-white/90 group-hover:text-white shrink-0 whitespace-nowrap">
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View full frame</span>
                  </span>
                </div>
              </button>
            </div>
          ))}
        </div>

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous slide"
              className="hidden sm:inline-flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0E1924]/70 text-white border border-white/20 hover:bg-[#0E1924]/90 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next slide"
              className="hidden sm:inline-flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0E1924]/70 text-white border border-white/20 hover:bg-[#0E1924]/90 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="px-4 sm:px-6 py-2.5 bg-[#F9FBFD] border-t border-[#DCE4EC] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={goToPrevious}
                aria-label="Previous slide"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-[#3A5066] hover:text-[#1A2B3C] hover:bg-[#EEF3F7] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goToNext}
                aria-label="Next slide"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-[#3A5066] hover:text-[#1A2B3C] hover:bg-[#EEF3F7] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsAutoPlaying((prev) => !prev)}
                aria-pressed={isAutoPlaying}
                aria-label={
                  isAutoPlaying
                    ? 'Pause photo slideshow'
                    : 'Play photo slideshow'
                }
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-xs font-medium text-[#23374B] hover:bg-[#EEF3F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-4 ml-auto">
          {photos.length > 1 && (
            <div
              className="flex items-center gap-1"
              role="tablist"
              aria-label="Choose slideshow photo"
            >
              {photos.map((photo, index) => {
                const isActive = index === safeIndex;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Slide ${index + 1}: ${photo.title}`}
                    onClick={() => setSlideIndex(index)}
                    className="min-h-[44px] px-1 inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23374B]"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-colors duration-200 ${
                        isActive
                          ? 'w-7 bg-[#23374B]'
                          : 'w-2.5 bg-[#CBD6E2] hover:bg-[#8EA2B6]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}

          <span
            aria-live="polite"
            className="text-xs font-medium text-[#53667A] tabular-nums whitespace-nowrap shrink-0"
          >
            {formattedCurrent} / {formattedTotal}
          </span>
        </div>
      </div>
    </div>
  );
}
