# Snumber- s5423984 
# Name- Radhika Agarwal 
# Workshop time- 9am, Thursday

# 1. Project overview:

This project involves developing a full-stack real-time chat application using the MEAN stack: MongoDB, Express, Angular 20+, and Node.js, with Socket.io supporting real-time communication. The application will allow users to exchange text and images, while providing different permission levels for administrative tasks such as creating users, groups, and channels.

Phase 1 focuses on designing and implementing the frontend UI for the different user permission levels, supported by basic backend functionality for user management. Users, groups, and channels will be created and persistently stored, with basic username and password authentication for login. The initial version will use mock data where needed, with more complete database functionality planned for Phase 2.

# Chat App — Requirements Specification

## 2. Roles

| Role | Scope | Key facts |
|---|---|---|
| User | Self | Self-registers; can request new groups/channels; can be promoted to Group Admin |
| Group Admin | One or more groups | No limit on how many groups a user can admin; a group can have several; default admin = whoever requested the group |
| Super Admin | Whole system | Exactly one; only actions requests, never self-initiates; full audit log access |

## 3. Accounts & Profile

- Self-registration only, no admin-created accounts
- Email is the unique identifier: unchangeable, and can never be reused once system-banned
- All other profile fields are user-editable
- Profiles are fully private, no public view for other users
- Username field is optional, implementer's choice whether to include it
- Regular users cannot message the Super Admin directly

## 4. Groups

| Attribute | Rule |
|---|---|
| Creation | User requests it with title, description, age limit, colour theme → Super Admin creates it, requester becomes default Group Admin |
| Joining | Users request to join (no admin-issued invites) |
| Deletion | Group Admin requests → Super Admin executes |
| Editable directly by Group Admin, no request needed | Name, description, colour theme, age limit |
| Age limit | Set at group level, applies to all its rooms; self-reported by users; raising it auto-removes now-underage members |
| Visibility | All users can browse all groups regardless of age limit; trying to join one they're under-age for is auto-rejected |
| Profile picture | None |
| Room count | 0 to unlimited, no minimum |
| Admins | Group always has ≥1; any admin can promote a member or demote a co-admin; an admin can step down only if another admin remains |

## 5. Channels / Rooms

- Proposed by users, approved or rejected by Group Admin (a rejection must include a reason)
- Group Admin can edit room details (e.g. rename)
- A Group Admin can only delete a room they personally created (see open question below re: multi-admin groups)
- Rooms inherit the parent group's colour theme, not set independently
- Joining a group grants access to all its rooms (age permitting); there's no separate per-room join step

## 6. Messaging & Presence

- Real-time text and image messages via Socket.io
- Users currently in a room can see a list of everyone else currently in it
- Join/leave system notifications fire in addition to that presence list
- A Group Admin gets a visible indicator when chatting in their own group

## 7. Requests & Approvals — General Rules

- Once submitted, a pending request can't be cancelled
- Rejections must include a reason
- No self-approval: whoever reports/requests an action isn't the one who approves it
- Users can see their own pending requests and their own past rejected requests

| Action | Requested by | Actioned by |
|---|---|---|
| New group | User | Super Admin |
| New channel/room | User | Group Admin |
| Group deletion | Group Admin | Super Admin |
| System-wide user ban | Group Admin, after a report | Super Admin |
| Group-level ban (kick from one group) | — | Group Admin |

## 8. Moderation & Bans

| Type | Who | Effect | Reversible? |
|---|---|---|---|
| System ban | Super Admin, on Group Admin's request, after a report | Hard delete; email blocked forever | No |
| Group ban | Group Admin | Removed from that group only; account and other memberships untouched | No (a new account is technically possible) |

- Banning always requires a report first, no direct/unprompted bans
- Deleting a user who is themselves a Group Admin requires a replacement admin to be assigned first

## 9. Admin Visibility & Audit

- Group Admin sees their own group's full member list, including banned users
- Super Admin sees all permanently-banned accounts system-wide
- Super Admin has an audit log page, filterable by type, sorted by date

## 10. Data & Stack (Phase 1)

- Stack: MongoDB, Express, Angular 20+, Node.js, Socket.io
- Users/Groups/Channels: created, assigned, and persisted to a JSON file on the server
- Everything else: mock data is acceptable
- Login: basic username/password
- Focus: front-end UI per permission level (need not be fully functional); backend limited to user management
- Phase 2 replaces the JSON file with a real database

## 11. Process & Documentation Requirements

- Git required throughout; GitHub recommended; repo private, teaching staff added as collaborator; graded on commit frequency and git feature use
- Design docs (storyboards/wireframes) go in their own directory in the repo, pushed **before coding starts**, linked from `phase1.md` / `phase2.md`
- `Phase1.md`: Markdown, snumber/name/workshop time at top; must cover overview, Git branching strategy, functional requirements/assumptions (table), data structures, proposed Angular architecture (components/services/models/routes), proposed server endpoints, design docs/storyboards
- Phase 1 due Thursday Week 6; Phase 2 due end of Week 11

## 12. Open Questions

- Join-group approval: is age the only gate, or does a Group Admin also approve each join request?
- Reporting mechanism: a report must exist before any ban, but who can file one and what it captures isn't specified
- Room "creator" for deletion rights: in a group with multiple admins, does this mean whichever admin approved the room proposal, or something else?
