import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  BookOpen,
  Mail,
  Library as LibraryIcon,
  Compass,
  Scale,
  FileText,
  Shield,
} from 'lucide-react'
import { SITE_INFO, LICENSE_INFO } from '../../../data/main_data'
import { ForgebytezBadge } from '../../forgebytez/Forgebytez'
import './Footer.css'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        {/* Main 3-column footer body */}
        <div className="footer__grid">
          {/* Column 1: Brand & Identity & Studio */}
          <div className="footer__brand-col">
            <Link to="/" className="footer__brand">
              <div className="footer__brand-title-group">
                <span className="footer__brand-text">
                  {SITE_INFO.name}<span className="footer__brand-dot">.</span>
                </span>
                <span className="footer__brand-tagline">{SITE_INFO.tagline}</span>
              </div>
            </Link>

            <p className="footer__brand-desc">
              {SITE_INFO.description}
            </p>

            {/* Studio Badge */}
            <ForgebytezBadge />
          </div>

          {/* Column 2: Project Navigation */}
          <div className="footer__col">
            <h4 className="footer__col-title">Project Navigation</h4>
            <ul className="footer__col-list">
              <li>
                <Link to="/" className="footer__col-link">
                  <Compass size={14} />
                  <span>Overview</span>
                </Link>
              </li>
              <li>
                <Link to="/library" className="footer__col-link">
                  <BookOpen size={14} />
                  <span>Papers Library</span>
                </Link>
              </li>
              <li>
                <Link to="/about" className="footer__col-link">
                  <LibraryIcon size={14} />
                  <span>About The Project</span>
                </Link>
              </li>
              <li>
                <Link to="/contact" className="footer__col-link">
                  <Mail size={14} />
                  <span>Contact Us</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Governance & Policy */}
          <div className="footer__col">
            <h4 className="footer__col-title">Governance &amp; Policy</h4>
            <ul className="footer__col-list">
              <li>
                <Link to="/terms" className="footer__col-link">
                  <FileText size={14} />
                  <span>Terms policy</span>
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="footer__col-link">
                  <Shield size={14} />
                  <span>Privacy policy</span>
                </Link>
              </li>
              <li>
                <Link to="/license" className="footer__col-link">
                  <Scale size={14} />
                  <span>License policy</span>
                </Link>
              </li>
            </ul>
            <div className="footer__tech-tags">
              <span className="footer__tag-badge">Zero Paywalls</span>
              <span className="footer__tag-badge">APA &amp; BibTeX</span>
              <span className="footer__tag-badge">PDF Viewer</span>
              <span className="footer__tag-badge">Mobile Responsive</span>
            </div>
          </div>
        </div>

        {/* Bottom copyright & attribution bar */}
        <div className="footer__bottom">
          <div className="footer__bottom-left">
            <span>
              © {new Date().getFullYear()} {SITE_INFO.name} {SITE_INFO.tagline}. An open initiative under{' '}
              <ForgebytezBadge showLabel={false} showCity={false} variant="light" withBackground={false} />
            </span>
          </div>

          <div className="footer__bottom-right">
            <div className="footer__license-group">
              <a
                href={LICENSE_INFO.mitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__license-pill"
              >
                <ShieldCheck size={13} />
                <span>MIT</span>
              </a>
              <a
                href={LICENSE_INFO.ccBy4Url}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__license-pill"
              >
                <ShieldCheck size={13} />
                <span>CC BY 4.0</span>
              </a>
              <Link to={LICENSE_INFO.paperSourcePath} className="footer__license-pill">
                <Scale size={13} />
                <span>Paper Source</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
