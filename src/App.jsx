import { useCallback, useEffect, useState } from 'react';
import About from './components/About';
import Contact from './components/Contact';
import Expertise from './components/Expertise';
import Header from './components/Header';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Work from './components/Work';
import { heroBackgrounds } from './data/content';

const HERO_ROTATE_MS = 8000;

export default function App() {
  const [heroIndex, setHeroIndex] = useState(0);
  const heroTotal = heroBackgrounds.length;
  const nextHeroBackground = useCallback(() => {
    setHeroIndex((current) => (current + 1) % heroTotal);
  }, [heroTotal]);

  useEffect(() => {
    if (heroTotal < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const hero = document.getElementById('home');
    if (!hero) return undefined;

    let inView = true;
    let timer = 0;
    const schedule = () => {
      window.clearTimeout(timer);
      if (inView && !document.hidden) {
        timer = window.setTimeout(nextHeroBackground, HERO_ROTATE_MS);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35);
        schedule();
      },
      { threshold: [0, 0.35, 0.6] },
    );
    observer.observe(hero);

    const onVisibilityChange = () => schedule();
    document.addEventListener('visibilitychange', onVisibilityChange);
    schedule();

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [heroIndex, heroTotal, nextHeroBackground]);

  return (
    <>
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <Header
        heroIndex={heroIndex}
        heroTotal={heroTotal}
        heroBackground={heroBackgrounds[heroIndex]}
        onNextHeroBackground={nextHeroBackground}
      />
      <main id="main">
        <Hero backgroundIndex={heroIndex} />
        <Marquee />
        <About />
        <Work />
        <Expertise />
      </main>
      <Contact />
    </>
  );
}
