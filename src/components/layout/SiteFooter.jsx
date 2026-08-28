import { SITE } from '../../config/site.js';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="col">
        {/* Carried over from the original build and kept deliberately: this
            note is part of offering guidance rather than therapy, and it
            should not be removed. */}
        <div className="carenote">
          <b>If things feel heavier than this</b>
          This session is guidance, not therapy. If you are thinking of harming
          yourself, please call Tele-MANAS <a href="tel:14416">14416</a> — free,
          24×7.
        </div>

        <p className="footer-legal">
          <span>© {new Date().getFullYear()} {SITE.brandName}</span>
          <span aria-hidden="true">·</span>
          <span>{SITE.tagline}</span>
          <span aria-hidden="true">·</span>
          <a href={SITE.contact.instagram} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </p>
      </div>
    </footer>
  );
}
