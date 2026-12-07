# Security Specification — ONOFRE'S CELL Firestore Rules

## 1. Data Invariants
1. **PII Isolation (`serviceRequests`)**: Customer names, WhatsApp numbers, device models, and defect descriptions are strictly private. Public clients may ONLY `create` a new service request starting in `'Solicitação recebida'` with empty `technicalNotes` and server timestamps (`request.time`). Only verified admins (`isAdmin()`) may `get`, `list`, `update`, or `delete` requests.
2. **Initial State Integrity**: A newly created `serviceRequests/{requestId}` document MUST have `status == 'Solicitação recebida'`, `technicalNotes == ''`, `protocolCode` matching `^OC-[0-9]{4}-[A-Z0-9]{6}$`, and both `createdAt` and `updatedAt` equal to `request.time`.
3. **Immutable Audit Trail (`history`)**: Every entry in `serviceRequests/{requestId}/history/{historyId}` requires an existing parent `serviceRequests/{requestId}`, `updatedByUid == request.auth.uid`, and `createdAt == request.time`. History documents can NEVER be updated or deleted.
4. **Admin Verification**: `isAdmin()` mandates `request.auth != null` AND `request.auth.token.email_verified == true` AND either the bootstrapped owner email (`gabrielsommer00@gmail.com`) or an active record in `/admins/{request.auth.uid}`.
5. **Public Configuration Guard (`siteConfig/public`)**: Only the `'public'` config document can be read publicly (`get` only, no `list`), and only verified admins may write it with HTTPS-only `officialLogoUrl` validation.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated List PII Scraping**: Anonymous user calls `list` on `/serviceRequests` -> MUST return `PERMISSION_DENIED`.
2. **Signed-in Non-Admin Read**: Verified Google user (`other@example.com`, not in `/admins`) calls `get` on `/serviceRequests/{id}` -> MUST return `PERMISSION_DENIED`.
3. **Unverified Email Admin Spoof**: Token with `email: 'gabrielsommer00@gmail.com'` and `email_verified: false` calls `list` on `/serviceRequests` -> MUST return `PERMISSION_DENIED`.
4. **Shadow Field Injection on Create**: Public user submits `serviceRequests` with extra key `isApproved: true` -> MUST return `PERMISSION_DENIED` (`hasOnly` check).
5. **Initial Status Tampering**: Public user creates `serviceRequests` with `status: 'Concluído'` -> MUST return `PERMISSION_DENIED`.
6. **Technical Notes Tampering on Create**: Public user creates `serviceRequests` with non-empty `technicalNotes: 'Grátis'` -> MUST return `PERMISSION_DENIED`.
7. **Timestamp Spoofing on Create**: Public user creates `serviceRequests` with client-forged `createdAt` != `request.time` -> MUST return `PERMISSION_DENIED`.
8. **ID Poisoning**: Create `serviceRequests` with a 200-char or invalid-char document ID (`../admins/x`) -> MUST return `PERMISSION_DENIED` (`isValidId`).
9. **Resource Exhaustion / 1MB String**: Create `serviceRequests` with `defectDescription` of 5,000 characters -> MUST return `PERMISSION_DENIED` (`.size() <= 1000`).
10. **Self-Assigned Admin Escalation**: Non-admin user attempts `create` on `/admins/{theirUid}` with `role: 'admin'` -> MUST return `PERMISSION_DENIED`.
11. **History Tampering**: Admin attempts `update` or `delete` on `/serviceRequests/{id}/history/{hId}` -> MUST return `PERMISSION_DENIED`.
12. **XSS Logo URL Injection**: Admin attempts to set `siteConfig/public.officialLogoUrl` to `'javascript:alert(1)'` -> MUST return `PERMISSION_DENIED`.
