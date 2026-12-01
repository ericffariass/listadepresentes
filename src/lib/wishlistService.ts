import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import {
  CANONICAL_WISHLIST_ID,
  HERO_MESSAGE,
  PRESENTES_DO_ERIQUINHO,
  SITE_TITLE,
} from '../data/familyConfig';
import type { GiftItem, Wishlist } from '../types';

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export async function ensureCanonicalWishlistPublic(): Promise<Wishlist> {
  const wishlistRef = doc(db, 'wishlists', CANONICAL_WISHLIST_ID);
  const path = `wishlists/${CANONICAL_WISHLIST_ID}`;

  let existingSnap;
  try {
    existingSnap = await getDoc(wishlistRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  let wishlistDoc: Wishlist;

  if (existingSnap.exists()) {
    wishlistDoc = existingSnap.data() as Wishlist;
  } else {
    wishlistDoc = {
      id: CANONICAL_WISHLIST_ID,
      ownerId: 'eriquinho',
      ownerName: 'Eriquinho',
      title: SITE_TITLE,
      description: HERO_MESSAGE,
      purchaseDeadline: '2026-12-24',
      isShared: true,
      participantUids: ['eriquinho'],
    };

    try {
      await setDoc(wishlistRef, {
        ...wishlistDoc,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  // Ensure every gift in the current PRESENTES_DO_ERIQUINHO list exists in Firestore
  for (const g of PRESENTES_DO_ERIQUINHO) {
    const giftId = sanitizeId(g.id);
    const giftPath = `wishlists/${CANONICAL_WISHLIST_ID}/gifts/${giftId}`;
    const giftRef = doc(db, 'wishlists', CANONICAL_WISHLIST_ID, 'gifts', giftId);
    try {
      const giftSnap = await getDoc(giftRef);
      if (!giftSnap.exists()) {
        await setDoc(giftRef, {
          id: giftId,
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
          reservedByUid: null,
          reservedByName: null,
          reservedAt: null,
          coBuyers: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, giftPath);
    }
  }

  return wishlistDoc;
}

export function subscribeCanonicalGifts(onData: (gifts: GiftItem[]) => void): Unsubscribe {
  const path = `wishlists/${CANONICAL_WISHLIST_ID}/gifts`;
  const q = query(
    collection(db, 'wishlists', CANONICAL_WISHLIST_ID, 'gifts'),
    where('isShared', '==', true)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const byId = new Map<string, Partial<GiftItem>>();
      for (const d of snapshot.docs) {
        byId.set(d.id, d.data() as Partial<GiftItem>);
      }

      const merged: GiftItem[] = PRESENTES_DO_ERIQUINHO.map((cfg) => {
        const id = sanitizeId(cfg.id);
        const live = byId.get(id);
        return {
          id,
          wishlistId: CANONICAL_WISHLIST_ID,
          ownerId: 'eriquinho',
          isShared: true,
          title: cfg.title,
          category: cfg.category,
          priceBrl: cfg.priceBrl,
          buyUrl: cfg.buyUrl,
          imageUrl: cfg.imageUrl,
          notes: cfg.notes,
          deadlineDate: '2026-12-24',
          priority: cfg.priority,
          status: live?.status === 'reserved' ? 'reserved' : 'available',
          reservedByUid: live?.reservedByUid ?? null,
          reservedByName: live?.reservedByName ?? null,
          reservedAt: live?.reservedAt ?? null,
          coBuyers: Array.isArray(live?.coBuyers) ? live.coBuyers : [],
          featured: cfg.featured,
          highlightCaption: cfg.highlightCaption,
        };
      });

      merged.sort((a, b) => a.priceBrl - b.priceBrl);
      onData(merged);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function reserveGiftTransaction(giftId: string, giverName: string): Promise<void> {
  const cleanName = giverName.trim().slice(0, 60);
  if (!cleanName) {
    throw new Error('Informe seu nome para confirmar a reserva do presente.');
  }
  const cleanGiftId = sanitizeId(giftId);
  const path = `wishlists/${CANONICAL_WISHLIST_ID}/gifts/${cleanGiftId}`;
  const giftRef = doc(db, 'wishlists', CANONICAL_WISHLIST_ID, 'gifts', cleanGiftId);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(giftRef);
      if (!snap.exists()) {
        throw new Error('Este presente não foi encontrado na lista.');
      }
      const data = snap.data() as GiftItem;
      const existingCoBuyers = Array.isArray(data.coBuyers) ? data.coBuyers : [];
      if (data.status === 'reserved') {
        throw new Error(
          `Este presente já foi reservado por ${data.reservedByName || 'outro familiar'}.`
        );
      }
      if (existingCoBuyers.length > 0) {
        throw new Error(
          'Já existem familiares participando da compra conjunta deste presente. Use a opção Ajudar também!'
        );
      }
      tx.update(giftRef, {
        status: 'reserved',
        reservedByUid: null,
        reservedByName: cleanName,
        reservedAt: serverTimestamp(),
        coBuyers: [],
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('já foi reservado') ||
        error.message.includes('participando da compra'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function releaseGiftReservation(giftId: string): Promise<void> {
  const cleanGiftId = sanitizeId(giftId);
  const path = `wishlists/${CANONICAL_WISHLIST_ID}/gifts/${cleanGiftId}`;
  const giftRef = doc(db, 'wishlists', CANONICAL_WISHLIST_ID, 'gifts', cleanGiftId);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(giftRef);
      if (!snap.exists()) return;
      tx.update(giftRef, {
        status: 'available',
        reservedByUid: null,
        reservedByName: null,
        reservedAt: null,
        coBuyers: [],
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function joinCoBuyTransaction(giftId: string, helperName: string): Promise<void> {
  const cleanName = helperName.trim().slice(0, 60);
  if (!cleanName) {
    throw new Error('Informe seu nome para participar da compra.');
  }
  const cleanGiftId = sanitizeId(giftId);
  const path = `wishlists/${CANONICAL_WISHLIST_ID}/gifts/${cleanGiftId}`;
  const giftRef = doc(db, 'wishlists', CANONICAL_WISHLIST_ID, 'gifts', cleanGiftId);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(giftRef);
      if (!snap.exists()) {
        throw new Error('Este presente não foi encontrado na lista.');
      }
      const data = snap.data() as GiftItem;
      if (data.status === 'reserved') {
        throw new Error(
          `Este presente já foi reservado por ${data.reservedByName || 'outro familiar'}.`
        );
      }
      const existingCoBuyers = Array.isArray(data.coBuyers) ? data.coBuyers : [];
      const alreadyJoined = existingCoBuyers.some(
        (n) => n.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (alreadyJoined) return;
      if (existingCoBuyers.length >= 20) {
        throw new Error('Limite de participantes atingido para este presente.');
      }
      tx.update(giftRef, {
        coBuyers: [...existingCoBuyers, cleanName],
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('já foi reservado') ||
        error.message.includes('Limite de participantes'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function leaveCoBuyTransaction(giftId: string, helperName: string): Promise<void> {
  const cleanName = helperName.trim().toLowerCase();
  const cleanGiftId = sanitizeId(giftId);
  const path = `wishlists/${CANONICAL_WISHLIST_ID}/gifts/${cleanGiftId}`;
  const giftRef = doc(db, 'wishlists', CANONICAL_WISHLIST_ID, 'gifts', cleanGiftId);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(giftRef);
      if (!snap.exists()) return;
      const data = snap.data() as GiftItem;
      const existingCoBuyers = Array.isArray(data.coBuyers) ? data.coBuyers : [];
      const next = existingCoBuyers.filter((n) => n.trim().toLowerCase() !== cleanName);
      tx.update(giftRef, {
        coBuyers: next,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
