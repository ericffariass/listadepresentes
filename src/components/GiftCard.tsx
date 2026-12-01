import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Gift, Lock, Sparkles, Unlock, Users } from 'lucide-react';
import type { GiftItem } from '../types';

export type ReserveActionMode = 'reserve' | 'release' | 'join_cobuy' | 'leave_cobuy';

interface GiftCardProps {
  gift: GiftItem;
  guestName: string;
  onActionClick: (gift: GiftItem, mode: ReserveActionMode) => void;
}

function formatPriceBrl(val: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(val || 0);
}

export const GiftCard: React.FC<GiftCardProps> = ({ gift, guestName, onActionClick }) => {
  const [imgError, setImgError] = useState(false);
  const isReserved = gift.status === 'reserved';
  const coBuyers = Array.isArray(gift.coBuyers) ? gift.coBuyers : [];
  const normalizedGuest = guestName.trim().toLowerCase();

  const reservedByCurrentGuest = Boolean(
    isReserved &&
      gift.reservedByName &&
      gift.reservedByName.trim().toLowerCase() === normalizedGuest
  );

  const joinedCoBuy = coBuyers.some((n) => n.trim().toLowerCase() === normalizedGuest);

  if (gift.featured) {
    return (
      <article className="mb-6 sm:mb-8 rounded-2xl border-2 border-[#E6C57F] bg-gradient-to-br from-[#143056] via-[#102542] to-[#0A192E] text-white overflow-hidden shadow-xl shadow-black/40">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 relative aspect-[4/3] md:aspect-auto md:min-h-[280px] bg-white overflow-hidden">
            {gift.imageUrl && !imgError ? (
              <img
                src={gift.imageUrl}
                alt={gift.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-contain p-3 sm:p-5"
              />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center bg-[#102542] text-white p-5 text-center">
                <Gift className="w-10 h-10 text-[#E6C57F] mb-2" strokeWidth={1.5} />
                <span className="font-display text-sm font-medium">{gift.title}</span>
              </div>
            )}

            <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0A192E] border border-[#E6C57F]/70 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E6C57F] shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              Destaque especial
            </div>

            {isReserved && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-4 py-3 text-white flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0 text-[#E6C57F]" />
                <span className="text-xs sm:text-sm font-semibold truncate">
                  Reservado por {gift.reservedByName || 'Familiar'}
                </span>
              </div>
            )}

            {!isReserved && coBuyers.length > 0 && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A192E]/95 via-[#0A192E]/80 to-transparent px-4 py-3 text-white flex items-center gap-2">
                <Users className="w-4 h-4 shrink-0 text-[#E6C57F]" />
                <span className="text-xs sm:text-sm font-semibold truncate">
                  Ajudando juntos: {coBuyers.join(', ')}
                </span>
              </div>
            )}
          </div>

          <div className="md:col-span-7 p-4 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#F9E2A8]">
                  Presente dos Sonhos · {gift.category}
                </span>
                <span className="font-mono text-lg sm:text-xl font-bold text-[#F9E2A8] tabular-nums">
                  {gift.priceBrl > 0 ? formatPriceBrl(gift.priceBrl) : 'Valor livre'}
                </span>
              </div>

              <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                {gift.title}
              </h3>

              {gift.highlightCaption && (
                <div className="mt-3.5 rounded-xl border-l-4 border-[#E6C57F] bg-[#FAF7F2] px-4 py-3 text-[#1A1917] shadow-sm">
                  <p className="text-xs sm:text-sm font-extrabold leading-relaxed tracking-wide text-[#9E1B24]">
                    {gift.highlightCaption}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              {gift.buyUrl && (
                <a
                  href={gift.buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] sm:flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-[#0A192E] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#071222] transition-colors whitespace-nowrap"
                >
                  Ver loja
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              )}

              {isReserved ? (
                reservedByCurrentGuest ? (
                  <button
                    type="button"
                    onClick={() => onActionClick(gift, 'release')}
                    className="min-h-[44px] sm:flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF7F2] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#102542] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Unlock className="w-4 h-4 shrink-0" />
                    Liberar
                  </button>
                ) : (
                  <div className="min-h-[44px] sm:flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-[#0A192E] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#CBD8EC]">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span className="truncate">{gift.reservedByName || 'Reservado'}</span>
                  </div>
                )
              ) : coBuyers.length > 0 ? (
                joinedCoBuy ? (
                  <button
                    type="button"
                    onClick={() => onActionClick(gift, 'leave_cobuy')}
                    className="min-h-[44px] sm:flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/30 bg-[#0A192E] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#071222] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Sair da compra
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onActionClick(gift, 'join_cobuy')}
                    className="min-h-[44px] sm:flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E6C57F]/60 bg-[#9E1B24] px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#7F141C] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Users className="w-4 h-4 shrink-0" />
                    Ajudar também
                  </button>
                )
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onActionClick(gift, 'join_cobuy')}
                    className="min-h-[44px] sm:flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E6C57F]/60 bg-[#9E1B24] px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#7F141C] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Users className="w-4 h-4 shrink-0" />
                    Ajudar a comprar
                  </button>

                  <button
                    type="button"
                    onClick={() => onActionClick(gift, 'reserve')}
                    className="min-h-[44px] sm:flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF7F2] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#102542] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Reservar inteiro
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col justify-between rounded-xl sm:rounded-2xl border border-[#476B9E]/45 bg-[#102542] text-white overflow-hidden shadow-lg shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl">
      <div>
        <div className="relative aspect-[4/3] w-full bg-white overflow-hidden">
          {gift.imageUrl && !imgError ? (
            <img
              src={gift.imageUrl}
              alt={gift.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-contain p-2 sm:p-3 transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#143056] to-[#0A192E] text-[#DCE6F5] p-3 sm:p-5 text-center">
              <Gift className="w-7 h-7 sm:w-9 sm:h-9 text-[#E6C57F] mb-1.5" strokeWidth={1.5} />
              <span className="font-display text-xs sm:text-sm font-medium text-white line-clamp-2">
                {gift.title}
              </span>
            </div>
          )}

          {isReserved && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-2.5 sm:px-4 py-2 sm:py-3 text-white flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0 text-[#E6C57F]" />
              <span className="text-[11px] sm:text-xs font-medium truncate">
                Reservado por {gift.reservedByName || 'Familiar'}
              </span>
            </div>
          )}

          {!isReserved && coBuyers.length > 0 && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A192E]/95 via-[#0A192E]/75 to-transparent px-2.5 sm:px-4 py-2 sm:py-3 text-white flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 shrink-0 text-[#E6C57F]" />
              <span className="text-[11px] sm:text-xs font-medium truncate">
                Ajudando: {coBuyers.join(', ')}
              </span>
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#C6D5EA]">
            <span className="hidden sm:inline font-medium text-[#DCE6F5]">{gift.category}</span>
            <span className="font-mono text-xs sm:text-sm font-semibold text-[#F9E2A8] tabular-nums">
              {gift.priceBrl > 0 ? formatPriceBrl(gift.priceBrl) : 'Valor livre'}
            </span>
          </div>

          <h3 className="mt-1 sm:mt-1.5 font-display text-sm sm:text-lg font-semibold text-white leading-snug line-clamp-2">
            {gift.title}
          </h3>
        </div>
      </div>

      <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 flex flex-col gap-2">
        {gift.buyUrl && (
          <a
            href={gift.buyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] sm:min-h-[42px] w-full inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl border border-white/20 bg-[#0A192E] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#071222] transition-colors whitespace-nowrap"
          >
            Ver loja
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        )}

        {isReserved ? (
          reservedByCurrentGuest ? (
            <button
              type="button"
              onClick={() => onActionClick(gift, 'release')}
              className="min-h-[40px] sm:min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl bg-[#FAF7F2] px-2.5 py-2 text-xs font-semibold text-[#102542] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Unlock className="w-3.5 h-3.5 shrink-0" />
              Liberar
            </button>
          ) : (
            <div className="min-h-[40px] sm:min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl border border-white/15 bg-[#0A192E] px-2.5 py-2 text-[11px] sm:text-xs font-medium text-[#C6D5EA]">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{gift.reservedByName || 'Reservado'}</span>
            </div>
          )
        ) : coBuyers.length > 0 ? (
          joinedCoBuy ? (
            <button
              type="button"
              onClick={() => onActionClick(gift, 'leave_cobuy')}
              className="min-h-[40px] sm:min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl border border-white/25 bg-[#0A192E] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#071222] transition-colors cursor-pointer whitespace-nowrap"
            >
              Sair da compra
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onActionClick(gift, 'join_cobuy')}
              className="min-h-[40px] sm:min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl border border-white/20 bg-[#9E1B24] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#7F141C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              Ajudar também
            </button>
          )
        ) : (
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => onActionClick(gift, 'reserve')}
              className="min-h-[40px] sm:min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl bg-[#FAF7F2] px-2.5 py-2 text-xs font-bold text-[#102542] hover:bg-white active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Reservar
            </button>

            <button
              type="button"
              onClick={() => onActionClick(gift, 'join_cobuy')}
              className="min-h-[38px] sm:min-h-[42px] w-full inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl border border-white/20 bg-[#9E1B24] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#7F141C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              Ajudar a comprar
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
