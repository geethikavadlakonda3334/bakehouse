'use client';

import React, { useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { useCacaoStore } from '@/store/useStore';

interface AuthCardProps {
  instanceId?: string;
  compact?: boolean;
  noticeText?: string | null;
  onSuccess?: () => void;
}

type FieldKey = 'name' | 'email' | 'password' | null;

export const AuthCard: React.FC<AuthCardProps> = ({
  instanceId = 'page',
  compact = false,
  noticeText = null,
  onSuccess,
}) => {
  const pathname = usePathname();
  const router = useRouter();

  const setUser = useCacaoStore((s) => s.setUser);
  const setWishlist = useCacaoStore((s) => s.setWishlist);
  const setCheckoutOpen = useCacaoStore((s) => s.setCheckoutOpen);
  const pendingCheckoutAfterLogin = useCacaoStore(
    (s) => s.pendingCheckoutAfterLogin
  );
  const setPendingCheckoutAfterLogin = useCacaoStore(
    (s) => s.setPendingCheckoutAfterLogin
  );
  const showToast = useCacaoStore((s) => s.showToast);

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<FieldKey>(null);
  const [unlockedFields, setUnlockedFields] = useState<Record<Exclude<FieldKey, null>, boolean>>({
    name: false,
    email: false,
    password: false,
  });
  const [pointerGlow, setPointerGlow] = useState({ x: 50, y: 20, active: false });
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorShakeKey, setErrorShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);

  const isEmailValid = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
    [email]
  );
  const isNameValid = name.trim().length >= 2;

  const unlockField = (field: Exclude<FieldKey, null>) => {
    setUnlockedFields((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const switchMode = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setUnlockedFields({ name: false, email: false, password: false });
    setError(null);
    setSuccessMessage(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPointerGlow({ x, y, active: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setBusy(true);

    try {
      const endpoint =
        authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        authMode === 'register'
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        setErrorShakeKey((k) => k + 1);
        setBusy(false);
        return;
      }

      if (authMode === 'register') {
        switchMode('login');
        setSuccessMessage('Account created! Please sign in to continue.');
        showToast('Account created! Please sign in.');
        if (instanceId === 'page' && pathname !== '/login') {
          router.push('/login');
        }
        setBusy(false);
        return;
      }

      setUser({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
      });
      if (Array.isArray(data.user.wishlist)) {
        setWishlist(data.user.wishlist);
      }
      setPassword('');
      onSuccess?.();
      showToast(`Welcome, ${data.user.name}!`);
      if (pendingCheckoutAfterLogin) {
        setPendingCheckoutAfterLogin(false);
        setCheckoutOpen(true);
      } else if (instanceId === 'page') {
        router.push('/dashboard');
      }
    } catch {
      setError('Unable to reach authentication service.');
      setErrorShakeKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointerGlow((g) => ({ ...g, active: false }))}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-3xl bg-white border border-[#222B4A]/12 shadow-elevated ${
        compact ? 'p-5 sm:p-6 space-y-4' : 'max-w-md mx-auto p-7 sm:p-9 space-y-6'
      }`}
    >
      {/* Subtle interactive cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pointerGlow.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${pointerGlow.x}% ${pointerGlow.y}%, rgba(107, 15, 43, 0.06), rgba(34, 43, 74, 0.03) 45%, transparent 75%)`,
        }}
      />

      {/* Top Avatar / Brand Badge & Dynamic Title */}
      {!compact && (
        <div className="relative text-center space-y-2">
          <motion.div
            key={authMode}
            initial={{ scale: 0.85, rotate: -6, opacity: 0.6 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="w-12 h-12 mx-auto rounded-full bg-[#F4ECE6] border border-[#6B0F2B]/15 flex items-center justify-center text-[#6B0F2B] shadow-sm"
          >
            {authMode === 'register' ? (
              <Sparkles className="w-5 h-5" />
            ) : (
              <User className="w-5 h-5" />
            )}
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.h1
              key={authMode}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="font-serif text-3xl font-semibold text-[#251319]"
            >
              {authMode === 'register' ? 'Create Account' : 'Sign In'}
            </motion.h1>
          </AnimatePresence>
        </div>
      )}

      {noticeText && (
        <div className="relative p-3 rounded-xl bg-[#F5E4E1] border border-[#6B0F2B]/20 text-xs text-[#6B0F2B] font-medium">
          {noticeText}
        </div>
      )}

      {/* Animated Sliding Segmented Pill Toggle */}
      <div className="relative grid grid-cols-2 p-1 rounded-full bg-[#F4ECE6] border border-[#222B4A]/8">
        {(['login', 'register'] as const).map((mode) => {
          const active = authMode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => switchMode(mode)}
              className={`relative z-10 py-2 rounded-full text-xs font-semibold transition-colors duration-200 ${
                active ? 'text-white' : 'text-[#251319]/80 hover:text-[#6B0F2B]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`${instanceId}-auth-pill`}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#6B0F2B] shadow-sm -z-10"
                />
              )}
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          );
        })}
      </div>

      {/* Success / Error Banners */}
      <AnimatePresence mode="wait">
        {error ? (
          <motion.div
            key={`err-${errorShakeKey}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35 }}
            className="relative p-3 rounded-xl bg-[#6B0F2B]/10 border border-[#6B0F2B]/25 text-xs text-[#6B0F2B] font-medium"
          >
            {error}
          </motion.div>
        ) : successMessage ? (
          <motion.div
            key="success-banner"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="relative p-3 rounded-xl bg-[#346E3E]/12 border border-[#346E3E]/25 text-xs text-[#346E3E] font-medium flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <form
        key={authMode}
        autoComplete="off"
        onSubmit={handleSubmit}
        className="relative space-y-4"
      >
        {/* Smoothly Expanding Full Name Field */}
        <AnimatePresence initial={false}>
          {authMode === 'register' && (
            <motion.div
              key="name-field"
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <label className="block text-xs font-medium text-[#251319] mb-1.5">
                Full Name
              </label>
              <div
                className={`relative flex items-center rounded-xl bg-[#FBF8F4] border transition-all duration-200 ${
                  focusedField === 'name'
                    ? 'border-[#6B0F2B] ring-2 ring-[#6B0F2B]/15 bg-white'
                    : 'border-[#222B4A]/15 hover:border-[#222B4A]/30'
                }`}
              >
                <User
                  className={`w-4 h-4 ml-3.5 shrink-0 transition-colors ${
                    focusedField === 'name' ? 'text-[#6B0F2B]' : 'text-[#5C434A]/65'
                  }`}
                />
                <input
                  type="text"
                  name={`bakehouse-${authMode}-name`}
                  required
                  readOnly={!unlockedFields.name}
                  autoComplete="off"
                  value={name}
                  onPointerDown={() => unlockField('name')}
                  onFocus={() => {
                    unlockField('name');
                    setFocusedField('name');
                  }}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3 py-2.5 bg-transparent text-sm text-[#251319] focus:outline-none"
                />
                {isNameValid && (
                  <CheckCircle2 className="w-4 h-4 mr-3.5 text-[#346E3E] shrink-0" />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Email Address Field */}
        <div>
          <label className="block text-xs font-medium text-[#251319] mb-1.5">
            Email Address
          </label>
          <div
            className={`relative flex items-center rounded-xl bg-[#FBF8F4] border transition-all duration-200 ${
              focusedField === 'email'
                ? 'border-[#6B0F2B] ring-2 ring-[#6B0F2B]/15 bg-white'
                : 'border-[#222B4A]/15 hover:border-[#222B4A]/30'
            }`}
          >
            <Mail
              className={`w-4 h-4 ml-3.5 shrink-0 transition-colors ${
                focusedField === 'email' ? 'text-[#6B0F2B]' : 'text-[#5C434A]/65'
              }`}
            />
            <input
              type="email"
              name={`bakehouse-${authMode}-email`}
              required
              readOnly={!unlockedFields.email}
              autoComplete="off"
              value={email}
              onPointerDown={() => unlockField('email')}
              onFocus={() => {
                unlockField('email');
                setFocusedField('email');
              }}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full px-3 py-2.5 bg-transparent text-sm text-[#251319] focus:outline-none"
            />
            {isEmailValid && (
              <CheckCircle2 className="w-4 h-4 mr-3.5 text-[#346E3E] shrink-0" />
            )}
          </div>
        </div>

        {/* Password Field with Visibility Toggle */}
        <div>
          <label className="block text-xs font-medium text-[#251319] mb-1.5">
            Password
          </label>
          <div
            className={`relative flex items-center rounded-xl bg-[#FBF8F4] border transition-all duration-200 ${
              focusedField === 'password'
                ? 'border-[#6B0F2B] ring-2 ring-[#6B0F2B]/15 bg-white'
                : 'border-[#222B4A]/15 hover:border-[#222B4A]/30'
            }`}
          >
            <Lock
              className={`w-4 h-4 ml-3.5 shrink-0 transition-colors ${
                focusedField === 'password' ? 'text-[#6B0F2B]' : 'text-[#5C434A]/65'
              }`}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              name={`bakehouse-${authMode}-pass`}
              required
              minLength={6}
              readOnly={!unlockedFields.password}
              autoComplete="new-password"
              value={password}
              onPointerDown={() => unlockField('password')}
              onFocus={() => {
                unlockField('password');
                setFocusedField('password');
              }}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3 py-2.5 bg-transparent text-sm text-[#251319] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="p-2 mr-1.5 rounded-lg text-[#5C434A]/70 hover:text-[#6B0F2B] hover:bg-[#F4ECE6]/70 transition-colors"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <motion.button
          type="submit"
          disabled={busy}
          whileHover={busy ? undefined : { scale: 1.01 }}
          whileTap={busy ? undefined : { scale: 0.985 }}
          className="w-full py-3 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] disabled:opacity-60 text-white text-sm font-medium shadow-soft hover:shadow-elevated flex items-center justify-center gap-2 transition-all"
        >
          {busy ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Please wait...</span>
            </>
          ) : (
            <>
              <span>
                {authMode === 'register' ? 'Create Account' : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </motion.button>
      </form>

      <div className="relative text-center pt-1 text-xs text-[#5C434A]">
        {authMode === 'login' ? (
          <span>
            New to The Bakehouse?{' '}
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="font-semibold text-[#6B0F2B] hover:underline underline-offset-4"
            >
              Create Account
            </button>
          </span>
        ) : (
          <span>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="font-semibold text-[#6B0F2B] hover:underline underline-offset-4"
            >
              Sign In
            </button>
          </span>
        )}
      </div>
    </motion.div>
  );
};
