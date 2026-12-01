import React, { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { FOTO_CAPA_PRINCIPAL, HERO_MESSAGE, SITE_TITLE } from '../data/familyConfig';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isChristmasDay: boolean;
  targetYear: number;
}

function getChristmasCountdown(): TimeLeft {
  const now = new Date();
  const year = now.getFullYear();
  const isDec25 = now.getMonth() === 11 && now.getDate() === 25;

  let targetYear = year;
  let target = new Date(year, 11, 25, 0, 0, 0, 0);
  if (now.getTime() >= target.getTime()) {
    targetYear = year + 1;
    target = new Date(targetYear, 11, 25, 0, 0, 0, 0);
  }

  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isChristmasDay: isDec25, targetYear };
}

interface CountdownHeroProps {
  guestName: string;
  totalGifts: number;
  reservedCount: number;
}

export const CountdownHero: React.FC<CountdownHeroProps> = ({
  guestName,
  totalGifts,
  reservedCount,
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getChristmasCountdown());

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(getChristmasCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section className="relative overflow-hidden bg-[#0E241C] text-[#FAF7F2]">
      <div className="absolute inset-0">
        <img
          src={FOTO_CAPA_PRINCIPAL}
          alt="Decoração acolhedora de Natal"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E241C]/85 via-[#0E241C]/80 to-[#0E241C]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[980px] px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wider uppercase text-[#E6C57F]">
              Olá, {guestName} · Meia-noite de 25 de dezembro de {timeLeft.targetYear}
            </p>
            <h1
              className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.1] tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              {SITE_TITLE}
            </h1>
            <p className="mt-4 max-w-2xl text-base sm:text-[17px] leading-relaxed text-[#F0EAE0]">
              {HERO_MESSAGE}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#presentes"
                className="min-h-[46px] inline-flex items-center justify-center rounded-xl bg-[#9E1B24] px-5 py-3 text-sm font-semibold text-white hover:bg-[#7F141C] transition-colors whitespace-nowrap"
              >
                Ver lista de presentes
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="rounded-2xl border border-white/15 bg-[#112A21]/90 backdrop-blur-md p-5 sm:p-7">
              <div className="flex items-center justify-between gap-2 text-xs text-[#D5CEBF]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#E6C57F]">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  {timeLeft.isChristmasDay
                    ? 'Hoje é dia 25 — Feliz Natal!'
                    : 'Contagem para o Natal'}
                </span>
                <span className="tabular-nums">
                  {reservedCount} de {totalGifts} reservados
                </span>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-3 text-center">
                {[
                  { label: 'Dias', value: String(timeLeft.days) },
                  { label: 'Horas', value: pad(timeLeft.hours) },
                  { label: 'Min', value: pad(timeLeft.minutes) },
                  { label: 'Seg', value: pad(timeLeft.seconds) },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl border border-white/10 bg-[#0A1B15]/85 py-3 sm:py-3.5 px-1.5"
                  >
                    <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                      {unit.value}
                    </div>
                    <div className="mt-1 text-[11px] uppercase tracking-wider text-[#B8B0A0]">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
