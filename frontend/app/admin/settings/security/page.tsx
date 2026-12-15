'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Mail,
  Send,
} from 'lucide-react';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

interface SecurityInfo {
  email: string;
  source: 'database' | 'env' | 'default';
  hasCustomPassword: boolean;
  dbConnected: boolean;
}

export default function AdminSecuritySettingsPage() {
  const [info, setInfo] = useState<SecurityInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);

  const loadSecurityInfo = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/auth/security', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setInfo({
          email: data.email,
          source: data.source,
          hasCustomPassword: Boolean(data.hasCustomPassword),
          dbConnected: Boolean(data.dbConnected),
        });
      }
    } catch {
      // ignore initial error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Admin Security & Password | ORELLI PARIS Maison Admin';
    loadSecurityInfo();
  }, []);

  const performPasswordChange = async () => {
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update admin password.');
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({
        type: 'success',
        message: 'Admin password updated successfully and stored securely hashed.',
      });
      setConfirmConfig(null);
      await loadSecurityInfo();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Unable to change admin password.',
      });
      setConfirmConfig(null);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitChange = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!currentPassword) {
      setFeedback({ type: 'error', message: 'Please enter your current password.' });
      return;
    }
    if (newPassword.length < 8) {
      setFeedback({ type: 'error', message: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    setConfirmConfig({
      title: 'Change Admin Password',
      message: `Confirm updating the Maison Admin password for ${info?.email || 'your admin account'}?`,
      confirmLabel: 'Update Password',
      onConfirm: performPasswordChange,
    });
  };

  const handleSendResetOtp = async () => {
    if (!info?.email) return;
    setSendingReset(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/auth/request-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: info.email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to send reset OTP.');
      }
      setFeedback({
        type: 'success',
        message: data.simulated
          ? `Reset OTP generated in dev simulation mode — check backend logs, then complete reset at /admin/login?reset=1.`
          : `A 6-digit password reset code was sent to ${info.email}. Use it anytime on the Sign In → Forgot password screen.`,
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Unable to trigger reset verification email.',
      });
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#B8976C]">
            <ShieldCheck className="w-4 h-4" />
            <span>Access &amp; Credentials</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731] mt-1">
            Admin Security &amp; Password
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Change the Maison Admin security key or verify OTP-based email recovery.
          </p>
        </div>

        {!loading && info && (
          <div className="bg-[#FAF8F5] border border-[#000731]/10 px-4 py-3 rounded-sm text-xs space-y-1">
            <div className="flex items-center gap-1.5 text-[#000731] font-semibold">
              <Mail className="w-3.5 h-3.5 text-[#B8976C]" />
              <span>{info.email}</span>
            </div>
            <div className="text-[11px] text-[#5A5D6B]">
              Credential source:{' '}
              <span className="font-semibold text-[#000731]">
                {info.hasCustomPassword
                  ? 'Custom Scrypt Hash (Database)'
                  : info.source === 'env'
                    ? 'Environment (.env)'
                    : 'Default Initial Key'}
              </span>
            </div>
          </div>
        )}
      </div>

      {info && !info.dbConnected && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-sm text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <span>
            MySQL database is not connected in this environment. Password changes will only stay active in memory until server restart unless <code>DATABASE_URL</code> is configured.
          </span>
        </div>
      )}

      {feedback && (
        <div
          className={`p-4 rounded-sm border text-xs flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Change Password Card */}
      <form
        onSubmit={handleSubmitChange}
        className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-5"
      >
        <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#B8976C]" />
            <h2 className="font-serif text-lg font-bold text-[#000731]">Change Admin Password</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="text-xs text-[#5A5D6B] hover:text-[#000731] flex items-center gap-1"
          >
            {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPasswords ? 'Hide passwords' : 'Show passwords'}</span>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
              Current Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current admin password"
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                New Password * (min 8 chars)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                Confirm New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#000731] hover:bg-[#B8976C] text-white px-6 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors disabled:opacity-50"
          >
            {saving ? 'Updating Password...' : 'Save New Password'}
          </button>
        </div>
      </form>

      {/* Email Reset Recovery Card */}
      <div className="bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm space-y-3">
        <h2 className="font-serif text-lg font-bold text-[#000731]">
          Email OTP Password Reset Recovery
        </h2>
        <p className="text-xs text-[#5A5D6B] leading-relaxed">
          If you ever forget the current password, use <strong>Forgot password?</strong> on the{' '}
          <Link href="/admin/login?reset=1" className="text-[#B8976C] underline font-semibold">
            Admin Sign In page
          </Link>{' '}
          to receive a 6-digit verification code at{' '}
          <span className="font-semibold text-[#000731]">
            {info?.email || 'contact@orelliparis.com'}
          </span>{' '}
          and set a new password.
        </p>
        <div className="pt-1 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={sendingReset || !info?.email}
            onClick={handleSendResetOtp}
            className="inline-flex items-center gap-1.5 border border-[#000731]/20 hover:border-[#B8976C] hover:text-[#B8976C] text-[#000731] px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sendingReset ? 'Sending Code...' : 'Send Test Reset OTP to Admin Email'}</span>
          </button>
        </div>
      </div>

      <AdminConfirmModal
        config={confirmConfig}
        busy={saving}
        onClose={() => setConfirmConfig(null)}
      />
    </div>
  );
}
