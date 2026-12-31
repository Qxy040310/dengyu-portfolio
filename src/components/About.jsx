import { useRef, useState } from 'react';
import { useContent } from '../context/ContentContext';
import useCountUp from '../hooks/useCountUp';
import { processImage } from '../utils/image';
import AboutEditor from './AboutEditor';
import EditToast from './EditToast';
import { ArrowUpRight, Asterisk, ChatIcon, Edit, MailIcon, PhoneIcon, PinIcon, Upload } from './Icons';
import Reveal from './Reveal';
import SectionMarker from './SectionMarker';

const DEFAULT_AVATAR = {
  portrait: './images/portrait-lin.webp',
  portraitWidth: 1200,
  portraitHeight: 1500,
  customAvatar: false,
};

function Stat({ item }) {
  const [ref, value] = useCountUp(item.value);
  const padded = String(value).padStart(item.pad || 2, '0');

  return (
    <div className="stat" ref={ref}>
      <div className="stat__number-row">
        <span className="stat__value">
          {padded}
          {item.suffix ? <span className="stat__suffix">{item.suffix}</span> : null}
        </span>
        <span className="stat__unit">{item.unit}</span>
      </div>
      <p className="stat__label">{item.label}</p>
      <p className="stat__en">{item.en}</p>
    </div>
  );
}

