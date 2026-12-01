# Security Specification — Véspera Natal

## 1. Data Invariants
1. **Identity & Verification**: All Firestore writes require `request.auth != null` and `request.auth.token.email_verified == true`.
2. **PII Isolation**: User email addresses are stored exclusively in `/users/{userId}/private/info` and are only readable/writable by `request.auth.uid == userId`.
3. **Wishlist Ownership & Bounded Sharing**:
   - Only the creator (`ownerId == request.auth.uid`) can create, edit metadata, or delete a wishlist.
   - `participantUids` is strictly bounded (`1 <= size <= 50`) and initialized with `[request.auth.uid]`.
   - Invited users can only `get` a shared wishlist (`isShared == true`) or join by appending strictly their own `request.auth.uid` to `participantUids`.
   - `list` queries on `/wishlists` are restricted to `ownerId == request.auth.uid` or `request.auth.uid in resource.data.participantUids` (no blanket scraping).
4. **Gift Integrity & Anti-Duplicate Reservations**:
   - Gifts can only be created or deleted by the parent wishlist owner (`get(.../wishlists/{wishlistId}).data.ownerId == request.auth.uid`).
   - Only `available` gifts can be reserved (`existing().status == 'available' && incoming().status == 'reserved'`), forcing `reservedByUid == request.auth.uid` and a non-empty `reservedByName`.
   - Only the reserving user (`existing().reservedByUid == request.auth.uid`) or the wishlist owner can release a reservation back to `available`.
5. **Temporal Integrity**: `createdAt` is immutable and must equal `request.time` on creation; `updatedAt` must equal `request.time` on both creation and update.
6. **Reminder Isolation**: Reminders under `/users/{userId}/reminders/{reminderId}` are strictly private to `userId`.

## 2. "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: `uid: null` attempting `get` or `create` on `/wishlists/w1`.
2. **Unverified Email Write**: `email_verified: false` attempting `create` on `/wishlists/w1`.
3. **Owner Spoofing**: User A creating `/wishlists/w1` with `ownerId: "userB"`.
4. **Shadow Field Injection**: Creating `/wishlists/w1` with an extra ghost key `isAdmin: true`.
5. **PII Leak Attempt**: User A reading `/users/userB/private/info`.
6. **Blanket List Scraping**: User A querying `/wishlists` without ownership or membership in `participantUids`.
7. **ID Poisoning**: Creating a document with a 300-character ID or invalid characters (`../hack`).
8. **Timestamp Forgery**: Creating a gift with `createdAt` set to a client-chosen past timestamp instead of server `request.time`.
9. **Reservation Hijack**: User B attempting to reserve a gift that already has `status: 'reserved'` by User A.
10. **Reservation Release Theft**: User B attempting to release User A's reservation on a gift owned by User C.
11. **Guest Mutating Gift Title/Price**: Non-owner User B attempting to change `priceBrl` or `buyUrl` during a reservation update.
12. **Unbounded Array Exhaustion**: Attempting to push 51 UIDs into `participantUids` or replacing someone else's UID in `participantUids` during join.
