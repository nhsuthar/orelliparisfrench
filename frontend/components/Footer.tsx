'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { BrandingSettings, MenuItem, NavigationSettings } from '@/lib/types';

interface Props {
  initialBranding?: BrandingSettings | null;
  initialNavigation?: NavigationSettings | null;
}

export default function Footer({
  initialBranding = null,
  initialNavigation = null,
}: Props) {
  const pathname = usePathname();
  const [supportEmail, setSupportEmail] = useState(initialBranding?.supportEmail || '');
  const [discoverLinks, setDiscoverLinks] = useState<MenuItem[]>(
    initialNavigation?.footerDiscoverMenu || []
  );
  const [assistanceLinks, setAssistanceLinks] = useState<MenuItem[]>(
    initialNavigation?.footerAssistanceMenu || []
  );
  const [socials, setSocials] = useState({
    instagram: initialBranding?.socialInstagram || '',
    facebook: initialBranding?.socialFacebook || '',
    linkedin: initialBranding?.socialLinkedin || '',
  });

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    fetch('/api/storefront/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.branding) {
            setSupportEmail(data.branding.supportEmail || '');
            setSocials({
              instagram: data.branding.socialInstagram || '',
              facebook: data.branding.socialFacebook || '',
              linkedin: data.branding.socialLinkedin || '',
            });
          }
          if (data.navigation) {
            if (Array.isArray(data.navigation.footerDiscoverMenu)) {
              setDiscoverLinks(data.navigation.footerDiscoverMenu);
            }
            if (Array.isArray(data.navigation.footerAssistanceMenu)) {
              setAssistanceLinks(data.navigation.footerAssistanceMenu);
            }
          }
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
          <Link href="/affiliate">Affiliate Program</Link>
        </div>

        <div className="footer-col">
          <h4>Customer care</h4>
          {assistanceLinks.map((link) => (
            <Link key={link.id} href={link.url}>
              {link.label}
            </Link>
          ))}
          {supportEmail && (
            <a href={`mailto:${supportEmail}`} className="footer-email" style={{ marginTop: '14px' }}>
              {supportEmail}
            </a>
          )}
        </div>

        <div className="footer-col">
          <h4>Follow Orelli Paris</h4>
          <div className="social-links-list">
            {socials.instagram && (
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
            )}
            {socials.facebook && (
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
            )}
            {socials.linkedin && (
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
            )}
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