export default function About() {
  const { content, ready, commit } = useContent();
  const { site, about, stats, experience, toolkit } = content;
  const [editorOpen, setEditorOpen] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const avatarInputRef = useRef(null);

  const contactMethods = [
    { label: '电话 — PHONE', value: site.phone, Icon: PhoneIcon },
    { label: '微信 — WECHAT', value: site.wechat, Icon: ChatIcon },
    { label: '所在城市 — BASED IN', value: site.location, Icon: PinIcon },
  ].filter((method) => method.value && method.value.trim());

  const handleAvatarFile = async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file || avatarBusy) return;
    setAvatarBusy(true);
    try {
      const image = await processImage(file, { maxWidth: 1600, maxHeight: 2000, quality: 0.86 });
      await commit((prev) => ({
        ...prev,
        about: {
          ...prev.about,
          portrait: image.dataUrl,
          portraitWidth: image.width,
          portraitHeight: image.height,
          customAvatar: true,
        },
      }));
      setNotice({ type: 'success', message: '照片已更新并保存到本机' });
    } catch (error) {
      setNotice({ type: 'error', message: error?.message || '照片处理失败，请换一张图片重试。' });
    } finally {
      setAvatarBusy(false);
    }
  };

  const restoreAvatar = async () => {
    if (avatarBusy) return;
    setAvatarBusy(true);
    try {
      await commit((prev) => ({ ...prev, about: { ...prev.about, ...DEFAULT_AVATAR } }));
      setNotice({ type: 'success', message: '已恢复默认照片' });
    } catch (error) {
      setNotice({ type: 'error', message: error?.message || '恢复默认照片失败，请稍后重试。' });
    } finally {
      setAvatarBusy(false);
    }
  };

  const markerActions = (
    <div className="marker-actions">
      <button
        type="button"
        className="marker-action marker-action--primary"
        onClick={() => setEditorOpen(true)}
        disabled={!ready || avatarBusy}
        title={!ready ? '正在读取本地内容…' : undefined}
      >
        <Edit size={15} />
        编辑信息
      </button>
      <button
        type="button"
        className="marker-action"
        onClick={() => avatarInputRef.current?.click()}
        disabled={!ready || avatarBusy}
        title={!ready ? '正在读取本地内容…' : undefined}
      >
        <Upload size={15} />
        {avatarBusy ? '处理中…' : '替换照片'}
      </button>
    </div>
  );

  return (
    <section className="section about" id="about" data-theme="paper" aria-labelledby="about-title">
      <div className="container">
        <SectionMarker no="02" label="关于我" note="ABOUT — A LITTLE CONTEXT" actions={markerActions} />
        <input
          ref={avatarInputRef}
          className="editor-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          onChange={handleAvatarFile}
          tabIndex={-1}
          aria-hidden="true"
        />

        <div className="about__grid">
          <Reveal className="about__visual" variant="mask">
            <figure className="portrait-frame">
              <img
                className="portrait-frame__main"
                src={about.portrait}
                alt={`${site.name}的人物肖像`}
                width={about.portraitWidth}
                height={about.portraitHeight}
                loading={about.customAvatar ? 'eager' : 'lazy'}
                decoding="async"
              />
              {about.customAvatar ? (
                <button
                  type="button"
                  className="portrait-frame__reset"
                  onClick={restoreAvatar}
                  disabled={avatarBusy}
                  title="恢复最初的默认照片"
                >
                  恢复默认照片
                </button>
              ) : null}
              <figcaption className="portrait-frame__caption">
                <span>{site.latin} — PORTRAIT, 2026</span>
                <span>SHANGHAI</span>
              </figcaption>
            </figure>

            <svg className="about__seal" viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <path
                  id="seal-circle"
                  d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"
                />
              </defs>
              <circle cx="60" cy="60" r="56" />
              <text>
                <textPath href="#seal-circle" startOffset="0">
                  DESIGN WITH INTENT · DEVELOP WITH CARE ·
                </textPath>
              </text>
            </svg>
            <span className="about__seal-star" aria-hidden="true">
              <Asterisk size={22} />
            </span>
          </Reveal>

          <div className="about__content">
            <Reveal as="p" className="about__eyebrow" delay={40}>
              <span>你好，我是{site.name}</span>
              <span className="about__eyebrow-en">HELLO, I&apos;M {site.latin}</span>
            </Reveal>

            <Reveal as="h2" id="about-title" className="section-title about__title" delay={80}>
              设计不止于<span className="serif-em">好看</span>，
              <br />
              更在于<span className="serif-em">解决问题</span>。
            </Reveal>

            <Reveal className="about__copy" delay={140}>
              {about.bio.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </Reveal>

            <Reveal className="contact-list" delay={180} aria-label="联系方式">
              <a className="contact-row contact-row--primary" href={`mailto:${site.email}`}>
                <span className="contact-row__icon" aria-hidden="true">
                  <MailIcon size={20} />
                </span>
                <span className="contact-row__body">
                  <span className="contact-row__label">邮箱 — EMAIL</span>
                  <span className="contact-row__value">
                    {site.email}
                    <ArrowUpRight size={18} />
                  </span>
                </span>
              </a>
              {contactMethods.map(({ label, value, Icon }) => (
                <div className="contact-row" key={label}>
                  <span className="contact-row__icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="contact-row__body">
                    <span className="contact-row__label">{label}</span>
                    <span className="contact-row__value">{value}</span>
                  </span>
                </div>
              ))}
            </Reveal>
          </div>
        </div>

        <Reveal className="stats" delay={60}>
          {stats.map((item, index) => (
            <Stat item={item} key={`${index}-${item.en}`} />
          ))}
        </Reveal>

        <div className="about__bottom">
          <Reveal className="experience" delay={40}>
            <div className="experience__head">
              <h3>经历</h3>
              <span>EXPERIENCE</span>
            </div>
            {experience.length > 0 ? (
              <ol className="experience__list">
                {experience.map((item, index) => (
                  <li className="experience__item" key={`${index}-${item.org}`}>
                    <span className="experience__period">{item.period}</span>
                    <div className="experience__main">
                      <p className="experience__company">{item.org}</p>
                      <p className="experience__role">{item.role}</p>
                    </div>
                    <span className="experience__place">{item.location}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="experience__empty">还没有经历条目，点击上方「编辑信息」添加。</p>
            )}
          </Reveal>

          <Reveal className="toolkit" delay={120}>
            <div className="toolkit__head">
              <h3>日常工具</h3>
              <span>TOOLKIT</span>
            </div>
            <ul className="toolkit__list" aria-label="日常使用的工具">
              {toolkit.map((tool, index) => (
                <li key={`${index}-${tool}`}>{tool}</li>
              ))}
            </ul>
            <p className="toolkit__note">
              工具会更新，判断力不会。
              <br />
              我始终选择最适合问题的工具，而不是最流行的。
            </p>
            <a className="text-link" href="#contact">
              有一个想法？聊聊看
              <ArrowUpRight size={16} />
            </a>
          </Reveal>
        </div>
      </div>

      {editorOpen ? (
        <AboutEditor
          onClose={() => setEditorOpen(false)}
          onSaved={(message) => {
            setEditorOpen(false);
            setNotice({ type: 'success', message });
          }}
        />
      ) : null}
      <EditToast message={notice?.message} type={notice?.type} onDismiss={() => setNotice(null)} />
    </section>
  );
}
