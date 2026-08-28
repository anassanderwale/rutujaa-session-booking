import { SITE, PRICE_LABEL } from '../../config/site.js';
import { Chat, HeartMark, Lock, Shield } from '../ui/Icons.jsx';

const BADGES = [
  { icon: Lock, text: '100% Confidential' },
  { icon: Shield, text: 'Private & Safe Space' },
  { icon: Chat, text: 'Non-Judgemental' },
];

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-row">
        <div className="brand">
          <HeartMark className="brand__mark" size={38} />
          <span>
            <span className="brand__sub">Book a session</span>
            <span className="brand__name">{SITE.brandName}</span>
          </span>
        </div>

        <div className="pricepill">
          <span className="pricepill__amount">{PRICE_LABEL}</span>
          <span className="pricepill__unit">
            {SITE.session.durationMin} min · 1-on-1
          </span>
        </div>
      </div>

      <div className="trust">
        {BADGES.map(({ icon: Icon, text }) => (
          <div className="trust__item" key={text}>
            <span className="trust__icon">
              <Icon size={17} />
            </span>
            <span className="trust__text">{text}</span>
          </div>
        ))}
      </div>
    </header>
  );
}
