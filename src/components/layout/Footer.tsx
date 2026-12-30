'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUp, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import { useCacaoStore } from '../../store/useStore';

function ChefMascotSVG() {
  return (
    <svg
      viewBox="0 0 180 180"
      className="w-32 h-32 sm:w-36 sm:h-36 drop-shadow-[0_14px_20px_rgba(0,0,0,0.45)]"
      aria-label="The Bakehouse pastry chef mascot"
      role="img"
    >
      <defs>
        <radialGradient id="chefSkin" cx="45%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#FFE1CE" />
          <stop offset="100%" stopColor="#E6B497" />
        </radialGradient>
        <linearGradient id="chefCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E5DCD2" />
        </linearGradient>
        <linearGradient id="clocheGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5F3F0" />
          <stop offset="50%" stopColor="#CFC9C2" />
          <stop offset="100%" stopColor="#9A938B" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="90" cy="166" rx="44" ry="8" fill="#181311" opacity="0.55" />

      {/* Pants & Shoes */}
      <rect x="68" y="132" width="18" height="28" rx="7" fill="#3B312C" />
      <rect x="94" y="132" width="18" height="28" rx="7" fill="#3B312C" />
      <ellipse cx="75" cy="161" rx="12" ry="5.5" fill="#1E1815" />
      <ellipse cx="105" cy="161" rx="12" ry="5.5" fill="#1E1815" />

      {/* Coat / Torso */}
      <path
        d="M58 96 C58 84, 122 84, 122 96 L126 136 C126 141, 54 141, 54 136 Z"
        fill="url(#chefCoat)"
      />
      {/* Neckerchief */}
      <path d="M74 88 L90 104 L106 88 Z" fill="#6B0F2B" />
      <circle cx="85" cy="112" r="2.3" fill="#222B4A" />
      <circle cx="85" cy="123" r="2.3" fill="#222B4A" />

      {/* Left Arm waving */}
      <path
        d="M58 98 C42 94, 34 80, 40 70"
        stroke="url(#chefCoat)"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="40" cy="68" r="7.5" fill="url(#chefSkin)" />

      {/* Head */}
      <circle cx="90" cy="64" r="25" fill="url(#chefSkin)" />
      {/* Rosy cheeks */}
      <circle cx="75" cy="69" r="4.5" fill="#D9A097" opacity="0.55" />
      <circle cx="105" cy="69" r="4.5" fill="#D9A097" opacity="0.55" />
      {/* Eyes */}
      <circle cx="81" cy="62" r="3" fill="#2E211B" />
      <circle cx="99" cy="62" r="3" fill="#2E211B" />
      <circle cx="82" cy="60.8" r="1" fill="#FFFFFF" />
      <circle cx="100" cy="60.8" r="1" fill="#FFFFFF" />
      {/* Cheerful Mustache & Smile */}
      <path
        d="M78 72 Q84 68 90 72 Q96 68 102 72"
        stroke="#4A3022"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M84 76 Q90 81 96 76"
        stroke="#6B4A36"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Tall Chef Toque Hat */}
      <path
        d="M66 46 C54 34, 62 16, 78 20 C84 10, 98 10, 104 20 C118 16, 126 34, 114 46 Z"
        fill="url(#chefCoat)"
      />
      <rect x="66" y="42" width="48" height="10" rx="4" fill="#EFE8DF" />

      {/* Right Arm holding silver cloche tray */}
      <path
        d="M120 98 C134 102, 140 94, 142 84"
        stroke="url(#chefCoat)"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="142" cy="83" r="7" fill="url(#chefSkin)" />
      {/* Silver Cloche */}
      <ellipse cx="143" cy="79" rx="22" ry="4.5" fill="#DFD9D2" />
      <path d="M124 78 C124 60, 162 60, 162 78 Z" fill="url(#clocheGrad)" />
      <circle cx="143" cy="59" r="3.5" fill="#E8E2DB" />
    </svg>
  );
}

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const showToast = useCacaoStore((s) => s.showToast);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned) return;
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleaned }),
      });
      if (res.ok) {
        showToast(`Subscribed ${cleaned} to The Bakehouse notes!`);
        setEmail('');
      } else {
        const data = await res.json();
        showToast(data.error || 'Please enter a valid email.');
      }
    } catch {
      showToast(`Subscribed ${cleaned} to The Bakehouse notes!`);
      setEmail('');
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="footer"
      className="bg-[#1F1118] text-[#FBF8F4] pt-14 pb-10 px-6 sm:px-10 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          {/* Left Columns: Contact Us & About Us */}
          <div className="md:col-span-5 grid grid-cols-2 gap-8 text-xs sm:text-sm">
            <div className="space-y-3">
              <h3 className="font-serif text-base font-semibold text-white tracking-wide">
                Contact Us
              </h3>
              <ul className="space-y-2 text-[#D9C8CE]">
                <li>
                  <Link href="/contact" className="hover:text-[#F0C9A0] transition-colors">
                    14 Pali Hill Atelier, Bandra West, Mumbai
                  </Link>
                </li>
                <li>
                  <a href="tel:+912248901234" className="hover:text-[#F0C9A0] transition-colors">
                    +91 22 4890 1234
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:hello@thebakehouse.in"
                    className="hover:text-[#F0C9A0] transition-colors"
                  >
                    hello@thebakehouse.in
                  </a>
                </li>
                <li>Daily: 9:00 AM – 10:00 PM</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-serif text-base font-semibold text-white tracking-wide">
                About Us
              </h3>
              <ul className="space-y-2 text-[#D9C8CE]">
                <li>
                  <Link href="/" className="hover:text-[#F0C9A0] transition-colors">
                    Home & Signature Bake
                  </Link>
                </li>
                <li>
                  <Link href="/shop" className="hover:text-[#F0C9A0] transition-colors">
                    Shop Bakery Creations
                  </Link>
                </li>
                <li>
                  <Link href="/collections" className="hover:text-[#F0C9A0] transition-colors">
                    Bespoke Wedding Atelier
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#F0C9A0] transition-colors">
                    Contact & Atelier Visit
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Center Cute Chef Mascot */}
          <div className="md:col-span-2 flex flex-col items-center justify-center">
            <ChefMascotSVG />
          </div>

          {/* Right: Back to Top, Newsletter, Social Icons */}
          <div className="md:col-span-5 flex flex-col items-start md:items-end gap-4">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#E8C59E] hover:bg-[#F3D8B8] text-[#251319] text-xs font-semibold transition-colors shadow-sm"
            >
              Back to Top
              <ArrowUp className="w-3.5 h-3.5" />
            </button>

            <form
              onSubmit={handleNewsletter}
              className="w-full max-w-sm flex items-center bg-[#2E1924] border border-white/15 rounded-full p-1"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Join our sweet newsletter..."
                aria-label="Newsletter email"
                className="flex-1 bg-transparent px-4 py-2 text-xs sm:text-sm text-white placeholder:text-[#D9C8CE]/65 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#6B0F2B] hover:bg-[#871739] text-white text-xs font-medium transition-colors shrink-0"
              >
                Sign Up
              </button>
            </form>

            <div className="flex items-center gap-3 pt-1">
              {[
                { label: 'Facebook', href: 'https://facebook.com', icon: Facebook },
                { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
                { label: 'Twitter', href: 'https://x.com', icon: Twitter },
                { label: 'YouTube', href: 'https://youtube.com', icon: Youtube },
              ].map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`The Bakehouse on ${label}`}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#6B0F2B] text-[#F5E4E1] flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex items-center justify-center text-[11px] text-[#B8A5AC]">
          <p>© {new Date().getFullYear()} The Bakehouse. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
