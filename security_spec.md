# Aura Athletics Security Specification & Invariants

## Data Invariants
1. A UserProfile document at `/users/{userId}` can only be read, created, or updated by the authenticated, email-verified user whose `request.auth.uid == userId`, with `uid == request.auth.uid` locked on create and immutable on update.
2. A UserNotification document at `/users/{userId}/notifications/{notificationId}` requires the parent `/users/{userId}` document to exist (Master Gate), is readable/writable only by `userId == request.auth.uid`, and only allows toggling `read` on update.
3. A Booking document at `/bookings/{bookingId}` can only be created with `userId == request.auth.uid` and `status == 'confirmed'`, listed only when `resource.data.userId == request.auth.uid`, and updated only to transition `status` from `'confirmed'` to `'cancelled'` (terminal state lock once cancelled).
4. Server timestamps (`request.time`) are strictly enforced on `createdAt` and `updatedAt`.

## Adversarial Test Cases (Dirty Dozen)
1. Unauthenticated read of `/users/u1` -> PERMISSION_DENIED
2. Cross-user read of `/users/u2` by `u1` (PII isolation) -> PERMISSION_DENIED
3. Unverified email write to `/users/u1` -> PERMISSION_DENIED
4. Shadow field injection (`isAdmin: true`) on `/users/u1` -> PERMISSION_DENIED
5. Spoofed `uid` (`uid: "u2"`) on `/users/u1` -> PERMISSION_DENIED
6. Resource exhaustion (`displayName` > 100 chars or invalid ID > 128 chars) -> PERMISSION_DENIED
7. Unscoped `list` query on `/bookings` without `where('userId', '==', uid)` -> PERMISSION_DENIED
8. Cross-user booking creation (`userId: "u2"` by `u1`) -> PERMISSION_DENIED
9. Creating a booking directly in `'cancelled'` state -> PERMISSION_DENIED
10. Re-opening a `'cancelled'` booking back to `'confirmed'` -> PERMISSION_DENIED
11. Spoofing client `createdAt` timestamp instead of `serverTimestamp()` -> PERMISSION_DENIED
12. Creating notification in `/users/u2/notifications/n1` by `u1` -> PERMISSION_DENIED
