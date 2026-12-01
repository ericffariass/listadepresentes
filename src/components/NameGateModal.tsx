import React, { useState } from 'react';
import { ArrowRight, Gift } from 'lucide-react';
import { FOTO_CAPA_PRINCIPAL, SITE_TITLE } from '../data/familyConfig';

interface NameGateModalProps {
  initialName?: string;
  onEnter: (name: string) => void;
}

export const NameGateModal: React.FC<NameGateModalProps> = ({ initialName = '', onEnter }) => {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Digite seu nome (pelo menos 2 letras) para continuar.');
      return;
    }
    onEnter(trimmed);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#0E241C] px-4 py-10 overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={FOTO_CAPA_PRINCIPAL}
          alt="Fundo natalino acolhedor"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E241C]/85 via-[#0E241C]/80 to-[#0E241C]/95" />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/15 bg-[#FAF7F2] p-7 sm:p-9 shadow-2xl">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#9E1B24]/10 text-[#9E1B24]">
          <Gift className="w-6 h-6" />
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#9E1B24]">
          Bem-vindo(a) à nossa celebração
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0E241C]">
          {SITE_TITLE}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#625D54]">
          Antes de entrar, digite seu nome abaixo. Assim, quando você reservar algum presente,
          aparecerá para toda a família como <strong>“Reservado por seu nome”</strong>.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="guest-name-input" className="block text-sm font-medium text-[#1A1917]">
              Seu nome
            </label>
            <input
              id="guest-name-input"
              type="text"
              autoFocus
              autoComplete="name"
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ex.: Ingrid"
              className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#D8D0C1] bg-white px-4 py-3 text-base text-[#1A1917] placeholder:text-[#9A9386] focus:outline-none focus:ring-2 focus:ring-[#9E1B24]/30"
            />
            {error && <p className="mt-2 text-xs font-medium text-[#9E1B24]">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E1B24] px-5 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-[#7F141C] active:scale-[0.99] transition-all cursor-pointer"
          >
            Entrar na lista
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
