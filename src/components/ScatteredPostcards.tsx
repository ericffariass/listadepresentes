import React from 'react';
import { FOTOS_DA_FAMILIA, type FamilyPhotoSlot } from '../data/familyConfig';

const TAPE_STYLES: Record<FamilyPhotoSlot['estiloFita'], string> = {
  vermelha: 'bg-[#9E1B24]/80',
  verde: 'bg-[#184534]/80',
  dourada: 'bg-[#C99A3B]/85',
};

// 10 outer-gutter slots for desktop xl+ (5 left, 5 right) spaced cleanly down the full page
const DESKTOP_GUTTER_SLOTS: Array<{ index: number; posClass: string }> = [
  { index: 0, posClass: 'top-[76px] left-3 2xl:left-7' },
  { index: 1, posClass: 'top-[130px] right-3 2xl:right-7' },
  { index: 2, posClass: 'top-[360px] left-2 2xl:left-6' },
  { index: 3, posClass: 'top-[420px] right-2 2xl:right-6' },
  { index: 4, posClass: 'top-[690px] left-3 2xl:left-7' },
  { index: 5, posClass: 'top-[750px] right-3 2xl:right-7' },
  { index: 6, posClass: 'top-[1040px] left-2 2xl:left-6' },
  { index: 7, posClass: 'top-[1100px] right-2 2xl:right-6' },
  { index: 8, posClass: 'bottom-[140px] left-3 2xl:left-7' },
  { index: 9, posClass: 'bottom-[95px] right-3 2xl:right-7' },
];

const DecorativePostcardArt: React.FC<{ variant: number }> = ({ variant }) => {
  const palettes = [
    { bg: '#133126', hill: '#FAF7F2', tree: '#1F4D3A', accent: '#C83E46', gold: '#E6C57F' },
    { bg: '#6E141B', hill: '#FAF7F2', tree: '#0E241C', accent: '#E6C57F', gold: '#F5E4B8' },
    { bg: '#1D3E30', hill: '#F4EDE0', tree: '#0C2119', accent: '#B8862D', gold: '#E6C57F' },
    { bg: '#4E1824', hill: '#FAF7F2', tree: '#193C2D', accent: '#E6C57F', gold: '#F2D58F' },
  ];
  const p = palettes[variant % palettes.length];

  return (
    <svg
      viewBox="0 0 180 220"
      className="h-full w-full block"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="180" height="220" fill={p.bg} />
      <circle cx="32" cy="36" r="2.2" fill={p.gold} opacity="0.9" />
      <circle cx="144" cy="28" r="1.8" fill={p.gold} opacity="0.85" />
      <circle cx="64" cy="24" r="1.4" fill="#FFFFFF" opacity="0.65" />
      <circle cx="118" cy="52" r="2" fill="#FFFFFF" opacity="0.7" />
      <circle cx="28" cy="78" r="1.5" fill="#FFFFFF" opacity="0.55" />
      <circle cx="152" cy="84" r="1.6" fill={p.gold} opacity="0.75" />

      <path
        d="M90 36 L94 47 L106 47 L96 54 L100 65 L90 58 L80 65 L84 54 L74 47 L86 47 Z"
        fill={p.gold}
      />

      <polygon points="90,62 52,118 128,118" fill={p.tree} />
      <polygon points="90,88 42,150 138,150" fill={p.tree} />
      <polygon points="90,116 32,182 148,182" fill={p.tree} />

      <circle cx="80" cy="108" r="4.5" fill={p.accent} />
      <circle cx="104" cy="134" r="4.5" fill={p.gold} />
      <circle cx="68" cy="158" r="4.5" fill={p.accent} />
      <circle cx="112" cy="164" r="4.5" fill={p.gold} />

      <path d="M0 184 Q45 170 90 182 T180 176 L180 220 L0 220 Z" fill={p.hill} />

      <ellipse cx="32" cy="196" rx="10" ry="5" transform="rotate(-22 32 196)" fill={p.tree} />
      <ellipse cx="44" cy="200" rx="10" ry="5" transform="rotate(20 44 200)" fill={p.tree} />
      <circle cx="38" cy="198" r="4" fill="#9E1B24" />
      <circle cx="43" cy="194" r="3.5" fill="#9E1B24" />
    </svg>
  );
};

interface PostcardFrameProps {
  slot: FamilyPhotoSlot;
  index: number;
  className?: string;
}

