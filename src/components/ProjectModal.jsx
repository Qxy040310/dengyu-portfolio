import { useEffect, useRef } from 'react';
import { ArrowUpRight, Close } from './Icons';

export default function ProjectModal({ project, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const backgroundNodes = [];

    // The overlay renders inside the Work section, so walk up the tree and
    // make every branch that is not an ancestor of the dialog inert.
    let branch = overlayRef.current;
    while (branch && branch !== document.body) {
      const parent = branch.parentElement;
      if (!parent) break;
      Array.from(parent.children).forEach((sibling) => {
        if (sibling !== branch && !sibling.hasAttribute('inert')) {
          sibling.setAttribute('inert', '');
          backgroundNodes.push(sibling);
        }
      });
      branch = parent;
    }

    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll('a[href], button:not([disabled])');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      backgroundNodes.forEach((node) => node.removeAttribute('inert'));
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, [onClose]);

  return (
    <div
      className="project-modal"
      role="presentation"
      ref={overlayRef}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="project-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        ref={dialogRef}
      >
        <header className="project-modal__bar">
          <div className="project-modal__bar-copy">
            <span className="project-modal__bar-no">CASE STUDY — {project.no}</span>
            <span className="project-modal__bar-title">
              {project.title} {project.latin}
            </span>
          </div>
          <button
            type="button"
            className="project-modal__close"
            onClick={onClose}
            aria-label="关闭项目详情"
            ref={closeRef}
          >
            <Close size={18} />
            <span>关闭</span>
          </button>
        </header>

        <div className="project-modal__body">
          <div className="project-modal__media">
            <img
              src={project.image}
              alt={project.imageAlt}
              width={project.width}
              height={project.height}
            />
            <span className="project-modal__media-caption">
              {project.year} / {project.tagline}
            </span>
          </div>

          <div className="project-modal__content">
            <p className="project-modal__eyebrow">{project.category}</p>
            <h2 id="project-modal-title">
              {project.title}
              <em>{project.latin}</em>
            </h2>
            <p className="project-modal__lead">{project.summary}</p>

            <div className="project-modal__sections">
              <div>
                <h3>
                  <span>01</span>挑战
                </h3>
                <p>{project.challenge}</p>
              </div>
              <div>
                <h3>
                  <span>02</span>解法
                </h3>
                <p>{project.approach}</p>
              </div>
              <div>
                <h3>
                  <span>03</span>成果
                </h3>
                <p>{project.outcome}</p>
              </div>
            </div>

            {project.results.length ? (
              <div className="project-modal__results">
                {project.results.map((result, index) => (
                  <div key={`${result.label}-${index}`}>
                    <span className="project-modal__result-value">
                      {result.value}
                      <small>{result.unit}</small>
                    </span>
                    <span className="project-modal__result-label">{result.label}</span>
                  </div>
                ))}
              </div>
            ) : null}

            <dl className="project-modal__meta">
              <div>
                <dt>角色</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt>服务</dt>
                <dd>{project.services}</dd>
              </div>
            </dl>

            <a className="project-modal__cta" href="#contact" onClick={onClose}>
              我也想要这样的项目
              <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
