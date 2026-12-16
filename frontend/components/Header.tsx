'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCartStore } from '@/lib/cart-store';
import { isCommerceEnabled } from '@/lib/commerce';
import { formatEur } from '@/lib/currency';
import type {
  BrandingSettings,
  MenuItem,
  NavigationSettings,
  StoreProduct,
} from '@/lib/types';

interface Props {
  initialBranding?: BrandingSettings | null;
  initialNavigation?: NavigationSettings | null;
  initialProducts?: StoreProduct[];
}

export default function Header({
  initialBranding = null,
  initialNavigation = null,
  initialProducts = [],
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [logoUrl, setLogoUrl] = useState(
    initialBranding?.logoUrl || '/assets/orelli-paris-logo.png'
  );
  const [storeName, setStoreName] = useState(initialBranding?.storeName || 'ORELLI PARIS');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(
    initialNavigation?.headerMenu || []
  );
  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const pathname = usePathname();

  const openCart = useCartStore((state) => state.openCart);
  const cartItemsCount = useCartStore((state) => state.getTotalItems());

  useEffect(() => {
    setMounted(true);
    if (pathname === '/checkout' || pathname.startsWith('/admin')) return;

    fetch('/api/storefront/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.branding?.logoUrl) setLogoUrl(data.branding.logoUrl);
          if (data.branding?.storeName) setStoreName(data.branding.storeName);
          if (Array.isArray(data.navigation?.headerMenu)) {
            setMenuItems(data.navigation.headerMenu);
          }
        }
      })
      .catch(() => {});

    fetch('/api/storefront/products', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch(() => {});
  }, [pathname]);

  const totalItems = mounted ? cartItemsCount : 0;

  if (pathname === '/checkout' || pathname.startsWith('/admin')) return null;

  const q = searchQuery.trim().toLowerCase();
  const searchResults = q
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.concern || '').toLowerCase().includes(q) ||
          (p.formulaNumber || '').toLowerCase().includes(q) ||
          (p.subtitle || '').toLowerCase().includes(q)
      )
    : [];

  return (
    <header className="site-header" id="siteHeader">
      <div className="header-inner">
        <button
          className="menu-toggle"
          id="menuToggle"
          aria-label="Open navigation menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <i className="ph ph-list" />
        </button>

        <nav className={`nav ${mobileMenuOpen ? 'open' : ''}`} id="mainNav" aria-label="Main navigation">
          {menuItems.map((item) => {
            const isAbout =
              item.label.toLowerCase().includes('about') ||
              item.url === '/about' ||
              item.url === '/the-house-of-orelli-paris';

            if (isAbout) {
              return (
                <div
                  key={item.id}
                  className={`nav-dropdown-wrap ${aboutDropdownOpen ? 'open' : ''}`}
                  onMouseEnter={() => setAboutDropdownOpen(true)}
                  onMouseLeave={() => setAboutDropdownOpen(false)}
                >
                  <button
                    type="button"
                    className={`nav-dropdown-trigger ${
                      pathname === '/the-house-of-orelli-paris' ||
                      pathname === '/heritage-and-responsibility'
                        ? 'active'
                        : ''
                    }`}
                    aria-expanded={aboutDropdownOpen}
                    onClick={() => setAboutDropdownOpen((prev) => !prev)}
                  >
                    <span>{item.label}</span>
                    <i className="ph ph-caret-down" style={{ fontSize: '0.65rem' }} />
                  </button>
                  <div className="nav-dropdown-menu" role="menu">
                    <Link
                      href="/the-house-of-orelli-paris"
                      className="nav-dropdown-item"
                      role="menuitem"
                      onClick={() => {
                        setAboutDropdownOpen(false);
                        setMobileMenuOpen(false);
                      }}
                    >
                      The House of Orelli Paris
                    </Link>
                    <Link
                      href="/heritage-and-responsibility"
                      className="nav-dropdown-item"
                      role="menuitem"
                      onClick={() => {
                        setAboutDropdownOpen(false);
                        setMobileMenuOpen(false);
                      }}
                    >
                      Heritage &amp; Responsibility
                    </Link>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.url}
                className={pathname === item.url ? 'active' : ''}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link className="brand-logo-link" href="/" aria-label={`${storeName} home`}>
          <img className="site-logo" src={logoUrl} alt={storeName} />
        </Link>

        <div className="nav-actions">
          <button
            className="action-icon-btn"
            id="searchBtn"
            aria-label="Search Formulations"
            onClick={() => setSearchOpen(!searchOpen)}
          >
            <i className="ph ph-magnifying-glass" />
          </button>
          {isCommerceEnabled && (
            <>
              <Link
                href="/my-account"
                className="action-icon-btn"
                aria-label="Account & Orders"
                title="Account & Orders"
              >
                <i className="ph ph-user" />
              </Link>
              <button
                className="action-icon-btn"
                id="openBagBtn"
                aria-label="View Shopping Bag"
                onClick={openCart}
              >
                <i className="ph ph-handbag" />
                <span className="cart-badge" id="bagBadgeCount">
                  {totalItems}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Expandable Luxury Search Dropdown */}
      <div className={`search-dropdown ${searchOpen ? 'open' : ''}`} id="searchDropdown">
        <div className="search-inner">
          <div className="search-input-wrap">
            <i className="ph ph-magnifying-glass" />
            <input
              type="text"
              id="searchInput"
              className="search-input"
              placeholder="Search formulations, skin concerns, or ingredients (e.g. Radiance Serum, Hydrating, Retinol)..."
              aria-label="Search formulations"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            className="search-close-btn"
            id="closeSearchBtn"
            aria-label="Close search"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery('');
            }}
          >
            <i className="ph ph-x" />
          </button>
        </div>

        {searchResults.length > 0 && (
          <div className="search-results-box" id="searchResultsBox">
            {searchResults.map((prod) => (
              <Link
                key={prod.id}
                href={`/product/${prod.slug}`}
                className="search-result-item"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
              >
                <img src={prod.imageUrl} alt={prod.name} className="search-result-img" />
                <div className="search-result-info">
                  <h4>{prod.name}</h4>
                  <span>{formatEur(prod.basePrice)} &bull; {prod.formulaNumber}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
