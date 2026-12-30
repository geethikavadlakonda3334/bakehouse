'use client';

import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useCacaoStore } from '@/store/useStore';

export default function ContactPage() {
  const showToast = useCacaoStore((s) => s.showToast);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Custom Wedding Cake Tasting');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send message.');
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      showToast('Thank you! Our patisserie concierge received your note.');
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FBF8F4] py-14 sm:py-20 px-4 sm:px-8 lg:px-12">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-12">
          <p className="text-xs font-semibold tracking-[0.26em] uppercase text-[#6B0F2B]">
            Visit Our Atelier
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#251319]">
            Contact The Bakehouse
          </h1>
          <p className="text-sm sm:text-base text-[#5C434A]">
            Questions about custom wedding tastings, corporate dessert hampers, or same-day city delivery? Send us a note.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Info Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl bg-[#F4ECE6] p-7 space-y-5 border border-[#222B4A]/10 shadow-soft">
              <h2 className="font-serif text-2xl font-semibold text-[#251319]">
                Mumbai Flagship Patisserie
              </h2>

              <div className="space-y-4 text-sm text-[#5C434A]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#6B0F2B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#251319]">Atelier Address</p>
                    <p>14 Pali Hill Atelier, Bandra West, Mumbai 400050</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#6B0F2B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#251319]">Concierge Desk</p>
                    <p>+91 22 4890 1234</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#6B0F2B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#251319]">Email</p>
                    <p>hello@thebakehouse.in</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#6B0F2B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#251319]">Kitchen & Delivery Hours</p>
                    <p>Monday – Sunday: 9:00 AM – 10:00 PM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 rounded-3xl bg-white p-7 sm:p-9 border border-[#222B4A]/10 shadow-soft">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#346E3E]/15 text-[#346E3E] flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#251319]">
                  Message Received
                </h3>
                <p className="text-sm text-[#5C434A] max-w-md mx-auto">
                  Thank you for writing to The Bakehouse. Our Bandra atelier team will respond within 2 business hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[#251319]">
                  Send an Inquiry
                </h2>

                {error && (
                  <div className="p-3 rounded-xl bg-[#6B0F2B]/10 border border-[#6B0F2B]/20 text-xs text-[#6B0F2B]">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#251319] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ananya Sharma"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF8F4] border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#251319] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ananya@example.in"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF8F4] border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#251319] mb-1">
                      Mobile Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF8F4] border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#251319] mb-1">
                      Inquiry Topic
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF8F4] border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                    >
                      <option>Custom Wedding Cake Tasting</option>
                      <option>Corporate & Festive Hampers</option>
                      <option>Order Support & Delivery</option>
                      <option>General Inquiry</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#251319] mb-1">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your celebration date, guest count, or preferred flavours..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FBF8F4] border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] disabled:opacity-60 text-white text-sm font-medium shadow-soft transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
