/**
 * Firestore Security Rules Verification Spec (Dirty Dozen Adversarial Suite)
 * Documents expected PERMISSION_DENIED outcomes for all 12 attack vectors
 * against firestore.rules when executed in the Firebase Emulator Suite.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'Privilege escalation via self-assigned admin role',
    operation: 'create',
    path: '/users/attacker_1',
    auth: { uid: 'attacker_1', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker_1', displayName: 'Attacker', email: 'attacker@example.com', role: 'admin', status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'Owner attempts to self-verify or self-approve business on create',
    operation: 'create',
    path: '/businesses/biz_fake',
    auth: { uid: 'owner_1', email: 'owner@example.com', email_verified: true },
    payload: { id: 'biz_fake', ownerId: 'owner_1', status: 'approved', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Path ID poisoning with oversized or invalid characters',
    operation: 'create',
    path: `/businesses/${'a'.repeat(200)}`,
    auth: { uid: 'owner_1', email: 'owner@example.com', email_verified: true },
    payload: { id: 'a'.repeat(200) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Orphan product creation for nonexistent business',
    operation: 'create',
    path: '/products/prod_orphan',
    auth: { uid: 'owner_1', email: 'owner@example.com', email_verified: true },
    payload: { id: 'prod_orphan', businessId: 'nonexistent', ownerId: 'owner_1', name: 'Test', priceInr: 100, inStock: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Cross-owner product injection on another owner business',
    operation: 'create',
    path: '/products/prod_hijack',
    auth: { uid: 'attacker_1', email: 'attacker@example.com', email_verified: true },
    payload: { id: 'prod_hijack', businessId: 'biz_owned_by_other', ownerId: 'attacker_1', name: 'Hijack', priceInr: 10, inStock: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Business owner attempts to alter customer review rating while responding',
    operation: 'update',
    path: '/reviews/rev_1',
    auth: { uid: 'owner_1', email: 'owner@example.com', email_verified: true },
    payload: { rating: 5, ownerResponse: 'Thanks' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Unverified email user attempts to create review',
    operation: 'create',
    path: '/reviews/rev_unverified',
    auth: { uid: 'cust_1', email: 'cust@example.com', email_verified: false },
    payload: { id: 'rev_unverified', businessId: 'biz_1', userId: 'cust_1', rating: 5, comment: 'Great place!' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'Email spoofing admin bypass with email_verified false',
    operation: 'update',
    path: '/businesses/biz_1',
    auth: { uid: 'spoof_uid', email: 'preetamtejappanavar4@gmail.com', email_verified: false },
    payload: { status: 'approved', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Regular user attempts to list /users collection containing PII',
    operation: 'list',
    path: '/users',
    auth: { uid: 'cust_1', email: 'cust@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Cross-user favourite deletion',
    operation: 'delete',
    path: '/favourites/fav_victim',
    auth: { uid: 'attacker_1', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'Backdated timestamp forgery on business creation',
    operation: 'create',
    path: '/businesses/biz_time',
    auth: { uid: 'owner_1', email: 'owner@example.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Owner attempts to overwrite rejected status back to approved',
    operation: 'update',
    path: '/businesses/biz_rejected',
    auth: { uid: 'owner_1', email: 'owner@example.com', email_verified: true },
    payload: { status: 'approved' },
    expected: 'PERMISSION_DENIED',
  },
];
