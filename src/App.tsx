import React, { useEffect, useState } from 'react';
import { Check, Copy, Music, Pause, Play, Snowflake, UserRound } from 'lucide-react';
import {
  ensureCanonicalWishlistPublic,
  joinCoBuyTransaction,
  leaveCoBuyTransaction,
  releaseGiftReservation,
  reserveGiftTransaction,
  subscribeCanonicalGifts,
} from './lib/wishlistService';
import { FESTIVE_TRACKS, festivePlayer } from './lib/festiveAudio';
import {
  CANONICAL_WISHLIST_ID,
  PIX_KEY,
  PRESENTES_DO_ERIQUINHO,
  SITE_TITLE,
} from './data/familyConfig';
import type { GiftItem } from './types';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { NameGateModal } from './components/NameGateModal';
import { CountdownHero } from './components/CountdownHero';
import { GiftCard, type ReserveActionMode } from './components/GiftCard';
import {
  DesktopPostcardRow,
  DesktopScatteredPostcards,
  MobilePostcardCluster,
} from './components/ScatteredPostcards';
import { ReserveSheet } from './components/ReserveSheet';

const GUEST_NAME_STORAGE_KEY = 'natal_eriquinho_guest_name';

const FALLBACK_GIFTS: GiftItem[] = PRESENTES_DO_ERIQUINHO.map((g) => ({
  id: g.id,
  wishlistId: CANONICAL_WISHLIST_ID,
  ownerId: 'eriquinho',
  isShared: true,
  title: g.title,
  category: g.category,
  priceBrl: g.priceBrl,
  buyUrl: g.buyUrl,
  imageUrl: g.imageUrl,
  notes: g.notes,
  deadlineDate: '2026-12-24',
  priority: g.priority,
  status: 'available',
  coBuyers: [],
  featured: g.featured,
  highlightCaption: g.highlightCaption,
}));

