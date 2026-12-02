'use client';

import { useState, useEffect } from 'react';
import {
  Menu as MenuIcon,
  Plus,
  Trash2,
  Edit,
  Save,
  CheckCircle,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Compass,
} from 'lucide-react';
import { NavigationSettings, MenuItem } from '@/lib/types';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminNavigationSettingsPage() {
  const [navigation, setNavigation] = useState<NavigationSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dbWarning, setDbWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'Navigation Menu Management | ORELLI PARIS Maison Admin';
    fetchNavigation();
  }, []);

  const fetchNavigation = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const res = await fetch('/api/admin/settings?type=navigation');
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load navigation menu structures.');
      }
      setNavigation(data.settings);
      setDbWarning(data.dbConnected === false ? (data.warning || 'MySQL database is not connected. Showing default menus; saving requires DATABASE_URL.') : null);
    } catch (err: any) {
      console.error('Error fetching navigation settings:', err);
      setLoadError(err?.message || 'Unable to load navigation menu structures.');
    } finally {
      setLoading(false);
    }
  };

  const performSave = async () => {
    if (!navigation) return;

    setSaving(true);
    setConfirmBusy(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'navigation', ...navigation }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save navigation menus.');
      }

      setFeedback({ type: 'success', message: 'Navigation menus updated successfully across storefront.' });
      setNavigation(data.settings);
      setConfirmConfig(null);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error saving navigation.' });
      setConfirmConfig(null);
    } finally {
      setSaving(false);
      setConfirmBusy(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!navigation) return;
    setConfirmConfig({
      title: 'Save Navigation Menus',
      message: 'Confirm publishing the updated header and footer navigation links to the storefront?',
      confirmLabel: 'Save Navigation Menus',
      onConfirm: performSave,
    });
  };

  // Menu item manipulation helpers
  const addItem = (menuKey: keyof NavigationSettings) => {
    if (!navigation) return;
    const current = navigation[menuKey];
    const newItem: MenuItem = {
      id: `item-${Date.now()}`,
      label: 'New Link',
      url: '/shop',
      sortOrder: current.length + 1,
    };
    setNavigation({
      ...navigation,
      [menuKey]: [...current, newItem],
    });
    setFeedback({
      type: 'success',
      message: 'New menu link added — remember to click "Save Navigation Menus" to publish.',
    });
  };

  const updateItem = (menuKey: keyof NavigationSettings, index: number, field: keyof MenuItem, value: any) => {
    if (!navigation) return;
    const current = [...navigation[menuKey]];
    current[index] = { ...current[index], [field]: value };
    setNavigation({ ...navigation, [menuKey]: current });
  };

  const removeItem = (menuKey: keyof NavigationSettings, index: number) => {
    if (!navigation) return;
    const targetLabel = navigation[menuKey][index]?.label || 'this menu item';
    setConfirmConfig({
      title: 'Remove Menu Link',
      message: `Remove "${targetLabel}" from the navigation menu? (Click Save Navigation Menus afterward to apply live.)`,
      confirmLabel: 'Remove Item',
      tone: 'danger',
      onConfirm: () => {
        const current = navigation[menuKey].filter((_, i) => i !== index);
        setNavigation({ ...navigation, [menuKey]: current });
        setFeedback({
          type: 'success',
          message: `Removed "${targetLabel}" from draft menu — click "Save Navigation Menus" to publish.`,
        });
        setConfirmConfig(null);
      },
    });
  };

  const moveItem = (menuKey: keyof NavigationSettings, index: number, direction: 'up' | 'down') => {
    if (!navigation) return;
    const current = [...navigation[menuKey]];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= current.length) return;

    const temp = current[index];
    current[index] = current[targetIndex];
    current[targetIndex] = temp;

    setNavigation({ ...navigation, [menuKey]: current });
    setFeedback({
      type: 'success',
      message: `Reordered "${current[targetIndex]?.label || 'menu item'}" — click "Save Navigation Menus" to publish.`,
    });
  };

  if (loading) {
    return (
      <div className="bg-white p-12 text-center rounded border border-[#000731]/10 text-xs text-[#8E909A]">
        Loading navigation menu structures...
      </div>
    );
  }

  if (loadError || !navigation) {
    return (
      <div className="max-w-4xl mx-auto bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-sm space-y-3 text-xs">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{loadError || 'Unable to load navigation menu structures.'}</span>
        </div>
        <button
          type="button"
          onClick={fetchNavigation}
          className="bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const renderMenuEditor = (title: string, subtitle: string, menuKey: keyof NavigationSettings) => {
    const items = navigation[menuKey];

    return (
      <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-[#000731]/10 pb-3">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#000731]">{title}</h3>
            <p className="text-xs text-[#5A5D6B]">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => addItem(menuKey)}
            className="bg-gray-100 hover:bg-[#000731] hover:text-white text-[#000731] text-[0.7rem] uppercase font-bold px-3 py-1.5 rounded transition-colors flex items-center gap-1 w-fit"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Menu Item</span>
          </button>
        </div>

        <div className="space-y-2">
          {items.map((it, idx) => (
            <div
              key={it.id || idx}
              className="flex items-center gap-2 p-2.5 bg-[#FAF8F5] rounded border border-[#000731]/10 text-xs"
            >
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(menuKey, idx, 'up')}
                  className="text-gray-400 hover:text-[#000731] disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => moveItem(menuKey, idx, 'down')}
                  className="text-gray-400 hover:text-[#000731] disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={it.label}
                  onChange={(e) => updateItem(menuKey, idx, 'label', e.target.value)}
                  placeholder="Label (e.g. Shop, Rituals)"
                  className="px-2.5 py-1.5 text-xs font-semibold border border-[#000731]/15 rounded bg-white"
                />
                <input
                  type="text"
                  value={it.url}
                  onChange={(e) => updateItem(menuKey, idx, 'url', e.target.value)}
                  placeholder="Target URL (e.g. /shop, /rituals)"
                  className="px-2.5 py-1.5 text-xs font-mono border border-[#000731]/15 rounded bg-white"
                />
              </div>

              <button
                type="button"
                onClick={() => removeItem(menuKey, idx)}
                title="Remove item"
                className="text-rose-500 hover:text-rose-700 p-1.5 hover:bg-rose-50 rounded"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {dbWarning && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-sm text-xs">
          <strong>MySQL Connection Notice:</strong> {dbWarning}
        </div>
      )}
      {/* Header */}
      <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8976C] mb-1">
            <Compass className="w-4 h-4" />
            <span>Storefront Architecture</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731]">
            Navigation Menus Management
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Add, edit, reorder, or remove navigation links in the Main Header and Boutique Footer columns.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded text-xs flex items-center justify-between gap-2 shadow-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-700">
            &times;
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {renderMenuEditor(
          'Primary Header Navigation Bar',
          'Links rendered in the top sticky header on desktop and inside mobile hamburger menu.',
          'headerMenu'
        )}

        {renderMenuEditor(
          'Footer "Discover" Column Links',
          'Catalog and formulation category links displayed under Discover in the boutique footer.',
          'footerDiscoverMenu'
        )}

        {renderMenuEditor(
          'Footer "Assistance" Column Links',
          'Concierge assistance and customer care links displayed in the boutique footer.',
          'footerAssistanceMenu'
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-8 py-3 text-xs uppercase font-bold tracking-wider rounded-sm transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Navigation Menus'}</span>
          </button>
        </div>
      </form>

      <AdminConfirmModal
        config={confirmConfig}
        busy={confirmBusy}
        onClose={() => setConfirmConfig(null)}
      />
    </div>
  );
}
