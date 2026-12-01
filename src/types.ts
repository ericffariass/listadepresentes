export type GiftCategory =
  | 'Casa'
  | 'Tech'
  | 'Moda'
  | 'Livros'
  | 'Beleza'
  | 'Gastronomia'
  | 'Lazer'
  | 'Outro';

export type GiftPriority = 'alta' | 'media' | 'baixa';

export type GiftStatus = 'available' | 'reserved';

export interface Wishlist {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  description: string;
  purchaseDeadline: string;
  isShared: boolean;
  participantUids: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GiftItem {
  id: string;
  wishlistId: string;
  ownerId: string;
  isShared: boolean;
  title: string;
  category: GiftCategory;
  priceBrl: number;
  buyUrl: string;
  imageUrl: string;
  notes: string;
  deadlineDate: string;
  priority: GiftPriority;
  status: GiftStatus;
  reservedByUid?: string | null;
  reservedByName?: string | null;
  reservedAt?: unknown;
  coBuyers: string[];
  featured?: boolean;
  highlightCaption?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
