'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCartStore } from '@/lib/cart-store';
import { PRODUCTS } from '@/lib/catalog';

export default function Header() {
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [logoUrl, setLogoUrl] = useState('/assets/orelli-paris-logo.png');
  const [menuItems, setMenuItems] = useState<Array<{ id: string; label: string; url: string }>>([
    { id: '1', label: 'Shop', url: '/shop' },
    { id: '2', label: 'Concerns', url: '/concerns' },
    { id: '3', label: 'Ingredients', url: '/ingredients' },
    { id: '4', label: 'Rituals', url: '/rituals' },
    { id: '6', label: 'About us', url: '/about' },
  ]);
  const pathname = usePathname();

  const openCart = useCartStore((state) => state.openCart);
  const cartItemsCount = useCartStore((state) => state.getTotalItems());

  useEffect(() => {
    setMounted(true);
    if (pathname === '/checkout' || pathname.startsWith('/admin')) return;
    fetch('/api/admin/settings?type=branding')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings?.logoUrl) {
          setLogoUrl(data.settings.logoUrl);
        }
      })
      .catch(() => {});

    fetch('/api/admin/settings?type=navigation')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings?.headerMenu?.length > 0) {
          setMenuItems(data.settings.headerMenu);
        }
      })
      .catch(() => {});
  }, [pathname]);

  const totalItems = mounted ? cartItemsCount : 0;

  if (pathname === '/checkout' || pathname.startsWith('/admin')) return null;

  const searchResults = searchQuery.trim()
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.concern.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.formulaNumber.toLowerCase().includes(searchQuery.toLowerCase())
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
              item.label.toLowerCase().includes('about') || item.url === '/about';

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
                    className={`nav-dropdown-trigger ${pathname === '/about' ? 'active' : ''}`}
                    aria-expanded={aboutDropdownOpen}
                    onClick={() => setAboutDropdownOpen((prev) => !prev)}
                  >
                    <span>{item.label}</span>
                    <i className="ph ph-caret-down" style={{ fontSize: '0.65rem' }} />
                  </button>
                  <div className="nav-dropdown-menu" role="menu">
                    <Link
                      href="/about"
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
                      href="/heritage"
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

        <Link className="brand-logo-link" href="/" aria-label="ORELLI PARIS home">
          <img className="site-logo" src={logoUrl} alt="ORELLI PARIS" />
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
                href={`/products/${prod.slug}`}
                className="search-result-item"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
              >
                <img src={prod.imageUrl} alt={prod.name} className="search-result-img" />
                <div className="search-result-info">
                  <h4>{prod.name}</h4>
                  <span>₹{prod.basePrice.toLocaleString('en-IN')}.00 &bull; {prod.formulaNumber}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