export default function App() {
  const [guestName, setGuestName] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return window.localStorage.getItem(GUEST_NAME_STORAGE_KEY) || '';
  });
  const [editingName, setEditingName] = useState(false);

  const [gifts, setGifts] = useState<GiftItem[]>(FALLBACK_GIFTS);
  const [loadingGifts, setLoadingGifts] = useState(true);

  // Snowfall & Festive Audio
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.35);

  // Reservation / Co-Buy confirmation sheet
  const [sheetState, setSheetState] = useState<{
    gift: GiftItem | null;
    mode: ReserveActionMode;
  }>({ gift: null, mode: 'reserve' });
  const [toast, setToast] = useState<string | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(PIX_KEY);
    } catch {
      const el = document.createElement('textarea');
      el.value = PIX_KEY;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedPix(true);
    showToast(`Chave PIX (${PIX_KEY}) copiada!`);
    window.setTimeout(() => setCopiedPix(false), 2500);
  };

  useEffect(() => {
    let unsub: (() => void) | undefined;

    async function initSharedWishlist() {
      try {
        await ensureCanonicalWishlistPublic();
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingGifts(false);
      }

      unsub = subscribeCanonicalGifts((items) => {
        if (items.length > 0) {
          setGifts(items);
        }
        setLoadingGifts(false);
      });
    }

    void initSharedWishlist();

    return () => {
      if (unsub) unsub();
    };
  }, []);

  useEffect(() => {
    return () => festivePlayer.stop();
  }, []);

  const handleEnterWithName = (name: string) => {
    window.localStorage.setItem(GUEST_NAME_STORAGE_KEY, name);
    setGuestName(name);
    setEditingName(false);
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      festivePlayer.stop();
      setMusicPlaying(false);
    } else {
      festivePlayer.setVolume(volume);
      festivePlayer.start(trackIndex);
      setMusicPlaying(true);
    }
  };

  const handleTrackChange = (idx: number) => {
    setTrackIndex(idx);
    festivePlayer.setTrack(idx);
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    festivePlayer.setVolume(val);
  };

  const handleConfirmSheetAction = async (
    gift: GiftItem,
    mode: ReserveActionMode,
    giverName: string
  ) => {
    if (mode === 'reserve') {
      await reserveGiftTransaction(gift.id, giverName);
      showToast(`"${gift.title}" reservado por ${giverName}!`);
    } else if (mode === 'release') {
      await releaseGiftReservation(gift.id);
      showToast(`Reserva de "${gift.title}" liberada.`);
    } else if (mode === 'join_cobuy') {
      await joinCoBuyTransaction(gift.id, giverName);
      showToast(`${giverName} entrou na compra de "${gift.title}"!`);
    } else if (mode === 'leave_cobuy') {
      await leaveCoBuyTransaction(gift.id, giverName);
      showToast(`${giverName} saiu da compra de "${gift.title}".`);
    }
  };

  if (!guestName || editingName) {
    return (
      <>
        <SnowfallCanvas enabled={snowEnabled} />
        <NameGateModal initialName={guestName} onEnter={handleEnterWithName} />
      </>
    );
  }

  const reservedCount = gifts.filter(
    (g) => g.status === 'reserved' || (Array.isArray(g.coBuyers) && g.coBuyers.length > 0)
  ).length;
  const featuredGifts = gifts.filter((g) => g.featured);
  const regularGifts = gifts.filter((g) => !g.featured);

  return (
    <div className="min-h-screen relative flex flex-col bg-[#0E241C] text-[#FAF7F2] overflow-x-hidden">
      <SnowfallCanvas enabled={snowEnabled} />
      <DesktopScatteredPostcards />

      {/* Compact Responsive Header */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#0E241C]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[980px] px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          <a
            href="#topo"
            className="font-display text-base sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {SITE_TITLE}
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D5CEBF]">
            <a
              href="#presentes"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Presentes
            </a>
            <a
              href="#pix"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              PIX
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setEditingName(true)}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#143328] px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#1B4234] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserRound className="w-4 h-4 text-[#E6C57F] shrink-0" />
            <span className="truncate max-w-[105px] sm:max-w-[160px]">{guestName}</span>
            <span className="text-[#D5CEBF] hidden sm:inline">· Trocar</span>
          </button>
        </div>
      </header>

      <main id="topo" className="relative z-10 flex-1">
        <CountdownHero
          guestName={guestName}
          totalGifts={gifts.length}
          reservedCount={reservedCount}
        />

        {/* Mobile-Friendly Festive Audio & Snow Controls */}
        <section className="border-y border-white/10 bg-[#132E24]/90">
          <div className="mx-auto max-w-[980px] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0A1B15] px-3 py-1.5">
                <button
                  type="button"
                  onClick={toggleMusic}
                  className="min-h-[36px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#E6C57F] hover:text-[#F4D99B] whitespace-nowrap cursor-pointer"
                >
                  {musicPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {musicPlaying ? 'Pausar' : 'Tocar Natal'}
                </button>
                <span className="text-white/20" aria-hidden="true">
                  |
                </span>
                <Music className="w-3.5 h-3.5 text-[#D5CEBF] shrink-0" />
                <select
                  value={trackIndex}
                  onChange={(e) => handleTrackChange(Number(e.target.value))}
                  aria-label="Selecionar música natalina"
                  className="bg-transparent text-xs sm:text-sm text-white focus:outline-none max-w-[155px] truncate"
                >
                  {FESTIVE_TRACKS.map((t, i) => (
                    <option key={t.id} value={i} className="bg-[#0E241C] text-white">
                      {t.title}
                    </option>
                  ))}
                </select>
                <input
                  type="range"
                  min="0.05"
                  max="0.8"
                  step="0.05"
                  value={volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Volume da trilha sonora"
                  className="hidden md:block w-16 accent-[#9E1B24]"
                />
              </div>

              <button
                type="button"
                onClick={() => setSnowEnabled((prev) => !prev)}
                className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  snowEnabled
                    ? 'border-[#9E1B24] bg-[#9E1B24] text-white'
                    : 'border-white/20 bg-[#0A1B15] text-[#D5CEBF]'
                }`}
              >
                <Snowflake className="w-4 h-4" />
                {snowEnabled ? 'Neve' : 'Sem neve'}
              </button>
            </div>
          </div>
        </section>

        <MobilePostcardCluster indices={[0, 1, 2]} />

        <DesktopPostcardRow indices={[10, 11, 12, 13, 14]} className="pt-8 pb-2" />

        <MobilePostcardCluster indices={[3, 4, 5]} />

        {/* Unified 2-Column Mobile Gift Grid */}
        <section id="presentes" className="mx-auto max-w-[980px] px-3 sm:px-6 py-5 sm:py-10">
          <div className="px-1 sm:px-0">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E6C57F]">
              Lista oficial · {gifts.length} presentes
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-white">
              Lista de Presentes do Eriquinho
            </h2>
            <p className="mt-1.5 text-sm text-[#D5CEBF]">
              Reserve um presente inteiro ou escolha{' '}
              <strong className="text-white">Ajudar a comprar</strong> para dividir com outros
              familiares.
            </p>
          </div>

          {loadingGifts ? (
            <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-72 sm:h-96 rounded-xl sm:rounded-2xl border border-[#476B9E]/35 bg-[#102542]/70 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="mt-6">
              {/* Desktop 3-column continuous grid (sorted cheapest -> most expensive) */}
              <div className="hidden xl:grid xl:grid-cols-3 gap-6">
                {regularGifts.map((gift) => (
                  <GiftCard
                    key={gift.id}
                    gift={gift}
                    guestName={guestName}
                    onActionClick={(g, mode) => setSheetState({ gift: g, mode })}
                  />
                ))}
              </div>

              {/* Mobile & Tablet 2-column balanced rows with scattered postcards */}
              <div className="xl:hidden">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
                  {regularGifts.slice(0, 4).map((gift) => (
                    <GiftCard
                      key={gift.id}
                      gift={gift}
                      guestName={guestName}
                      onActionClick={(g, mode) => setSheetState({ gift: g, mode })}
                    />
                  ))}
                </div>

                <MobilePostcardCluster indices={[6, 7, 8]} />

                {regularGifts.length > 4 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
                    {regularGifts.slice(4, 6).map((gift) => (
                      <GiftCard
                        key={gift.id}
                        gift={gift}
                        guestName={guestName}
                        onActionClick={(g, mode) => setSheetState({ gift: g, mode })}
                      />
                    ))}
                  </div>
                )}

                <MobilePostcardCluster indices={[9, 10, 11]} />

                {regularGifts.length > 6 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
                    {regularGifts.slice(6).map((gift) => (
                      <GiftCard
                        key={gift.id}
                        gift={gift}
                        guestName={guestName}
                        onActionClick={(g, mode) => setSheetState({ gift: g, mode })}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Featured PlayStation 5 (highest price at the end of ascending order) */}
              {featuredGifts.length > 0 && (
                <div className="mt-8 sm:mt-10">
                  {featuredGifts.map((gift) => (
                    <GiftCard
                      key={gift.id}
                      gift={gift}
                      guestName={guestName}
                      onActionClick={(g, mode) => setSheetState({ gift: g, mode })}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PIX Contribution Section */}
          <div
            id="pix"
            className="mt-6 sm:mt-8 rounded-2xl border border-[#E6C57F]/45 bg-[#132E24] p-5 sm:p-7 shadow-lg shadow-black/25"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#E6C57F]">
                  Contribuição via PIX
                </p>
                <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
                  Quer ajudar com qualquer valor pelo PIX?
                </h3>
                <p className="mt-1.5 text-sm text-[#D5CEBF] max-w-xl">
                  Se preferir mandar sua ajuda direto pelo PIX (para o PlayStation ou para rachar
                  algum presente), use a chave CPF abaixo:
                </p>
              </div>

              <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
                <div className="rounded-xl border border-white/15 bg-[#0A1B15] px-4 py-3 text-center sm:text-right">
                  <span className="block text-[11px] uppercase tracking-wider text-[#B8B0A0]">
                    Chave PIX (CPF)
                  </span>
                  <span className="font-mono text-lg sm:text-xl font-bold text-[#F9E2A8] tracking-wide select-all">
                    {PIX_KEY}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyPix}
                  className="min-h-[46px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E1B24] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7F141C] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
                >
                  {copiedPix ? (
                    <>
                      <Check className="w-4 h-4 text-[#E6C57F]" />
                      Chave PIX copiada!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copiar chave PIX
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        <MobilePostcardCluster indices={[12, 13, 14, 15]} />
        <MobilePostcardCluster indices={[16, 17, 18, 19]} className="pb-8" />

        <DesktopPostcardRow indices={[15, 16, 17, 18, 19]} className="pt-2 pb-12" />
      </main>

      <footer className="relative z-10 border-t border-white/15 bg-[#091913] text-[#D5CEBF] py-8 px-4 sm:px-6">
        <div className="mx-auto max-w-[980px] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-center sm:text-left">
          <span className="font-display text-base font-semibold text-white">{SITE_TITLE}</span>
          <span>Contagem regressiva até a meia-noite de 25 de dezembro · Feliz Natal!</span>
        </div>
      </footer>

      <ReserveSheet
        gift={sheetState.gift}
        mode={sheetState.mode}
        guestName={guestName}
        onClose={() => setSheetState({ gift: null, mode: 'reserve' })}
        onConfirm={handleConfirmSheetAction}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 z-50 rounded-xl bg-[#9E1B24] text-white px-4 py-3 text-sm font-medium shadow-lg border border-white/20 sm:max-w-sm text-center sm:text-left"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
