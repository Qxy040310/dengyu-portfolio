import { useRef, useState } from 'react';
import { useContent } from '../context/ContentContext';
import { processImage } from '../utils/image';
import EditorDialog from './EditorDialog';
import { ImageIcon, Plus, Trash, Upload } from './Icons';

const MAX_RESULTS = 4;
const EMPTY_RESULT = { value: '', unit: '', label: '' };
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif';

const REQUIRED_FIELDS = [
  ['title', '项目名称'],
  ['latin', '英文标识'],
  ['tagline', '项目副标题 / 类型'],
  ['year', '年份'],
  ['category', '服务范围 / 标签'],
  ['role', '担任角色'],
  ['services', '提供的服务'],
  ['summary', '项目简介'],
  ['challenge', '挑战'],
  ['approach', '解法'],
  ['outcome', '成果'],
];

function emptyDraft() {
  return {
    id: '',
    title: '',
    latin: '',
    tagline: '',
    year: String(new Date().getFullYear()),
    category: '',
    role: '',
    services: '',
    image: '',
    imageAlt: '',
    width: 0,
    height: 0,
    summary: '',
    challenge: '',
    approach: '',
    outcome: '',
    results: [],
  };
}

function toDraft(project) {
  return {
    id: project.id || '',
    title: project.title || '',
    latin: project.latin || '',
    tagline: project.tagline || '',
    year: project.year || '',
    category: project.category || '',
    role: project.role || '',
    services: project.services || '',
    image: project.image || '',
    imageAlt: project.imageAlt || '',
    width: Number(project.width) || 0,
    height: Number(project.height) || 0,
    summary: project.summary || '',
    challenge: project.challenge || '',
    approach: project.approach || '',
    outcome: project.outcome || '',
    results: Array.isArray(project.results)
      ? project.results.map((result) => ({
          value: result?.value || '',
          unit: result?.unit || '',
          label: result?.label || '',
        }))
      : [],
  };
}

function resolveInitial(projects, initialProjectId) {
  if (initialProjectId && initialProjectId !== 'new') {
    const wanted = projects.find((project) => project.id === initialProjectId);
    if (wanted) return { key: wanted.id, draft: toDraft(wanted) };
  }
  if (initialProjectId !== 'new' && projects.length) {
    return { key: projects[0].id, draft: toDraft(projects[0]) };
  }
  return { key: 'new', draft: emptyDraft() };
}

function scrollEditorToTop() {
  const body = document.querySelector('.editor-overlay .editor-panel__body');
  if (body) body.scrollTop = 0;
}

