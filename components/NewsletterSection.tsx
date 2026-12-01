'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubmitted(true);
  };

  return (
    <section className="bg-[#000731] text-[#FAF8F5] py-20 px-6 border-t border-white/10 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(184,151,108,0.15),transparent_50%)] pointer-events-none" />
      
      <div className="max-w-[760px] mx-auto text-center relative z-10">
        <span className="text-[0.72rem] tracking-[0.24em] uppercase text-[#B8976C] font-semibold block mb-3">
          The Maison Privilege
        </span>
        <h2 className="font-serif text-3xl md:text-4xl text-white font-medium mb-4">
          Receive Private Dossiers &amp; Invitations
        </h2>
        <p className="text-[#FAF8F5]/70 text-sm md:text-base font-light max-w-[580px] mx-auto mb-8 leading-relaxed">
          Subscribers receive early access to seasonal botanical micro-batches, formulation previews, and private masterclasses conducted by our Paris laboratory team.
        </p>

        {submitted ? (
          <div className="flex items-center justify-center gap-3 bg-white/10 border border-[#B8976C] text-[#FAF8F5] p-4 rounded max-w-[500px] mx-auto animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-[#B8976C]" />
            <span className="text-sm font-light">
              Bienvenue. Your private welcome dossier and 15% VIP key has been dispatched.
            </span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row items-stretch justify-center gap-3 max-w-[520px] mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="flex-1 bg-white/5 border border-white/20 focus:border-[#B8976C] px-5 py-3.5 text-sm text-white placeholder-white/40 focus:outline-none transition-colors rounded-sm"
            />
            <button
              type="submit"
              className="bg-[#B8976C] text-[#000731] hover:bg-[#c9a77b] px-6 py-3.5 text-xs uppercase tracking-[0.14em] font-bold transition-all flex items-center justify-center gap-2 rounded-sm"
            >
              <span>Join Atelier</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <p className="text-[0.7rem] text-white/40 mt-4 font-light">
          We honor your privacy. Unsubscribe at any moment with a single click.
        </p>
      </div>
    </section>
  );
}
