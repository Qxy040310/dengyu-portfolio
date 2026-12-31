import { Fragment, useEffect, useRef } from 'react';
import { useContent } from '../context/ContentContext';
import { heroBackgrounds } from '../data/content';
import { ArrowDown } from './Icons';

export default function Hero({ backgroundIndex = 0 }) {
  const { content } = useContent();
  const { site } = content;
  const coords = site.coords
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
  const bgRef = useRef(null);

  useEffect(() => {
    const node = bgRef.current;
    if (!node) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY || 0;
      if (y > window.innerHeight * 1.25) return;
      node.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0) scale(1.04)`;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="hero" id="home" data-theme="hero" aria-labelledby="hero-title">
      <div className="hero__bg" ref={bgRef} aria-hidden="true">
        {heroBackgrounds.map((background, index) => (
          <picture
            key={background.id}
            className={`hero__slide${index === backgroundIndex ? ' is-active' : ''}`}
          >
            <source media="(max-width: 1600px)" srcSet={background.small} />
            <img
              src={background.src}
              alt=""
              width={background.width}
              height={background.height}
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'low'}
              decoding="async"
            />
          </picture>
        ))}
      </div>
      <div className="hero__veil" aria-hidden="true" />
      <div className="hero__glow" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__top">
          <p className="hero__top-item">
            <span className="hero__top-dot" aria-hidden="true" />
            {site.role}
          </p>
          <p className="hero__top-item hero__top-item--right">
            PORTFOLIO — VOL. 06 <span>/</span> 2026
          </p>
        </div>

        <div className="hero__center">
          <span className="hero__side hero__side--left" aria-hidden="true">
            EST. 2018
            <br />
            SHANGHAI, CN
          </span>

          <div className="hero__title-wrap">
            <p className="hero__pre">为有远见的人，做经得起时间的设计</p>
            <h1 id="hero-title" className="hero__title">
              <span className="hero__line">
                <span className="hero__line-inner" style={{ '--d': 0 }}>
                  把想法，带到
                </span>
              </span>
              <span className="hero__line hero__line--last">
                <span className="hero__line-inner" style={{ '--d': 1 }}>
                  更远的地方<span className="hero__dot">。</span>
                </span>
              </span>
            </h1>
            <p className="hero__script">
              <span className="hero__script-rule" aria-hidden="true" />
              Take ideas further.
              <span className="hero__script-rule" aria-hidden="true" />
            </p>
          </div>

          <span className="hero__side hero__side--right" aria-hidden="true">
            {coords.map((part, index) => (
              <Fragment key={index}>
                {index > 0 ? <br /> : null}
                {part}
              </Fragment>
            ))}
          </span>
        </div>

        <div className="hero__bottom">
          <a className="hero__scroll" href="#about" aria-label="向下探索">
            <span className="hero__scroll-label">向下探索</span>
            <span className="hero__scroll-icon" aria-hidden="true">
              <ArrowDown size={16} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
