# Security Specification — BazaarPulse Marketplace

## 1. Data Invariants
1. **Identity Integrity**: A user document `/users/{userId}` can only be created by `request.auth.uid == userId` with a verified email, and self-registration may only set `role` to `'customer'` or `'owner'` — never `'admin'`.
2. **Owner-Only Business Control**: A business `/businesses/{businessId}` must belong to `ownerId == request.auth.uid` on creation, starts in `'pending'` status, and cannot be self-approved (`status: 'approved'`) or self-verified (`isVerified: true`) by the owner.
3. **Relational Ownership for Catalog & Promotions**: Products, services, offers, and advertisements must reference an existing business in `/businesses/{businessId}` whose `ownerId == request.auth.uid` (verified via `get()`).
4. **Review Anti-Spoofing & Response Partitioning**: A review `/reviews/{reviewId}` must have `userId == request.auth.uid`, reference an existing business, and have rating 1–5. Business owners may only update `ownerResponse`, `respondedAt`, and `updatedAt` on reviews for their own business; they cannot alter the customer's `rating` or `comment`.
5. **Private PII & User-Scoped Data**: User profiles (`/users/{userId}`), favourites (`/favourites/{favId}`), and notifications (`/notifications/{notificationId}`) are strictly readable and writable only by the owning user (`request.auth.uid`) or verified administrator.
6. **Immutable Audit Timestamps**: `createdAt` is locked to `request.time` on create and immutable on update; `updatedAt` is locked to `request.time` on update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Privilege Escalation on Registration**: `CREATE /users/u1` with `{ role: "admin" }` -> `PERMISSION_DENIED`.
2. **Ghost Field Injection on Business Create**: `CREATE /businesses/b1` with `{ ..., isVerified: true, status: "approved" }` by non-admin -> `PERMISSION_DENIED`.
3. **ID Poisoning**: `CREATE /businesses/<1500-char-id>` -> `PERMISSION_DENIED` via `isValidId()`.
4. **Orphan Product Write**: `CREATE /products/p1` referencing non-existent `businessId: "missing"` -> `PERMISSION_DENIED` via `exists()`.
5. **Cross-Owner Product Hijack**: `CREATE /products/p1` referencing another owner's `businessId` -> `PERMISSION_DENIED` via `get()`.
6. **Review Rating Tampering by Owner**: `UPDATE /reviews/r1` by business owner attempting to change `rating: 5` -> `PERMISSION_DENIED` via `affectedKeys().hasOnly(['ownerResponse', 'respondedAt', 'updatedAt'])`.
7. **Unverified Email Write**: `CREATE /reviews/r1` where `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
8. **Email Spoofing Admin Bypass**: `UPDATE /businesses/b1` where `email == 'preetamtejappanavar4@gmail.com'` but `email_verified == false` -> `PERMISSION_DENIED`.
9. **Blanket User List Scraping**: `LIST /users` by a regular customer -> `PERMISSION_DENIED`.
10. **Cross-User Favourite Deletion**: `DELETE /favourites/fav_other` where `resource.data.userId != request.auth.uid` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: `CREATE /businesses/b1` with backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
12. **Terminal Status Bypass**: `UPDATE /businesses/b1` by owner after `status == 'rejected'` trying to reset `status` to `'approved'` -> `PERMISSION_DENIED`.
