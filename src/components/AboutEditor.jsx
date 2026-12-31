import { useRef, useState } from 'react';
import { useContent } from '../context/ContentContext';
import EditorDialog from './EditorDialog';
import { Plus, Trash } from './Icons';

function makeDraft(content) {
  return {
    brand: content.site.brand,
    name: content.site.name,
    latin: content.site.latin,
    role: content.site.role,
    availability: content.site.availability,
    email: content.site.email,
    phone: content.site.phone,
    wechat: content.site.wechat,
    location: content.site.location,
    coords: content.site.coords,
    bio: [content.about.bio[0] || '', content.about.bio[1] || ''],
    stats: content.stats.map((item) => ({ ...item, value: String(item.value) })),
    experience: content.experience.map((item) => ({
      period: item.period || '',
      org: item.org ?? item.company ?? '',
      role: item.role || '',
      location: item.location ?? item.place ?? '',
    })),
    toolkit: content.toolkit.join('、'),
  };
}

const MAX_EXPERIENCE = 8;

export default function AboutEditor({ onClose, onSaved }) {
  const { content, commit, ready } = useContent();
  const [draft, setDraft] = useState(() => makeDraft(content));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const formRef = useRef(null);

  const patch = (field, value) => {
    setError('');
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const patchBio = (index, value) => {
    setError('');
    setDraft((prev) => ({ ...prev, bio: prev.bio.map((item, i) => (i === index ? value : item)) }));
  };

  const patchStat = (index, field, value) => {
    setError('');
    setDraft((prev) => ({
      ...prev,
      stats: prev.stats.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
  };

  const patchExperience = (index, field, value) => {
    setError('');
    setDraft((prev) => ({
      ...prev,
      experience: prev.experience.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
  };

  const addExperience = () => {
    if (draft.experience.length >= MAX_EXPERIENCE) return;
    setError('');
    setDraft((prev) => ({
      ...prev,
      experience: [...prev.experience, { period: '', org: '', role: '', location: '' }],
    }));
  };

  const removeExperience = (index) => {
    setError('');
    setDraft((prev) => ({ ...prev, experience: prev.experience.filter((_, i) => i !== index) }));
  };

  const validate = () => {
    const requiredSite = [
      ['brand', '左上角标识'],
      ['name', '姓名 / 标识'],
      ['latin', '英文名 / 标识'],
      ['role', '身份标题'],
      ['email', '联系邮箱'],
    ];
    for (const [field, label] of requiredSite) {
      if (!String(draft[field] || '').trim()) throw new Error(`请填写「${label}」。`);
    }
    const email = draft.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('请填写有效的联系邮箱，例如 name@domain.com。');

    if (draft.bio.some((paragraph) => !paragraph.trim())) throw new Error('两段个人介绍都请填写，内容可以随时再修改。');

    const stats = draft.stats.map((item, index) => {
      const value = Number(String(item.value).trim());
      if (String(item.value).trim() === '' || !Number.isFinite(value) || value < 0 || value > 9999 || !Number.isInteger(value)) {
        throw new Error(`项目数据第 ${index + 1} 项的数值请填写 0–9999 的整数。`);
      }
      if (!item.label.trim()) throw new Error(`项目数据第 ${index + 1} 项请填写中文说明。`);
      return {
        value,
        pad: item.pad || 2,
        suffix: item.suffix.trim(),
        unit: item.unit.trim(),
        label: item.label.trim(),
        en: item.en.trim(),
      };
    });

    const experience = [];
    for (let index = 0; index < draft.experience.length; index += 1) {
      const row = draft.experience[index];
      const filled = ['period', 'org', 'role', 'location'].some((field) => String(row[field] || '').trim());
      if (!filled) continue;
      const missing = [
        ['period', '时间'],
        ['org', '机构 / 公司'],
        ['role', '角色'],
      ].filter(([field]) => !String(row[field] || '').trim());
      if (missing.length > 0) {
        throw new Error(`第 ${index + 1} 段经历缺少「${missing[0][1]}」，请补充或删除这段经历。`);
      }
      experience.push({
        period: row.period.trim(),
        org: row.org.trim(),
        role: row.role.trim(),
        location: row.location.trim(),
      });
    }

    const toolkit = Array.from(
      new Set(
        draft.toolkit
          .split(/[、,，;；\n]+/)
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    );
    if (toolkit.length === 0) throw new Error('请至少填写一个常用工具。');
    if (toolkit.length > 24) throw new Error('常用工具最多填写 24 项。');

    return {
      site: {
        ...content.site,
        brand: draft.brand.trim(),
        name: draft.name.trim(),
        latin: draft.latin.trim(),
        role: draft.role.trim(),
        availability: draft.availability.trim(),
        email,
        phone: draft.phone.trim(),
        wechat: draft.wechat.trim(),
        location: draft.location.trim(),
        coords: draft.coords.trim(),
      },
      aboutPatch: { bio: draft.bio.map((paragraph) => paragraph.trim()) },
      stats,
      experience,
      toolkit,
    };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving || !ready) return;
    let payload;
    try {
      payload = validate();
    } catch (validationError) {
      setError(validationError.message);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await commit((prev) => ({
        ...prev,
        site: payload.site,
        about: { ...prev.about, ...payload.aboutPatch },
        stats: payload.stats,
        experience: payload.experience,
        toolkit: payload.toolkit,
      }));
      onSaved?.('个人信息已保存');
    } catch (saveError) {
      setError(saveError?.message || '保存失败，请稍后重试。');
      setSaving(false);
    }
  };

  const footer = (
    <>
      <div className="editor-footer__status" role="status">
        {error ? <span className="editor-error">{error}</span> : <span>修改只保存在当前浏览器，不会上传服务器。</span>}
      </div>
      <div className="editor-footer__actions">
        <button type="button" className="editor-btn editor-btn--ghost" onClick={onClose} disabled={saving}>
          取消
        </button>
        <button
          type="submit"
          form="about-editor-form"
          className="editor-btn editor-btn--solid"
          disabled={saving || !ready}
        >
          {saving ? '保存中…' : '保存修改'}
        </button>
      </div>
    </>
  );

  return (
    <EditorDialog
      kicker="编辑内容 / ABOUT"
      title="编辑个人信息"
      size="about"
      onClose={onClose}
      footer={footer}
      busy={saving}
    >
      <form id="about-editor-form" className="editor-form" onSubmit={handleSubmit} noValidate ref={formRef}>
        <p className="editor-note">
          <span className="editor-note__dot" aria-hidden="true" />
          在这里更新个人经历、联系方式与项目数据。照片请在页面上通过「替换照片」上传。
        </p>

        <fieldset className="editor-section">
          <legend>
            <span>01</span> 个人名片区
          </legend>
          <div className="editor-grid">
            <label className="editor-field" htmlFor="about-brand">
              <span className="editor-field__label">左上角标识 *</span>
              <input
                id="about-brand"
                data-autofocus
                type="text"
                value={draft.brand}
                onChange={(event) => patch('brand', event.target.value)}
                maxLength={8}
                autoComplete="off"
              />
              <span className="editor-field__hint">显示在导航栏左上角，例如一个「禹」字。</span>
            </label>
            <label className="editor-field" htmlFor="about-name">
              <span className="editor-field__label">姓名 *</span>
              <input
                id="about-name"
                type="text"
                value={draft.name}
                onChange={(event) => patch('name', event.target.value)}
                maxLength={20}
                autoComplete="off"
              />
              <span className="editor-field__hint">显示在关于页问候与底部版权中。</span>
            </label>
            <label className="editor-field" htmlFor="about-latin">
              <span className="editor-field__label">英文名 / 标识 *</span>
              <input
                id="about-latin"
                type="text"
                value={draft.latin}
                onChange={(event) => patch('latin', event.target.value)}
                maxLength={40}
                autoComplete="off"
              />
              <span className="editor-field__hint">显示在标识副标题、首页与底部大字中。</span>
            </label>
            <label className="editor-field editor-field--wide" htmlFor="about-role">
              <span className="editor-field__label">身份标题 *</span>
              <input
                id="about-role"
                type="text"
                value={draft.role}
                onChange={(event) => patch('role', event.target.value)}
                maxLength={80}
                autoComplete="off"
              />
              <span className="editor-field__hint">例如：独立设计师 &amp; 创意开发者。</span>
            </label>
            <label className="editor-field editor-field--wide" htmlFor="about-availability">
              <span className="editor-field__label">当前状态</span>
              <input
                id="about-availability"
                type="text"
                value={draft.availability}
                onChange={(event) => patch('availability', event.target.value)}
                maxLength={60}
                autoComplete="off"
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="editor-section">
          <legend>
            <span>02</span> 联系方式
          </legend>
          <div className="editor-grid">
            <label className="editor-field" htmlFor="about-email">
              <span className="editor-field__label">联系邮箱 *</span>
              <input
                id="about-email"
                type="email"
                value={draft.email}
                onChange={(event) => patch('email', event.target.value)}
                maxLength={120}
                autoComplete="off"
              />
            </label>
            <label className="editor-field" htmlFor="about-phone">
              <span className="editor-field__label">电话 / 手机</span>
              <input
                id="about-phone"
                type="text"
                value={draft.phone}
                onChange={(event) => patch('phone', event.target.value)}
                maxLength={40}
                autoComplete="off"
              />
            </label>
            <label className="editor-field" htmlFor="about-wechat">
              <span className="editor-field__label">微信</span>
              <input
                id="about-wechat"
                type="text"
                value={draft.wechat}
                onChange={(event) => patch('wechat', event.target.value)}
                maxLength={60}
                autoComplete="off"
              />
            </label>
            <label className="editor-field" htmlFor="about-location">
              <span className="editor-field__label">所在城市</span>
              <input
                id="about-location"
                type="text"
                value={draft.location}
                onChange={(event) => patch('location', event.target.value)}
                maxLength={80}
                autoComplete="off"
              />
            </label>
            <label className="editor-field editor-field--wide" htmlFor="about-coords">
              <span className="editor-field__label">经纬度</span>
              <input
                id="about-coords"
                type="text"
                value={draft.coords}
                onChange={(event) => patch('coords', event.target.value)}
                maxLength={80}
                placeholder="例如：31.2304° N / 121.4737° E"
                autoComplete="off"
              />
              <span className="editor-field__hint">用斜杠分隔会拆成两列显示；留空则不显示。</span>
            </label>
          </div>
        </fieldset>

        <fieldset className="editor-section">
          <legend>
            <span>03</span> 关于我
          </legend>
          <div className="editor-stack">
            <label className="editor-field" htmlFor="about-bio-1">
              <span className="editor-field__label">个人介绍 · 第一段 *</span>
              <textarea
                id="about-bio-1"
                rows={4}
                value={draft.bio[0]}
                onChange={(event) => patchBio(0, event.target.value)}
                maxLength={800}
              />
            </label>
            <label className="editor-field" htmlFor="about-bio-2">
              <span className="editor-field__label">个人介绍 · 第二段 *</span>
              <textarea
                id="about-bio-2"
                rows={4}
                value={draft.bio[1]}
                onChange={(event) => patchBio(1, event.target.value)}
                maxLength={800}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="editor-section">
          <legend>
            <span>04</span> 项目数据
          </legend>
          <div className="editor-stats">
            {draft.stats.map((item, index) => (
              <div className="editor-stat" key={index}>
                <div className="editor-stat__row">
                  <label className="editor-field editor-stat__value">
                    <span className="editor-field__label">数值 *</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max="9999"
                      step="1"
                      value={item.value}
                      onChange={(event) => patchStat(index, 'value', event.target.value)}
                      aria-label={`第 ${index + 1} 项数据的数值`}
                    />
                  </label>
                  <label className="editor-field editor-stat__suffix">
                    <span className="editor-field__label">后缀</span>
                    <input
                      type="text"
                      value={item.suffix}
                      onChange={(event) => patchStat(index, 'suffix', event.target.value)}
                      maxLength={4}
                      aria-label={`第 ${index + 1} 项数据的后缀`}
                      placeholder="如 +"
                    />
                  </label>
                  <label className="editor-field editor-stat__unit">
                    <span className="editor-field__label">单位</span>
                    <input
                      type="text"
                      value={item.unit}
                      onChange={(event) => patchStat(index, 'unit', event.target.value)}
                      maxLength={4}
                      aria-label={`第 ${index + 1} 项数据的单位`}
                      placeholder="如 个"
                    />
                  </label>
                </div>
                <label className="editor-field">
                  <span className="editor-field__label">说明 *</span>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(event) => patchStat(index, 'label', event.target.value)}
                    maxLength={30}
                    aria-label={`第 ${index + 1} 项数据的中文说明`}
                  />
                </label>
                <label className="editor-field">
                  <span className="editor-field__label">英文说明</span>
                  <input
                    type="text"
                    value={item.en}
                    onChange={(event) => patchStat(index, 'en', event.target.value)}
                    maxLength={48}
                    aria-label={`第 ${index + 1} 项数据的英文说明`}
                  />
                </label>
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="editor-section">
          <legend>
            <span>05</span> 工作与经历
          </legend>
          {draft.experience.length === 0 ? (
            <p className="editor-empty">还没有经历条目，点击下方按钮添加第一段。</p>
          ) : (
            <div className="editor-exp-list">
              {draft.experience.map((item, index) => (
                <div className="editor-exp-row" key={index}>
                  <label className="editor-field">
                    <span className="editor-field__label">时间 *</span>
                    <input
                      type="text"
                      value={item.period}
                      onChange={(event) => patchExperience(index, 'period', event.target.value)}
                      maxLength={40}
                      placeholder="2023 — 至今"
                      aria-label={`第 ${index + 1} 段经历的时间`}
                    />
                  </label>
                  <label className="editor-field">
                    <span className="editor-field__label">机构 / 公司 *</span>
                    <input
                      type="text"
                      value={item.org}
                      onChange={(event) => patchExperience(index, 'org', event.target.value)}
                      maxLength={80}
                      aria-label={`第 ${index + 1} 段经历的机构`}
                    />
                  </label>
                  <label className="editor-field">
                    <span className="editor-field__label">角色 *</span>
                    <input
                      type="text"
                      value={item.role}
                      onChange={(event) => patchExperience(index, 'role', event.target.value)}
                      maxLength={80}
                      aria-label={`第 ${index + 1} 段经历的角色`}
                    />
                  </label>
                  <label className="editor-field">
                    <span className="editor-field__label">城市</span>
                    <input
                      type="text"
                      value={item.location}
                      onChange={(event) => patchExperience(index, 'location', event.target.value)}
                      maxLength={30}
                      aria-label={`第 ${index + 1} 段经历的城市`}
                    />
                  </label>
                  <button
                    type="button"
                    className="editor-icon-btn editor-exp-row__remove"
                    onClick={() => removeExperience(index)}
                    aria-label={`删除第 ${index + 1} 段经历`}
                    title="删除这段经历"
                  >
                    <Trash size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            className="editor-add"
            onClick={addExperience}
            disabled={draft.experience.length >= MAX_EXPERIENCE}
          >
            <Plus size={15} />
            添加一段经历
          </button>
        </fieldset>

        <fieldset className="editor-section">
          <legend>
            <span>06</span> 常用工具
          </legend>
          <label className="editor-field editor-field--wide" htmlFor="about-toolkit">
            <span className="editor-field__label">工具列表 *</span>
            <input
              id="about-toolkit"
              type="text"
              value={draft.toolkit}
              onChange={(event) => patch('toolkit', event.target.value)}
              maxLength={240}
              autoComplete="off"
            />
            <span className="editor-field__hint">用顿号、逗号或分号分隔，例如：Figma、After Effects、React。</span>
          </label>
        </fieldset>
      </form>
    </EditorDialog>
  );
}
