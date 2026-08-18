"use client";

import { useState, useEffect, useCallback } from "react";

interface Slide {
  image: string;
  title: string;
  subtitle: string;
}

// Replace these with real project/site photos — placeholders shown for layout.
// Recommended size: 1600x800+ landscape, optimized/compressed for web.
const SLIDES: Slide[] = [
  {
    image: "/images/scroller1.png",
    title: "",//image: "public/images/scroller1.png",
    subtitle: "",//Residential & commercial projects across Punjab
  },
  {
    image: "/images/scroller2.png",
    title: "Quality You Can Trust",
    subtitle: "Every project delivered on time, on budget",
  },
  {
    image: "/images/scroller3.png",
    title: "From Foundation to Handover",
    subtitle: "End-to-end construction management",
  },
];

const AUTOPLAY_MS = 5000;

export default function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((index: number) => {
    setActive(((index % SLIDES.length) + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => goTo(active + 1), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [active, paused, goTo]);

  return (
    <div className="relative w-full h-[60vh] min-h-[380px] max-h-[560px] overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {SLIDES.map((slide, i) => (
        <div key={slide.image} className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${i === active ? "opacity-100 z-10" : "opacity-0 z-0"}`}>
          <img src={slide.image} alt={slide.title} className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${ i=== active ? "scale-110" : "scale-100"}`}/>
          {/* Brand-matched gradient overlay for readable text */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(3,106,112,0.15) 0%, rgba(3,106,112,0.55) 100%)",}}/>
          <div className="absolute bottom-0 left-0 right-0 px-6 pb-10 md:px-16 md:pb-14">
            <h2 className="text-white text-2xl md:text-5xl font-extrabold tracking-tight drop-shadow-lg max-w-2xl">
              {slide.title}
            </h2>
            <p className="text-cyan-50 text-sm md:text-lg mt-2 max-w-xl drop-shadow">
              {slide.subtitle}
            </p>
          </div>
        </div>
      ))}

      {/* Dot indicators */}
      <div className="absolute bottom-4 right-6 md:right-16 z-20 flex gap-2">
        {SLIDES.map((_, i) => (
          <button key={i} aria-label={`Go to slide ${i + 1}`} onClick={() => goTo(i)} className={`h-2 rounded-full transition-all duration-300 ${ i === active ? "w-8 bg-white" : "w-2 bg-white/50 hover:bg-white/80"}`}/>
        ))}
      </div>
    </div>
  );
}
