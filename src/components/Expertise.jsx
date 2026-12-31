import { useState } from 'react';
import { strengths } from '../data/content';
import { ArrowUpRight } from './Icons';
import Reveal from './Reveal';
import SectionMarker from './SectionMarker';

const principles = [
  {
    no: 'A',
    title: '先问对的问题',
    text: '在动笔之前，先弄清楚真正需要被解决的命题。',
  },
  {
    no: 'B',
    title: '让形式跟随意图',
    text: '不为了风格而风格，每个视觉决定都服务于目标。',
  },
  {
    no: 'C',
    title: '把细节做到最后',
    text: '从像素到代码，交付一个完整、可靠、可落地的结果。',
  },
];

export default function Expertise() {
  const [hovered, setHovered] = useState(null);
  const [rotated, setRotated] = useState(null);

  const handleCardClick = (id) => {
    // 桌面端为悬停展开；手机端、触屏与键盘操作通过点击 / 回车切换。
    const isCompact = window.matchMedia('(max-width: 760px)').matches;
    const isTouch = window.matchMedia('(hover: none)').matches;
    if (isCompact || isTouch || !hovered) {
      setRotated((current) => (current === id ? null : id));
    }
  };

  return (
    <section className="section expertise" id="expertise" data-theme="dark" aria-labelledby="expertise-title">
      <div className="container">
        <SectionMarker no="04" label="个人优势" note="WHAT I BRING TO THE TABLE" light />

        <div className="expertise__head">
          <Reveal as="h2" id="expertise-title" className="section-title section-title--light expertise__title">
            不止一种<span className="serif-em">能力</span>，
            <br />
            而是一套<span className="serif-em">完整</span>的解法。
          </Reveal>
          <Reveal as="p" className="expertise__intro" delay={120}>
            设计师的审美、策略师的思考、开发者的执行力。我习惯站在三个视角之间，让想法不在交接中损耗，而是完整地走到用户面前。
          </Reveal>
        </div>

        <ul className="strengths" aria-label="核心能力">
          {strengths.map((item, index) => {
            const isRotated = rotated === item.id;
            return (
              <Reveal as="li" key={item.id} delay={index * 70} className={`strength${isRotated ? ' is-open' : ''}${rotated ? ' is-dimmed' : ''}`}>
                <button
                  type="button"
                  className={`strength__card strength__card--${item.tone}`}
                  onClick={() => handleCardClick(item.id)}
                  onMouseEnter={() => setHovered(item.id)}
                  onMouseLeave={() => setHovered(null)}
                  aria-expanded={isRotated}
                  aria-controls={`strength-body-${item.id}`}
                >
                  <span className="strength__top">
                    <span className="strength__no">({item.no})</span>
                    <span className="strength__en">{item.en}</span>
                    <span className="strength__icon" aria-hidden="true">
                      <ArrowUpRight size={20} />
                    </span>
                  </span>

                  <span className="strength__title">
                    {item.title.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </span>

                  <span className="strength__body" id={`strength-body-${item.id}`}>
                    <span className="strength__desc">{item.description}</span>
                    <span className="strength__tags">
                      {item.deliverables.map((deliverable) => (
                        <span key={deliverable}>{deliverable}</span>
                      ))}
                    </span>
                  </span>
                </button>
              </Reveal>
            );
          })}
        </ul>

        <Reveal className="principles" delay={80}>
          <div className="principles__head">
            <h3>我的工作方式</h3>
            <span>HOW I WORK</span>
          </div>
          <ol className="principles__list">
            {principles.map((principle) => (
              <li key={principle.no}>
                <span className="principles__no">{principle.no}</span>
                <div>
                  <h4>{principle.title}</h4>
                  <p>{principle.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