export default function WorkEditor({ initialProjectId = null, onClose, onSaved }) {
  const { content, commit, ready } = useContent();
  const projects = content.projects;
  const [initial] = useState(() => resolveInitial(projects, initialProjectId));
  const [activeKey, setActiveKey] = useState(initial.key);
  const [draft, setDraft] = useState(initial.draft);
  const pristineRef = useRef(JSON.stringify(initial.draft));
  const imageInputRef = useRef(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const isNew = activeKey === 'new';
  const working = saving || deleting || imageBusy;
  const dirty = JSON.stringify(draft) !== pristineRef.current;

  const update = (field, value) => {
    setError('');
    setDraft((previous) => ({ ...previous, [field]: value }));
  };

  const updateResult = (index, field, value) => {
    setError('');
    setDraft((previous) => ({
      ...previous,
      results: previous.results.map((result, resultIndex) =>
        resultIndex === index ? { ...result, [field]: value } : result,
      ),
    }));
  };

  const addResult = () => {
    if (draft.results.length >= MAX_RESULTS) return;
    setError('');
    setDraft((previous) => ({ ...previous, results: [...previous.results, { ...EMPTY_RESULT }] }));
  };

  const removeResult = (index) => {
    setError('');
    setDraft((previous) => ({
      ...previous,
      results: previous.results.filter((_, resultIndex) => resultIndex !== index),
    }));
  };

  const handleImageFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || working) return;

    setError('');
    setImageBusy(true);
    try {
      const image = await processImage(file, { maxWidth: 2400, maxHeight: 2400, quality: 0.86 });
      setDraft((previous) => ({
        ...previous,
        image: image.dataUrl,
        width: image.width,
        height: image.height,
      }));
    } catch (uploadError) {
      setError(uploadError?.message || '图片处理失败，请更换一张图片后重试。');
    } finally {
      setImageBusy(false);
    }
  };

  const handleSelect = (key) => {
    if (key === activeKey || working) return;
    if (dirty && !window.confirm('当前修改尚未保存，切换项目后会丢失。确定继续吗？')) return;

    if (key === 'new') {
      const nextDraft = emptyDraft();
      setActiveKey('new');
      setDraft(nextDraft);
      pristineRef.current = JSON.stringify(nextDraft);
    } else {
      const project = projects.find((item) => item.id === key);
      if (!project) return;
      const nextDraft = toDraft(project);
      setActiveKey(project.id);
      setDraft(nextDraft);
      pristineRef.current = JSON.stringify(nextDraft);
    }
    setError('');
    setConfirmingDelete(false);
    scrollEditorToTop();
  };

  const buildPayload = () => {
    for (const [field, label] of REQUIRED_FIELDS) {
      if (!String(draft[field] || '').trim()) {
        throw new Error(`请填写「${label}」。`);
      }
    }
    if (!draft.image) throw new Error('请先上传一张项目封面图片。');
    if (!Number(draft.width) || !Number(draft.height)) throw new Error('封面图片尺寸无效，请重新上传。');

    const results = [];
    draft.results.forEach((result, index) => {
      const value = result.value.trim();
      const unit = result.unit.trim();
      const label = result.label.trim();
      if (!value && !unit && !label) return;
      if (!value || !label) {
        throw new Error(`项目成果第 ${index + 1} 项请同时填写数值与说明。`);
      }
      results.push({ value, unit, label });
    });

    const latin = draft.latin.trim().toUpperCase();
    const index = isNew ? projects.length : projects.findIndex((project) => project.id === activeKey);
    return {
      id: isNew ? `project-${Date.now().toString(36)}` : activeKey,
      no: String(Math.max(index, 0) + 1).padStart(2, '0'),
      title: draft.title.trim(),
      latin,
      tagline: draft.tagline.trim(),
      year: draft.year.trim(),
      category: draft.category.trim(),
      role: draft.role.trim(),
      services: draft.services.trim(),
      image: draft.image,
      imageAlt: draft.imageAlt.trim() || `${draft.title.trim()} ${latin} 项目封面`,
      width: Number(draft.width),
      height: Number(draft.height),
      summary: draft.summary.trim(),
      challenge: draft.challenge.trim(),
      approach: draft.approach.trim(),
      outcome: draft.outcome.trim(),
      results,
    };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (working || !ready) return;

    let payload;
    try {
      payload = buildPayload();
    } catch (validationError) {
      setError(validationError.message);
      return;
    }

    setError('');
    setSaving(true);
    try {
      await commit((previous) => ({
        ...previous,
        projects: isNew
          ? [...previous.projects, payload]
          : previous.projects.map((project) => (project.id === payload.id ? payload : project)),
      }));
      onSaved?.(isNew ? '新项目已发布到作品页' : '项目信息已更新');
    } catch (saveError) {
      setError(saveError?.message || '项目保存失败，请稍后重试。');
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (working || isNew) return;
    setError('');
    setDeleting(true);
    try {
      await commit((previous) => ({
        ...previous,
        projects: previous.projects.filter((project) => project.id !== activeKey),
      }));
      onSaved?.('项目已删除');
    } catch (deleteError) {
      setError(deleteError?.message || '项目删除失败，请稍后重试。');
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  const footer = confirmingDelete ? (
    <>
      <div className="editor-footer__status" role="alert">
        <span className="editor-error">
          确定删除「{draft.title || '当前项目'}」吗？项目会立即从作品页移除，且无法撤销。
        </span>
      </div>
      <div className="editor-footer__actions">
        <button
          type="button"
          className="editor-btn editor-btn--ghost"
          onClick={() => setConfirmingDelete(false)}
          disabled={working}
        >
          保留项目
        </button>
        <button
          type="button"
          className="editor-btn editor-btn--danger-solid"
          onClick={handleDelete}
          disabled={working}
        >
          {deleting ? '正在删除…' : '确认删除'}
        </button>
      </div>
    </>
  ) : (
    <>
      <div className="editor-footer__status" role="status">
        {error ? (
          <span className="editor-error">{error}</span>
        ) : (
          '修改只保存在当前浏览器，不会上传服务器。'
        )}
      </div>
      <div className="editor-footer__actions">
        {!isNew ? (
          <button
            type="button"
            className="editor-btn editor-btn--danger"
            onClick={() => {
              setError('');
              setConfirmingDelete(true);
            }}
            disabled={working}
          >
            删除项目
          </button>
        ) : null}
        <button type="button" className="editor-btn editor-btn--ghost" onClick={onClose} disabled={working}>
          取消
        </button>
        <button
          type="submit"
          form="work-editor-form"
          className="editor-btn editor-btn--solid"
          disabled={working || !ready || !dirty}
        >
          {saving ? '保存中…' : isNew ? '发布项目' : '保存项目'}
        </button>
      </div>
    </>
  );

  return (
    <EditorDialog
      kicker="编辑内容 / WORK"
      title={isNew ? '上传新项目' : '编辑项目'}
      size="work"
      busy={working}
      onClose={onClose}
      footer={footer}
    >
      <form id="work-editor-form" className="editor-form work-editor" onSubmit={handleSubmit} noValidate>
        <div className="work-editor__tabs" role="group" aria-label="选择要编辑的项目">
          {projects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              className={`work-tab${activeKey === project.id ? ' is-active' : ''}`}
              aria-pressed={activeKey === project.id}
              onClick={() => handleSelect(project.id)}
              disabled={working}
              title={`${project.title} ${project.latin}`}
            >
              <span className="work-tab__no">{String(index + 1).padStart(2, '0')}</span>
              <span className="work-tab__name">{project.title}</span>
              <span className="work-tab__latin">{project.latin}</span>
            </button>
          ))}
          <button
            type="button"
            className={`work-tab work-tab--new${isNew ? ' is-active' : ''}`}
            aria-pressed={isNew}
            onClick={() => handleSelect('new')}
            disabled={working}
          >
            <Plus size={14} />
            <span>上传新项目</span>
          </button>
        </div>

        <p className="editor-note">
          <span className="editor-note__dot" aria-hidden="true" />
          {isNew
            ? '填写项目资料并上传封面图片，保存后会出现在精选项目列表，访客也可打开案例详情。'
            : '在这里更新项目资料或更换封面图片；也可以切换到「上传新项目」添加自己的作品。'}
        </p>

        <fieldset className="editor-section">
          <legend>
            <span>01</span> 项目封面
          </legend>
          <div className="work-cover">
            <div className={`work-cover__preview${draft.image ? ' has-image' : ''}`}>
              {draft.image ? (
                <img src={draft.image} alt={draft.imageAlt || '项目封面预览'} />
              ) : (
                <div className="work-cover__empty">
                  <ImageIcon size={28} />
                  <span>还没有封面图片</span>
                </div>
              )}
            </div>
            <div className="work-cover__meta">
              <p className="editor-note">
                <span className="editor-note__dot" aria-hidden="true" />
                建议上传横版图片（如 16:10 或 4:3）。图片会在本机压缩并保存，不会上传到服务器。
              </p>
              <div className="work-cover__actions">
                <button
                  type="button"
                  className="editor-add work-cover__upload"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={working}
                >
                  <Upload size={15} />
                  {imageBusy ? '正在处理图片…' : draft.image ? '更换封面图片' : '上传项目图片'}
                </button>
                <span className="work-cover__size">
                  {draft.width && draft.height
                    ? `${draft.width} × ${draft.height} px · 已保存在本机`
                    : '支持 JPG / PNG / WebP / GIF / AVIF'}
                </span>
              </div>
              <input
                ref={imageInputRef}
                id="work-image-input"
                name="work-image"
                className="editor-file-input"
                type="file"
                accept={IMAGE_ACCEPT}
                onChange={handleImageFile}
                aria-label="上传项目封面图片"
              />
              <label className="editor-field work-cover__alt" htmlFor="work-image-alt">
                <span className="editor-field__label">图片描述（选填）</span>
                <input
                  id="work-image-alt"
                  name="work-image-alt"
                  type="text"
                  value={draft.imageAlt}
                  onChange={(event) => update('imageAlt', event.target.value)}
                  maxLength={160}
                  placeholder="用一句话描述封面内容，便于无障碍阅读"
                />
              </label>
            </div>
          </div>
        </fieldset>

        <fieldset className="editor-section">
          <legend>
            <span>02</span> 项目基本信息
          </legend>
          <div className="editor-grid">
            <label className="editor-field" htmlFor="work-title">
              <span className="editor-field__label">项目名称 *</span>
              <input
                id="work-title"
                name="work-title"
                type="text"
                value={draft.title}
                onChange={(event) => update('title', event.target.value)}
                maxLength={30}
                placeholder="例如：栖野"
              />
              <span className="editor-field__hint">显示在作品卡片的大标题中。</span>
            </label>
            <label className="editor-field" htmlFor="work-latin">
              <span className="editor-field__label">英文标识 *</span>
              <input
                id="work-latin"
                name="work-latin"
                type="text"
                value={draft.latin}
                onChange={(event) => update('latin', event.target.value.toUpperCase())}
                maxLength={24}
                placeholder="例如：QIYE"
              />
              <span className="editor-field__hint">显示在中文标题旁，建议 2–12 个大写字母。</span>
            </label>
            <label className="editor-field" htmlFor="work-tagline">
              <span className="editor-field__label">项目副标题 / 类型 *</span>
              <input
                id="work-tagline"
                name="work-tagline"
                type="text"
                value={draft.tagline}
                onChange={(event) => update('tagline', event.target.value)}
                maxLength={60}
                placeholder="例如：东方植物香氛品牌"
              />
            </label>
            <label className="editor-field" htmlFor="work-year">
              <span className="editor-field__label">年份 *</span>
              <input
                id="work-year"
                name="work-year"
                type="text"
                value={draft.year}
                onChange={(event) => update('year', event.target.value)}
                maxLength={12}
                placeholder="例如：2026"
              />
            </label>
            <label className="editor-field editor-field--wide" htmlFor="work-category">
              <span className="editor-field__label">服务范围 / 标签 *</span>
              <input
                id="work-category"
                name="work-category"
                type="text"
                value={draft.category}
                onChange={(event) => update('category', event.target.value)}
                maxLength={120}
                placeholder="例如：品牌策略 · 视觉识别 · 包装系统"
              />
              <span className="editor-field__hint">用「 · 」分隔，会显示为卡片上的标签。</span>
            </label>
            <label className="editor-field editor-field--wide" htmlFor="work-role">
              <span className="editor-field__label">担任角色 *</span>
              <input
                id="work-role"
                name="work-role"
                type="text"
                value={draft.role}
                onChange={(event) => update('role', event.target.value)}
                maxLength={80}
                placeholder="例如：品牌设计 / 艺术指导"
              />
            </label>
            <label className="editor-field editor-field--wide" htmlFor="work-services">
              <span className="editor-field__label">提供的服务 *</span>
              <input
                id="work-services"
                name="work-services"
                type="text"
                value={draft.services}
                onChange={(event) => update('services', event.target.value)}
                maxLength={140}
                placeholder="例如：品牌策略 / 视觉识别 / 包装设计 / 艺术指导"
              />
              <span className="editor-field__hint">用于项目详情底部的「服务」一栏。</span>
            </label>
          </div>
        </fieldset>

        <fieldset className="editor-section">
          <legend>
            <span>03</span> 案例叙述
          </legend>
          <div className="editor-stack">
            <label className="editor-field" htmlFor="work-summary">
              <span className="editor-field__label">项目简介 *</span>
              <textarea
                id="work-summary"
                name="work-summary"
                value={draft.summary}
                onChange={(event) => update('summary', event.target.value)}
                rows={3}
                maxLength={320}
                placeholder="用一两句话概括项目解决的问题与价值，会显示在作品卡片和详情页开头。"
              />
            </label>
            <label className="editor-field" htmlFor="work-challenge">
              <span className="editor-field__label">01 挑战 *</span>
              <textarea
                id="work-challenge"
                name="work-challenge"
                value={draft.challenge}
                onChange={(event) => update('challenge', event.target.value)}
                rows={3}
                maxLength={700}
                placeholder="项目开始时面临什么真实问题或限制？"
              />
            </label>
            <label className="editor-field" htmlFor="work-approach">
              <span className="editor-field__label">02 解法 *</span>
              <textarea
                id="work-approach"
                name="work-approach"
                value={draft.approach}
                onChange={(event) => update('approach', event.target.value)}
                rows={3}
                maxLength={700}
                placeholder="你的策略、设计或实现方式是什么？"
              />
            </label>
            <label className="editor-field" htmlFor="work-outcome">
              <span className="editor-field__label">03 成果 *</span>
              <textarea
                id="work-outcome"
                name="work-outcome"
                value={draft.outcome}
                onChange={(event) => update('outcome', event.target.value)}
                rows={3}
                maxLength={700}
                placeholder="项目最终带来了什么可被验证的结果？"
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="editor-section">
          <legend>
            <span>04</span> 项目成果（可选）
          </legend>
          <div className="editor-exp-list work-results">
            {draft.results.length ? (
              draft.results.map((result, index) => (
                <div className="editor-exp-row work-result-row" key={index}>
                  <label className="editor-field">
                    <span className="editor-field__label">数值 *</span>
                    <input
                      type="text"
                      value={result.value}
                      onChange={(event) => updateResult(index, 'value', event.target.value)}
                      maxLength={16}
                      placeholder="如 42 或 5.2"
                      aria-label={`项目成果 ${index + 1} 数值`}
                    />
                  </label>
                  <label className="editor-field">
                    <span className="editor-field__label">单位</span>
                    <input
                      type="text"
                      value={result.unit}
                      onChange={(event) => updateResult(index, 'unit', event.target.value)}
                      maxLength={12}
                      placeholder="如 % 或 K+"
                      aria-label={`项目成果 ${index + 1} 单位`}
                    />
                  </label>
                  <label className="editor-field work-result__label">
                    <span className="editor-field__label">说明 *</span>
                    <input
                      type="text"
                      value={result.label}
                      onChange={(event) => updateResult(index, 'label', event.target.value)}
                      maxLength={40}
                      placeholder="如 社交互动率提升"
                      aria-label={`项目成果 ${index + 1} 说明`}
                    />
                  </label>
                  <button
                    type="button"
                    className="editor-icon-btn editor-exp-row__remove"
                    onClick={() => removeResult(index)}
                    disabled={working}
                    aria-label={`删除第 ${index + 1} 项成果`}
                  >
                    <Trash size={16} />
                  </button>
                </div>
              ))
            ) : (
              <p className="editor-empty">可选。添加上线后的关键数据，会以数字卡片的形式展示在项目详情中。</p>
            )}
          </div>
          <button
            type="button"
            className="editor-add"
            onClick={addResult}
            disabled={working || draft.results.length >= MAX_RESULTS}
          >
            <Plus size={15} />
            {draft.results.length >= MAX_RESULTS ? '最多 4 项成果数据' : '添加成果数据'}
          </button>
        </fieldset>
      </form>
    </EditorDialog>
  );
}
