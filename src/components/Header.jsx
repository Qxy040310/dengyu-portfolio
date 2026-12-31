import { useEffect, useRef, useState } from 'react';
import { useContent } from '../context/ContentContext';
import { navItems } from '../data/content';
import { ArrowUpRight, Close, Cycle, Menu } from './Icons';

const NAV_SECTIONS = [
  { id: 'home', theme: 'hero' },
  { id: 'about', theme: 'paper' },
  { id: 'work', theme: 'paper' },
  { id: 'expertise', theme: 'dark' },
  { id: 'contact', theme: 'ember' },
];

export default function Header({ heroIndex = 0, heroTotal = 0, heroBackground, onNextHeroBackground }) {
  const { content } = useContent();
  const { site } = content;
  const [page, setPage] = useState({ active: 'home', theme: 'hero', scrolled: false });
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef(null);
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const menuToggleRef = useRef(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY || 0;
      // Must sit below the 86px anchor offset (74px on compact nav) so the
      // section just navigated to is already marked active when scrolling stops.
      const probe = 120;
      let current = NAV_SECTIONS[0];

      NAV_SECTIONS.forEach((section) => {
        const node = document.getElementById(section.id);
        if (node && node.getBoundingClientRect().top <= probe) current = section;
      });

      const nextScrolled = y > 36;
      setPage((previous) => {
        if (
          previous.active === current.id &&
          previous.theme === current.theme &&
          previous.scrolled === nextScrolled
        ) {
          return previous;
        }
        return { active: current.id, theme: current.theme, scrolled: nextScrolled };
      });

      if (progressRef.current) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const headerEl = headerRef.current;
    const overlayEl = menuRef.current;
    const inertNodes = [];
    document.querySelectorAll('.skip-link, #main, .contact').forEach((node) => {
      if (!node.hasAttribute('inert')) {
        node.setAttribute('inert', '');
        inertNodes.push(node);
      }
    });

    const getFocusable = () => {
      if (!headerEl || !overlayEl) return [];
      const nodes = [
        ...headerEl.querySelectorAll('a[href], button:not([disabled])'),
        ...overlayEl.querySelectorAll('a[href], button:not([disabled])'),
      ];
      return nodes.filter((node) => node.getClientRects().length > 0 && !node.closest('[inert]'));
    };

    menuToggleRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      // The open state keeps the fixed header (brand / CTA / close) and the
      // overlay interactive, so cycle focus through just those controls.
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !focusable.includes(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !focusable.includes(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 1120) setMenuOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      inertNodes.forEach((node) => node.removeAttribute('inert'));
      const active = document.activeElement;
      if (!active || active === document.body || !active.isConnected) {
        menuToggleRef.current?.focus({ preventScroll: true });
      }
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header
        ref={headerRef}
        className={`site-header${page.scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}`}
        data-theme={page.theme}
      >
        <span className="scroll-progress" ref={progressRef} aria-hidden="true" />
        <nav className="nav container" aria-label="主导航">
          <a
            className="brand"
            href="#home"
            aria-label={`${site.brand || site.name} — 返回首页`}
            onClick={closeMenu}
          >
            <span className="brand__name">
              {site.brand || site.name}
              <span className="brand__reg">®</span>
            </span>
            <span className="brand__sub" aria-hidden="true">
              {site.latin}
              <br />
              STUDIO
            </span>
          </a>

          <ul className="nav__links">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`nav__link${page.active === item.id ? ' is-active' : ''}`}
                  aria-current={page.active === item.id ? 'location' : undefined}
                >
                  {item.label}
                  <sup aria-hidden="true">{item.no}</sup>
                </a>
              </li>
            ))}
          </ul>

          <div className="nav__actions">
            <span className="nav__status">
              <span className="pulse-dot" aria-hidden="true" />
              新项目档期开放中
            </span>
            <a className="nav__cta" href="#contact" onClick={closeMenu}>
              聊聊项目
              <ArrowUpRight size={15} />
            </a>
            {heroTotal > 1 && typeof onNextHeroBackground === 'function' ? (
              <button
                type="button"
                className="hero-switch"
                onClick={onNextHeroBackground}
                aria-label={`切换首页背景，当前 ${heroIndex + 1}/${heroTotal}${
                  heroBackground?.label ? `：${heroBackground.label}` : ''
                }`}
                title="切换首页背景"
              >
                <Cycle size={15} />
                <span className="hero-switch__label">切换背景</span>
                <span className="hero-switch__count" aria-hidden="true">
                  {String(heroIndex + 1).padStart(2, '0')}/{String(heroTotal).padStart(2, '0')}
                </span>
              </button>
            ) : null}
              <button
                type="button"
                ref={menuToggleRef}
                className="menu-toggle"
              aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <Close size={17} /> : <Menu size={17} />}
              <span>{menuOpen ? '关闭' : '菜单'}</span>
            </button>
          </div>
        </nav>
      </header>

      {menuOpen ? (
        <div
          className="menu-overlay"
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="站点导航"
          ref={menuRef}
        >
          <nav className="menu-overlay__nav container" aria-label="移动端导航">
            <p className="menu-overlay__eyebrow">MENU — 导航</p>
            <ul>
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={closeMenu}
                    className={page.active === item.id ? 'is-active' : ''}
                  >
                    <span className="menu-overlay__no">{item.no}</span>
                    <span className="menu-overlay__label">{item.label}</span>
                    <ArrowUpRight size={24} />
                  </a>
                </li>
              ))}
            </ul>
            <div className="menu-overlay__foot">
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <p>
                {site.location} · {site.coords}
              </p>
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}
