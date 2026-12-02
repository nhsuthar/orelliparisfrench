'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  const [supportEmail, setSupportEmail] = useState('contact@orelliparis.com');
  const [discoverLinks, setDiscoverLinks] = useState([
    { id: '1', label: 'The collection', url: '/shop' },
    { id: '2', label: 'Shop by concern', url: '/concerns' },
    { id: '3', label: 'Ingredients', url: '/ingredients' },
    { id: '4', label: 'Rituals', url: '/rituals' },
    { id: '5', label: 'The Orelli Journal', url: '/blogs' },
  ]);
  const [assistanceLinks, setAssistanceLinks] = useState([
    { id: '7', label: 'FAQ', url: '/faqs' },
    { id: '9', label: 'Care guide', url: '/care-guide' },
    { id: '10', label: 'Shipping & returns', url: '/shipping-returns' },
    { id: '11', label: 'Track an order', url: '/account/orders' },
  ]);
  const [socials, setSocials] = useState({
    instagram: 'https://instagram.com/orelliparis',
    facebook: 'https://facebook.com/orelliparis',
    linkedin: 'https://linkedin.com/company/orelli-paris',
  });

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    fetch('/api/admin/settings?type=branding')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          if (data.settings.supportEmail) setSupportEmail(data.settings.supportEmail);
          setSocials((prev) => ({
            instagram: data.settings.socialInstagram || prev.instagram,
            facebook: data.settings.socialFacebook || prev.facebook,
            linkedin: data.settings.socialLinkedin || prev.linkedin,
          }));
        }
      })
      .catch(() => {});

    fetch('/api/admin/settings?type=navigation')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          if (data.settings.footerDiscoverMenu?.length) setDiscoverLinks(data.settings.footerDiscoverMenu);
          if (data.settings.footerAssistanceMenu?.length) setAssistanceLinks(data.settings.footerAssistanceMenu);
        }
      })
      .catch(() => {});
  }, [pathname]);

  if (pathname.startsWith('/admin')) return null;

  return (
    <footer>
      <div className="footer-main">
        <div className="footer-col">
          <h4>Discover</h4>
          {discoverLinks.map((link) => (
            <Link key={link.id} href={link.url}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="footer-col">
          <h4>The house</h4>
          <Link href="/about">The House of Orelli Paris</Link>
          <Link href="/heritage">Heritage &amp; Responsibility</Link>
        </div>

        <div className="footer-col">
          <h4>Client care</h4>
          {assistanceLinks.map((link) => (
            <Link key={link.id} href={link.url}>
              {link.label}
            </Link>
          ))}
          <a href={`mailto:${supportEmail}`} className="footer-email" style={{ marginTop: '14px' }}>
            {supportEmail}
          </a>
        </div>

        <div className="footer-col">
          <h4>Follow Orelli Paris</h4>
          <div className="social-links-list">
            <a
              href={socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link social-icon-btn"
              aria-label="Follow Orelli Paris on Instagram"
              title="Instagram"
            >
              <i className="ph ph-instagram-logo" />
            </a>
            <a
              href={socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link social-icon-btn"
              aria-label="Follow Orelli Paris on Facebook"
              title="Facebook"
            >
              <i className="ph ph-facebook-logo" />
            </a>
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link social-icon-btn"
              aria-label="Follow Orelli Paris on LinkedIn"
              title="LinkedIn"
            >
              <i className="ph ph-linkedin-logo" />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>&copy; 2026 Orelli Paris. All rights reserved.</span>
        <div className="footer-bottom-links">
          <Link href="/privacy-policy">Privacy policy</Link>
          <span aria-hidden="true">&middot;</span>
          <Link href="/terms">Terms &amp; conditions</Link>
          <span aria-hidden="true">&middot;</span>
          <span>India &middot; INR</span>
        </div>
      </div>
    </footer>
  );
}
