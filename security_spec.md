# Eric Home V3 — Firestore Security Specification

## Core Invariants
1. **Default Deny:** Catch-all rule denies all unspecified reads and writes.
2. **Verified Identity:** All writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **No Self-Assigned Privileges:** New user profiles must start with `role == 'customer'`. Only verified admins (`truonghung1511@gmail.com` or `admins/{uid}`) may assign elevated roles (`broker`, `banker`, `credit_officer`, `settlements`, `admin`).
4. **PII Isolation:** Email addresses live solely in `/users/{userId}/private/info`, readable and writable only by the owner or admin.
5. **Immutable Audit & Notification Logs:** Entries under `/loanApplications/{appId}/auditEvents` and `/notifications` cannot be updated or deleted by any client.
6. **Master Gate Sync:** Subcollection access requires parent `/loanApplications/{appId}` ownership or active staff role.
7. **Terminal State Locking:** `Declined` and `Closed` applications cannot be mutated by non-admin clients.
8. **Strict Timestamps & Schema:** `createdAt` and `updatedAt` must equal `request.time`; every write passes a standalone `isValid*` validator enforcing strict key allowlists and size/type bounds.

## Dirty Dozen Test Payloads (Expected: PERMISSION_DENIED)
1. **Self-assigned admin role** on `POST /users/{uid}` with `{ role: "admin" }`.
2. **Email spoofing** where `email == "truonghung1511@gmail.com"` and `email_verified == false`.
3. **Cross-user PII read** on `GET /users/{otherUid}/private/info`.
4. **Shadow field injection** on `POST /loanApplications/{id}` with extra field `isApprovedBySystem: true`.
5. **Forged ownerId** on `POST /loanApplications/{id}` with `ownerId != request.auth.uid`.
6. **Client-forged timestamp** on `POST /loanApplications/{id}` with `createdAt: "2020-01-01T00:00:00Z"`.
7. **Mutating terminal loan** on `PATCH /loanApplications/{closedId}` by non-admin.
8. **Audit log tampering** on `PATCH /loanApplications/{id}/auditEvents/{evId}`.
9. **Audit log deletion** on `DELETE /loanApplications/{id}/auditEvents/{evId}`.
10. **Oversized ID poisoning** on `POST /loanApplications/{150-char-junk-id}`.
11. **Unbounded list scraping** on `LIST /loanApplications` without `ownerId == request.auth.uid` for non-staff.
12. **Non-admin policy overwrite** on `PUT /policyConfigs/default`.
