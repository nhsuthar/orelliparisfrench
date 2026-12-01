'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  const [logoUrl, setLogoUrl] = useState('/assets/orelli-paris-logo.png');
  const [supportEmail, setSupportEmail] = useState('contact@orelliparis.com');
  const [discoverLinks, setDiscoverLinks] = useState([
    { id: '1', label: 'The collection', url: '/shop' },
    { id: '2', label: 'Shop by concern', url: '/concerns' },
    { id: '3', label: 'Ingredients', url: '/ingredients' },
    { id: '4', label: 'Rituals', url: '/rituals' },
    { id: '5', label: 'The Orelli Journal', url: '/blogs' },
  ]);
  const [assistanceLinks, setAssistanceLinks] = useState([
    { id: '7', label: 'Contact us', url: '/contact' },
    { id: '8', label: 'Questions & care guide', url: '/faqs' },
    { id: '9', label: 'Care guide', url: '/care-guide' },
    { id: '10', label: 'Shipping & returns', url: '/shipping-returns' },
    { id: '11', label: 'Track an order', url: '/account/orders' },
  ]);
  const [instagramUrl, setInstagramUrl] = useState('https://instagram.com/orelliparis');

  useEffect(() => {
    fetch('/api/admin/settings?type=branding')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          if (data.settings.logoUrl) setLogoUrl(data.settings.logoUrl);
          if (data.settings.supportEmail) setSupportEmail(data.settings.supportEmail);
          if (data.settings.socialInstagram) setInstagramUrl(data.settings.socialInstagram);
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
  }, []);

  if (pathname.startsWith('/admin')) return null;

  return (
    <footer>
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="footer-brand-logo" href="/" aria-label="Orelli Paris home">
            <img className="footer-logo" src={logoUrl} alt="Orelli Paris" />
          </Link>
          <p style={{ color: '#F8FAFC', fontWeight: 500, marginBottom: '0.35rem' }}>Orelli Paris</p>
          <p>Skincare formulated in France, shaped by Korean skin science.</p>
          <p style={{ fontStyle: 'italic', color: '#CBD5E1', marginTop: '0.2rem' }}>Glow, the French Way.</p>
          <div className="footer-address">
            <a href={`mailto:${supportEmail}`} className="footer-email">
              {supportEmail}
            </a>
          </div>
        </div>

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
        </div>

        <div className="footer-col">
          <h4>Follow Orelli Paris</h4>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="social-instagram-link"
            aria-label="Follow Orelli Paris on Instagram"
          >
            <i className="ph ph-instagram-logo" />
            <span>Instagram</span>
          </a>

          <h4 style={{ marginTop: '2rem' }}>Legal</h4>
          <Link href="/privacy-policy">Privacy policy</Link>
          <Link href="/terms">Terms &amp; conditions</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>&copy; 2026 Orelli Paris. All rights reserved.</span>
        <span>India &middot; INR</span>
      </div>
    </footer>
  );
}
