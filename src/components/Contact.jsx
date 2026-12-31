import { useEffect, useRef, useState } from 'react';
import { useContent } from '../context/ContentContext';
import { copyText } from '../utils/clipboard';
import { ArrowUp, ArrowUpRight, Check, Copy } from './Icons';
import Reveal from './Reveal';
import SectionMarker from './SectionMarker';

export default function Contact() {
  const { content } = useContent();
  const { site } = content;
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(0);
  const wordmarkWords = (site.latin || site.name || 'LIN XU').trim().split(/\s+/).filter(Boolean);
  const wordmarkItems = [];
  wordmarkWords.forEach((word, wordIndex) => {
    if (wordIndex > 0) wordmarkItems.push({ key: `space-${wordIndex}`, space: true });
    Array.from(word).forEach((character, characterIndex) => {
      wordmarkItems.push({ key: `${wordIndex}-${characterIndex}`, character });
    });
  });
  const wordmarkStyle = { '--wm-letters': Math.max(5, wordmarkWords.join('').length || 5) };

  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    const succeeded = await copyText(site.email);
    if (!succeeded) return;
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <footer className="contact" id="contact" data-theme="ember" aria-labelledby="contact-title">
      <div className="contact__glow" aria-hidden="true" />

      <div className="container contact__inner">
        <SectionMarker no="05" label="联系方式" note="LET'S MAKE SOMETHING THAT MATTERS" light />

        <div className="contact__main">
          <Reveal as="p" className="contact__eyebrow">
            <span className="pulse-dot" aria-hidden="true" />
            {site.availability} · {site.location}
          </Reveal>
          <Reveal as="p" className="contact__lead">
            有一个想法，或一个还没想清楚的问题？
          </Reveal>
          <Reveal as="h2" id="contact-title" className="contact__title" delay={80}>
            一起，把它带到
            <br />
            <span className="serif-em">更远的地方。</span>
          </Reveal>
        </div>

        <div className="contact__cta-row">
          <Reveal className="contact__mail-wrap" delay={100}>
            <a className="contact__mail" href={`mailto:${site.email}`}>
              <span className="contact__mail-label">写下你的想法 — START A CONVERSATION</span>
              <span className="contact__mail-address">
                {site.email}
                <ArrowUpRight size={40} />
              </span>
            </a>
          </Reveal>

          <Reveal className="contact__aside" delay={180}>
            <p>
              通常会在 24 小时内回复。
              <br />
              也可以直接联系：
            </p>
            <div className="contact__chips">
              <button
                type="button"
                className={`contact__chip${copied ? ' is-copied' : ''}`}
                onClick={handleCopy}
                aria-label="复制邮箱地址"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? '已复制到剪贴板' : '复制邮箱'}</span>
              </button>
              {site.phone ? (
                <a className="contact__chip" href={`tel:${site.phone.replace(/\s+/g, '')}`}>
                  {site.phone}
                </a>
              ) : null}
              {site.wechat ? (
                <span className="contact__chip contact__chip--static">微信 {site.wechat}</span>
              ) : null}
            </div>
          </Reveal>
        </div>

        <div className="contact__bottom">
          <div className="contact__socials">
            <span className="contact__bottom-label">在别处找到我</span>
            <ul>
              {site.socials.map((item) => (
                <li key={item.label}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    {item.label}
                    <ArrowUpRight size={15} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="contact__meta">
            <span>
              © {new Date().getFullYear()} {site.name} {site.latin}. 保留所有权利。
            </span>
            <span>
              {site.location} · {site.coords}
            </span>
          </div>
        </div>

        <a className="back-to-top" href="#home">
          回到顶部
          <span aria-hidden="true">
            <ArrowUp size={16} />
          </span>
        </a>

        <div className="contact__wordmark" style={wordmarkStyle} aria-hidden="true">
          {wordmarkItems.map((item) =>
            item.space ? (
              <span className="wm-space" key={item.key} />
            ) : (
              <span key={item.key}>{item.character}</span>
            ),
          )}
        </div>
      </div>
    </footer>
  );
}