export const PostcardFrame: React.FC<PostcardFrameProps> = ({ slot, index, className = '' }) => {
  const tapeClass = TAPE_STYLES[slot.estiloFita];

  return (
    <div
      className={`${slot.rotacao} drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)] ${className}`}
    >
      {/* Translucent festive masking tape */}
      <div className={`mx-auto -mb-2 h-3 w-10 sm:w-12 rounded-[2px] ${tapeClass} rotate-2 shadow-xs`} />

      {/* Decorated postcard airmail striped border (always preserved) */}
      <div
        className="rounded-xl p-[4px] sm:p-[6px] shadow-md"
        style={{
          backgroundImage:
            'repeating-linear-gradient(135deg, #9E1B24 0px, #9E1B24 7px, #FAF7F2 7px, #FAF7F2 13px, #164432 13px, #164432 20px, #FAF7F2 20px, #FAF7F2 26px)',
        }}
      >
        {/* Inner cream postcard frame with decorative postage stamp (no text) */}
        <div className="relative rounded-lg bg-[#FDFBF6] p-1.5 pt-5 sm:p-2 sm:pt-6">
          <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 h-4 w-3.5 sm:h-5 sm:w-4 rounded-[2px] border border-dashed border-[#B8862D] bg-[#FAF7F2] flex items-center justify-center">
            <svg viewBox="0 0 16 16" className="w-2.5 h-2.5 sm:w-3 sm:h-3">
              <path
                d="M8 2 L9.6 6 L13.8 6 L10.4 8.6 L11.7 12.6 L8 10.2 L4.3 12.6 L5.6 8.6 L2.2 6 L6.4 6 Z"
                fill="#9E1B24"
              />
            </svg>
          </div>

          {/* Inner photo window — only this inner part changes when a photo URL is added */}
          <div className="aspect-[3/4] w-full overflow-hidden rounded-md bg-[#EFE7D6]">
            {slot.imagemUrl ? (
              <img
                src={slot.imagemUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <DecorativePostcardArt variant={index} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const DesktopScatteredPostcards: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden xl:block absolute inset-0 z-20 overflow-hidden"
    >
      {DESKTOP_GUTTER_SLOTS.map(({ index, posClass }) => {
        const slot = FOTOS_DA_FAMILIA[index];
        if (!slot) return null;
        return (
          <div key={slot.slotName} className={`absolute ${posClass} w-[132px] 2xl:w-[152px]`}>
            <PostcardFrame slot={slot} index={index} />
          </div>
        );
      })}
    </div>
  );
};

interface DesktopPostcardRowProps {
  indices: number[];
  className?: string;
}

export const DesktopPostcardRow: React.FC<DesktopPostcardRowProps> = ({
  indices,
  className = '',
}) => {
  const slots = indices
    .map((idx) => ({ idx, slot: FOTOS_DA_FAMILIA[idx] }))
    .filter((item): item is { idx: number; slot: FamilyPhotoSlot } => Boolean(item.slot));

  if (slots.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className={`hidden xl:flex items-start justify-between gap-5 max-w-[980px] mx-auto px-6 ${className}`}
    >
      {slots.map(({ idx, slot }, pos) => (
        <PostcardFrame
          key={slot.slotName}
          slot={slot}
          index={idx}
          className={`w-[144px] shrink-0 ${pos % 2 === 1 ? 'mt-5' : ''}`}
        />
      ))}
    </div>
  );
};

interface MobilePostcardClusterProps {
  indices: number[];
  overlapHero?: boolean;
  className?: string;
}

export const MobilePostcardCluster: React.FC<MobilePostcardClusterProps> = ({
  indices,
  overlapHero = false,
  className = '',
}) => {
  const slots = indices
    .map((idx) => ({ idx, slot: FOTOS_DA_FAMILIA[idx] }))
    .filter((item): item is { idx: number; slot: FamilyPhotoSlot } => Boolean(item.slot));

  if (slots.length === 0) return null;

  if (slots.length === 4) {
    return (
      <div
        aria-hidden="true"
        className={`xl:hidden grid grid-cols-2 sm:flex sm:items-start sm:justify-between gap-4 sm:gap-5 max-w-[740px] mx-auto px-5 py-5 justify-items-center ${className}`}
      >
        {slots.map(({ idx, slot }, pos) => (
          <PostcardFrame
            key={slot.slotName}
            slot={slot}
            index={idx}
            className={`w-[126px] sm:w-[144px] ${pos % 2 === 1 ? 'mt-4' : ''}`}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`xl:hidden flex items-start justify-center gap-3 sm:gap-6 max-w-[740px] mx-auto px-3 sm:px-6 ${
        overlapHero ? '-mt-6 relative z-20 pb-2' : 'py-5'
      } ${className}`}
    >
      {slots.map(({ idx, slot }, pos) => (
        <PostcardFrame
          key={slot.slotName}
          slot={slot}
          index={idx}
          className={`${
            slots.length === 2
              ? 'w-[134px] sm:w-[158px]'
              : 'w-[98px] sm:w-[138px]'
          } shrink-0 ${pos === 1 ? 'mt-4' : pos === 2 ? 'mt-1' : ''}`}
        />
      ))}
    </div>
  );
};
