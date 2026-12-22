import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Mail, KeyRound, Loader2, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { supabase, ADMIN_EMAIL } from '../../lib/supabase';

type AuthMode = 'password' | 'otp' | 'setup';

export const AdminAuthGate: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('password');
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const ensureAdminEmail = () => {
    if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setStatus({
        ok: false,
        text: `只有授权管理员邮箱（${ADMIN_EMAIL}）可以登录并修改网站内容。`,
      });
      return false;
    }
    return true;
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureAdminEmail()) return;
    setBusy(true);
    setStatus(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) {
      setStatus({
        ok: false,
        text: `登录失败：${error.message}。如果是第一次使用，请先切换到“首次设置密码”或“邮箱验证码登录”。`,
      });
    }
  };

  const handleFirstTimeSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureAdminEmail()) return;
    if (password.length < 8) {
      setStatus({ ok: false, text: '管理员密码至少需要 8 位字符。' });
      return;
    }
    setBusy(true);
    setStatus(null);
    const redirectUrl = `${window.location.origin}${window.location.pathname}#/studio`;
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: redirectUrl },
    });
    setBusy(false);
    if (error) {
      setStatus({ ok: false, text: `设置失败：${error.message}` });
      return;
    }
    if (data.session) {
      setStatus({ ok: true, text: '管理员账号已激活并登录成功！' });
    } else {
      setStatus({
        ok: true,
        text: `确认邮件已发送至 ${email.trim()}。请打开 Gmail 点击确认链接（仅需确认这一次），之后即可随时用密码登录！`,
      });
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureAdminEmail()) return;
    setBusy(true);
    setStatus(null);
    const redirectUrl = `${window.location.origin}${window.location.pathname}#/studio`;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectUrl },
    });
    setBusy(false);
    if (error) {
      setStatus({ ok: false, text: `发送失败：${error.message}` });
      return;
    }
    setOtpSent(true);
    setStatus({
      ok: true,
      text: `登录邮件已发往 ${email.trim()}！你可以直接点击邮件中的登录链接，或在下方填入邮件里的 6 位验证码登录。`,
    });
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureAdminEmail()) return;
    setBusy(true);
    setStatus(null);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otpCode.trim(),
      type: 'email',
    });
    setBusy(false);
    if (error) {
      setStatus({ ok: false, text: `验证码无效或已过期：${error.message}` });
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F2EFE8] px-5 py-12">
      <div className="w-full max-w-md border border-[#DDD6C8] bg-[#FAF8F4] p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center border border-[#9A8465]/60 bg-[#EBE6DC] text-[#7B674B]">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-4 text-[10px] tracking-[0.26em] uppercase text-[#9A8465]">
            LUMILAKE CLOUD STUDIO
          </p>
          <h1 className="mt-1 font-editorial text-3xl text-[#1C1B19]">云端内容编辑后台</h1>
          <p className="mt-2 text-xs leading-relaxed text-[#6E6A63]">
            登录授权管理员账号后，即可在办公室、家里或手机浏览器中直接修改文案、上传自然光实拍图片与视频并秒级同步到海外独立站。
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="mt-6 grid grid-cols-3 border border-[#DDD6C8] bg-[#F2EFE8] p-1 text-[11px]">
          <button
            type="button"
            onClick={() => {
              setMode('password');
              setStatus(null);
            }}
            className={`py-2 font-medium transition ${
              mode === 'password' ? 'bg-[#1C1B19] text-[#F7F5F0]' : 'text-[#6E6A63]'
            }`}
          >
            密码登录
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('setup');
              setStatus(null);
            }}
            className={`py-2 font-medium transition ${
              mode === 'setup' ? 'bg-[#1C1B19] text-[#F7F5F0]' : 'text-[#6E6A63]'
            }`}
          >
            首次设密码
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('otp');
              setStatus(null);
            }}
            className={`py-2 font-medium transition ${
              mode === 'otp' ? 'bg-[#1C1B19] text-[#F7F5F0]' : 'text-[#6E6A63]'
            }`}
          >
            邮箱验证码
          </button>
        </div>

        {status && (
          <div
            className={`mt-4 flex items-start gap-2 border p-3 text-xs leading-relaxed ${
              status.ok
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-red-300 bg-red-50 text-red-800'
            }`}
          >
            {status.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        {/* Password Login */}
        {mode === 'password' && (
          <form onSubmit={handlePasswordLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs text-[#6E6A63]">管理员邮箱</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E6A63]">管理员密码</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="输入你设置的密码"
                className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 bg-[#1C1B19] py-3 text-xs tracking-[0.16em] uppercase text-[#F7F5F0] transition hover:bg-[#3A3732] disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              <span>登录云端编辑后台</span>
            </button>
          </form>
        )}

        {/* First-time Setup Password */}
        {mode === 'setup' && (
          <form onSubmit={handleFirstTimeSetup} className="mt-5 space-y-4">
            <p className="text-[11px] leading-relaxed text-[#7B674B]">
              第一次使用云端后台时，在这里为 <strong>{ADMIN_EMAIL}</strong> 设置你的专属密码（仅需操作一次）。
            </p>
            <div>
              <label className="block text-xs text-[#6E6A63]">管理员邮箱</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2.5 text-xs text-[#1C1B19]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E6A63]">设置新密码（至少 8 位）</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="例如：Lumilake2026!"
                className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2.5 text-xs text-[#1C1B19]"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 bg-[#9A8465] py-3 text-xs tracking-[0.14em] uppercase text-[#F7F5F0] transition hover:bg-[#7B674B] disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              <span>激活管理员密码</span>
            </button>
          </form>
        )}

        {/* Email OTP / Magic Link */}
        {mode === 'otp' && (
          <div className="mt-5 space-y-4">
            <form onSubmit={handleSendOtp} className="space-y-3">
              <div>
                <label className="block text-xs text-[#6E6A63]">管理员邮箱</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2.5 text-xs text-[#1C1B19]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 bg-[#1C1B19] py-3 text-xs tracking-[0.14em] uppercase text-[#F7F5F0] transition hover:bg-[#3A3732] disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                <span>{otpSent ? '重新发送登录邮件' : '发送登录链接 / 验证码'}</span>
              </button>
            </form>

            {otpSent && (
              <form onSubmit={handleVerifyOtp} className="space-y-3 border-t border-[#EBE6DC] pt-4">
                <div>
                  <label className="block text-xs text-[#6E6A63]">
                    或输入邮件中的 6 位数字验证码
                  </label>
                  <input
                    type="text"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="6 位数字"
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2.5 text-center text-sm tracking-[0.3em] text-[#1C1B19]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full border border-[#1C1B19] py-2.5 text-xs font-medium text-[#1C1B19] hover:bg-[#EBE6DC]"
                >
                  验证并登录
                </button>
              </form>
            )}
          </div>
        )}

        <div className="mt-6 border-t border-[#EBE6DC] pt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#6E6A63] hover:text-[#1C1B19]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回 LUMILAKE 海外独立站前台</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
