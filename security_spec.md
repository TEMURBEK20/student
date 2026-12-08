# Security Specification: DarsDaftar Attendance Ledger

## 1. Data Invariants

1. **Teacher Ownership Invariant**: Every `Group` document has an immutable `ownerId` matching `request.auth.uid` at creation time. Only verified authenticated users (`email_verified == true`) can create, update, or delete groups, students, lessons, or attendance marks.
2. **Master Gate Relational Integrity**:
   - A `Student` cannot be created or updated unless its parent `Group` exists and `group.ownerId == request.auth.uid`, and `student.groupId == groupId`.
   - A `Lesson` cannot be created or updated unless its parent `Group` exists and `group.ownerId == request.auth.uid`, and `lesson.groupId == groupId`.
   - An `AttendanceMark` cannot be created unless its parent `Group` exists and belongs to `request.auth.uid`, BOTH the referenced `Student` and `Lesson` exist in that group, and the document ID strictly equals `${lessonId}__${studentId}`.
3. **Immutability & Server Timestamps**: `ownerId`, `groupId`, `lessonId`, `studentId`, and `createdAt` are immutable after creation. `createdAt` (on create) and `updatedAt` (on create and update) must equal `request.time`.
4. **Strict Key & Size Boundaries**: No shadow/ghost fields are permitted (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update). Every string field enforces strict `.size()` bounds and regex patterns (`^[a-zA-Z0-9_\-]+$` for IDs, `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` for dates).
5. **Query Enforcer**: Every `allow list` rule evaluates `resource.data.ownerId == request.auth.uid` directly in the rules rather than delegating filtering to the client.

## 2. The "Dirty Dozen" Payloads

1. **Identity Spoofing on Group Create**: Teacher A creates `/groups/g1` with `ownerId: "teacher_B"`. Expected: `PERMISSION_DENIED`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts to create `/groups/g1`. Expected: `PERMISSION_DENIED`.
3. **Shadow Field Injection on Group Create**: Teacher A creates `/groups/g1` with valid fields plus `"isAdmin": true`. Expected: `PERMISSION_DENIED`.
4. **Forged Client Timestamp**: Teacher A creates `/groups/g1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`. Expected: `PERMISSION_DENIED`.
5. **Oversized String Poisoning**: Teacher A creates `/groups/g1` with `name` of 200 characters (exceeds `maxLength: 80`). Expected: `PERMISSION_DENIED`.
6. **Orphaned Student Create**: Teacher A creates `/groups/nonexistent/students/s1` where parent group does not exist. Expected: `PERMISSION_DENIED`.
7. **Cross-Tenant Student Injection**: Teacher B attempts to create `/groups/group_owned_by_A/students/s1` with `ownerId: "teacher_B"`. Expected: `PERMISSION_DENIED`.
8. **Invalid Lesson Date Format**: Teacher A creates `/groups/g1/lessons/l1` with `lessonDate: "08/12/2026"` instead of `YYYY-MM-DD`. Expected: `PERMISSION_DENIED`.
9. **Orphaned Attendance Mark**: Teacher A creates `/groups/g1/marks/l1__fakeStudent` where `fakeStudent` does not exist in `/groups/g1/students`. Expected: `PERMISSION_DENIED`.
10. **Mark ID Mismatch**: Teacher A creates `/groups/g1/marks/arbitrary_id` where `lessonId: "l1"` and `studentId: "s1"` (ID does not match `l1__s1`). Expected: `PERMISSION_DENIED`.
11. **Invalid Attendance Status**: Teacher A updates `/groups/g1/marks/l1__s1` with `status: "super_present"`. Expected: `PERMISSION_DENIED`.
12. **Immutable Field Mutation on Update**: Teacher A updates `/groups/g1/students/s1` attempting to modify `ownerId` or `createdAt` or `groupId`. Expected: `PERMISSION_DENIED`.
