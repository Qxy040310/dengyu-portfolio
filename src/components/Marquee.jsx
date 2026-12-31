import { marqueeItems } from '../data/content';

export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((group) => (
          <div className="marquee__group" key={group}>
            {marqueeItems.map((item) => (
              <span className="marquee__item" key={`${group}-${item.en}`}>
                <span className="marquee__star">✦</span>
                {item.cn}
                <em>{item.en}</em>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
