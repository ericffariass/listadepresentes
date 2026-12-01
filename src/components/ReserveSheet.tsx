import React, { useState } from 'react';
import { CheckCircle2, Unlock, Users, X } from 'lucide-react';
import type { GiftItem } from '../types';
import type { ReserveActionMode } from './GiftCard';

interface ReserveSheetProps {
  gift: GiftItem | null;
  mode: ReserveActionMode;
  guestName: string;
  onClose: () => void;
  onConfirm: (gift: GiftItem, mode: ReserveActionMode, giverName: string) => Promise<void>;
}

const COPY_BY_MODE: Record<
  ReserveActionMode,
  {
    kicker: string;
    cta: string;
    describe: (name: string, coBuyers: string[]) => string;
  }
> = {
  reserve: {
    kicker: 'Confirmar reserva',
    cta: 'Confirmar reserva',
    describe: (name) =>
      `Este presente ficará marcado como "Reservado por ${name}" para ninguém comprar repetido.`,
  },
  release: {
    kicker: 'Liberar presente',
    cta: 'Confirmar liberação',
    describe: (name) =>
      `Deseja remover a reserva de ${name} para que outro familiar possa escolher este presente?`,
  },
  join_cobuy: {
    kicker: 'Participar da compra',
    cta: 'Confirmar participação',
    describe: (name, coBuyers) =>
      coBuyers.length > 0
        ? `Seu nome (${name}) será adicionado junto com ${coBuyers.join(', ')} para comprarem juntos.`
        : `Seu nome (${name}) aparecerá neste presente para que outros familiares também possam se juntar na compra.`,
  },
  leave_cobuy: {
    kicker: 'Sair da compra conjunta',
    cta: 'Confirmar saída',
    describe: (name) =>
      `Deseja remover o nome "${name}" da lista de quem está ajudando a comprar este presente?`,
  },
};

export const ReserveSheet: React.FC<ReserveSheetProps> = ({
  gift,
  mode,
  guestName,
  onClose,
  onConfirm,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!gift) return null;

  const copy = COPY_BY_MODE[mode];
  const coBuyers = Array.isArray(gift.coBuyers) ? gift.coBuyers : [];

  const handleConfirm = async () => {
    setLoading(true);
    setError('');
    try {
      await onConfirm(gift, mode, guestName);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar sua escolha agora. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs sm:p-4">
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#E4DDD0] p-6 pb-8 sm:p-7 shadow-2xl">
        <div className="w-10 h-1.5 bg-[#D8D0C1] rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#9E1B24]">
              {copy.kicker}
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold text-[#1A1917]">
              {gift.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#625D54] hover:bg-[#F2ECE1] cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#625D54] leading-relaxed">
          {copy.describe(guestName, coBuyers)}
        </p>

        {error && (
          <p className="mt-3 rounded-xl bg-[#9E1B24]/10 p-3 text-xs font-medium text-[#9E1B24]">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] flex-1 rounded-xl border border-[#D8D0C1] px-4 py-3 text-sm font-medium text-[#1A1917] hover:bg-[#FAF7F2] cursor-pointer"
          >
            Voltar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer ${
              mode === 'join_cobuy'
                ? 'bg-[#0E241C] hover:bg-[#163328]'
                : 'bg-[#9E1B24] hover:bg-[#7F141C]'
            }`}
          >
            {mode === 'join_cobuy' ? (
              <Users className="w-4 h-4" />
            ) : mode === 'release' || mode === 'leave_cobuy' ? (
              <Unlock className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            {loading ? 'Salvando...' : copy.cta}
          </button>
        </div>
      </div>
    </div>
  );
};
