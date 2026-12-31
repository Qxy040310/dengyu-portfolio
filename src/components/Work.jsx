import { useCallback, useState } from 'react';
import { useContent } from '../context/ContentContext';
import { ArrowUpRight, Edit, Upload } from './Icons';
import EditToast from './EditToast';
import ProjectModal from './ProjectModal';
import Reveal from './Reveal';
import SectionMarker from './SectionMarker';
import WorkEditor from './WorkEditor';

const COUNT_WORDS = ['零', '一', '两', '三', '四', '五', '六', '七', '八', '九', '十'];

function projectLead(count) {
  if (count <= 0) return '';
  const word = count <= 10 ? COUNT_WORDS[count] : String(count);
  return `${word}个项目，${word}种命题。`;
}

export default function Work() {
  const { content, ready } = useContent();
  const projects = content.projects;
  const [selected, setSelected] = useState(null);
  const [editorKey, setEditorKey] = useState(null);
  const [toast, setToast] = useState(null);

  const closeModal = useCallback(() => setSelected(null), []);
  const closeEditor = useCallback(() => setEditorKey(null), []);
  const dismissToast = useCallback(() => setToast(null), []);
  const handleSaved = useCallback((message) => {
    setEditorKey(null);
    setToast({ message, type: 'success' });
  }, []);

  const openEdit = () => setEditorKey(projects.length ? projects[0].id : 'new');
  const openNew = () => setEditorKey('new');
  const total = String(projects.length).padStart(2, '0');

  return (
    <section className="section work" id="work" data-theme="paper" aria-labelledby="work-heading">
      <div className="container">
        <SectionMarker
          no="03"
          label="精选项目"
          note="SELECTED WORK — 2025 / 2026"
          actions={
            <div className="marker-actions">
              <button
                type="button"
                className="marker-action marker-action--primary"
                onClick={openEdit}
                disabled={!ready}
              >
                <Edit size={14} />
                编辑项目
              </button>
              <button type="button" className="marker-action" onClick={openNew} disabled={!ready}>
                <Upload size={14} />
                上传项目
              </button>
            </div>
          }
        />

        <div className="work__head">
          <Reveal as="h2" id="work-heading" className="section-title work__title">
            作品，是<span className="serif-em">想法</span>
            <br />
            的<span className="serif-em">落地</span>。
          </Reveal>
          <Reveal as="p" className="work__intro" delay={120}>
            {projectLead(projects.length)}每个案例都从真实的问题出发，经由策略、设计与开发，最终成为可被使用、被感受、被记住的完整体验。
          </Reveal>
        </div>

        {projects.length ? (
          <div className="work__list">
            {projects.map((project, index) => {
              const displayNo = String(index + 1).padStart(2, '0');
              const openProject = () => setSelected({ ...project, no: displayNo });
              return (
                <Reveal
                  as="article"
                  key={project.id}
                  className={`project-row project-row--${index % 2 === 0 ? 'left' : 'right'}`}
                >
                  <div className="project-row__media">
                    <button
                      type="button"
                      className="project-card"
                      onClick={openProject}
                      aria-label={`查看项目详情：${project.title} ${project.latin}`}
                      aria-haspopup="dialog"
                    >
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        width={project.width}
                        height={project.height}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="project-card__scrim" aria-hidden="true" />
                      <span className="project-card__index" aria-hidden="true">
                        {displayNo}
                        <small>/ {total}</small>
                      </span>
                      <span className="project-card__year" aria-hidden="true">
                        {project.year}
                      </span>
                      <span className="project-card__mark" aria-hidden="true">
                        {project.latin.charAt(0)}
                      </span>
                      <span className="project-card__hint" aria-hidden="true">
                        <span>查看案例</span>
                        <ArrowUpRight size={18} />
                      </span>
                    </button>
                  </div>

                  <div className="project-row__info">
                    <p className="project-row__meta">
                      <span>
                        {displayNo} <i>/</i> {total}
                      </span>
                      <span>{project.year}</span>
                    </p>
                    <h3 className="project-row__title">
                      {project.title}
                      <span>{project.latin}</span>
                    </h3>
                    <p className="project-row__tagline">{project.tagline}</p>
                    <p className="project-row__summary">{project.summary}</p>
                    <ul className="project-row__tags" aria-label="项目服务范围">
                      {project.category
                        .split(' · ')
                        .filter(Boolean)
                        .map((tag, tagIndex) => (
                          <li key={`${tag}-${tagIndex}`}>{tag}</li>
                        ))}
                    </ul>
                    <button
                      type="button"
                      className="project-row__more"
                      onClick={openProject}
                      aria-label={`查看 ${project.title} ${project.latin} 项目详情`}
                    >
                      查看案例
                      <span className="round-arrow" aria-hidden="true">
                        <ArrowUpRight size={18} />
                      </span>
                    </button>
                  </div>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <Reveal className="work__empty" delay={80}>
            <p>还没有上传项目。把第一件作品放进来，让想法被看见。</p>
            <button type="button" className="text-link" onClick={openNew} disabled={!ready}>
              上传第一个项目
              <ArrowUpRight size={16} />
            </button>
          </Reveal>
        )}

        <Reveal className="work__foot" delay={60}>
          <p>更多案例与过程记录，持续整理中。</p>
          <a className="text-link" href="#contact">
            索取完整作品集
            <ArrowUpRight size={16} />
          </a>
        </Reveal>
      </div>

      {selected ? <ProjectModal project={selected} onClose={closeModal} /> : null}
      {editorKey ? (
        <WorkEditor initialProjectId={editorKey} onClose={closeEditor} onSaved={handleSaved} />
      ) : null}
      {toast ? <EditToast message={toast.message} type={toast.type} onDismiss={dismissToast} /> : null}
    </section>
  );
}
