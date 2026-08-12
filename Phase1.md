## Snumber- s5423984, Name- Radhika Agarwal, Workshop time- 9am Thursday

# 1. Project overview:

This project involves developing a full-stack real-time chat application using the MEAN stack: MongoDB, Express, Angular 20+, and Node.js, with Socket.io supporting real-time communication. The application will allow users to exchange text and images, while providing different permission levels for administrative tasks such as creating users, groups, and channels.

Phase 1 focuses on designing and implementing the frontend UI for the different user permission levels, supported by basic backend functionality for user management. Users, groups, and channels will be created and persistently stored, with basic username and password authentication for login. The initial version will use mock data where needed, with more complete database functionality planned for Phase 2.

# 2. GIT development Strategies 

| Git Strategy | How We Will Use It |
|---|---|
| Main branch | Keep main stable with tested and working code. |
| Feature branches | Create separate branches for features such as feature/role, feature/channel, feature/groups, etc. |
| Regular commits | Commit changes regularly with clear and meaningful commit messages. |
| Pull before working | Pull the latest changes before starting work to minimise merge conflicts. |
| Pull requests | Use pull requests to review and merge completed features into main. |
| Testing | Test features locally before creating a pull request or merging them. |
| Merge conflicts | Communicate when working on shared files and resolve conflicts carefully. |
| .gitignore | Exclude files such as node_modules and .env from the repository. |
| Version history | Use Git history to track changes and restore previous working versions when needed. |

# 3. Functional Requirements Specification

## a. Roles

| Role | Scope | Key facts |
|---|---|---|
| User | Self | Self-registers; can request new groups/channels; can be promoted to Group Admin |
| Group Admin | One or more groups | No limit on how many groups a user can admin; a group can have several; default admin = whoever requested the group |
| Super Admin | Whole system | Exactly one; only actions requests, never self-initiates; full audit log access |

## b. Accounts & Profile

- Self-registration only, no admin-created accounts
- Email is the unique identifier: unchangeable, and can never be reused once system-banned
- All other profile fields are user-editable
- Profiles are fully private, no public view for other users
- Username field is optional, implementer's choice whether to include it
- Regular users cannot message the Super Admin directly

## c. Groups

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

## d. Channels / Rooms

- Proposed by users, approved or rejected by Group Admin (a rejection must include a reason)
- Group Admin can edit room details (e.g. rename)
- A Group Admin can only delete a room they personally created (see open question below re: multi-admin groups)
- Rooms inherit the parent group's colour theme, not set independently
- Joining a group grants access to all its rooms (age permitting); there's no separate per-room join step

## e. Messaging & Presence

- Real-time text and image messages via Socket.io
- Users currently in a room can see a list of everyone else currently in it
- Join/leave system notifications fire in addition to that presence list
- A Group Admin gets a visible indicator when chatting in their own group

## f. Requests & Approvals — General Rules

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

## g. Moderation & Bans

| Type | Who | Effect | Reversible? |
|---|---|---|---|
| System ban | Super Admin, on Group Admin's request, after a report | Hard delete; email blocked forever | No |
| Group ban | Group Admin | Removed from that group only; account and other memberships untouched | No (a new account is technically possible) |

- Banning always requires a report first, no direct/unprompted bans
- Deleting a user who is themselves a Group Admin requires a replacement admin to be assigned first

## h. Admin Visibility & Audit

- Group Admin sees their own group's full member list, including banned users
- Super Admin sees all permanently-banned accounts system-wide
- Super Admin has an audit log page, filterable by type, sorted by date

## i. Data & Stack 

- Stack: MongoDB, Express, Angular 20+, Node.js, Socket.io
- Users/Groups/Channels: created, assigned, and persisted to a JSON file on the server
- Everything else: mock data is acceptable
- Login: basic username/password
- Focus: front-end UI per permission level (need not be fully functional); backend limited to user management
- Phase 2 replaces the JSON file with a real database

# 4. Data structures used

| Data Structure | Data Represented | Purpose |
|---|---|---|
| User Object | User ID, username, password, role and assigned groups/channels | Stores user information and permissions. |
| Group Object | Group ID, group name and list of members | Represents groups and the users belonging to them. |
| Channel Object | Channel ID, channel name, group ID and members | Represents chat channels within groups. |
| Message Object | Message ID, sender, content, timestamp and message type | Stores individual text or image messages. |
| Arrays | Lists of users, groups, channels and messages | Used to store and iterate through collections of related data. |
| JSON Objects | User, group and channel data | Used for persistent storage during Phase 1 and for transferring data between the frontend and backend. |
| Key-Value Pairs | Properties such as userId, username, role and channelId | Provides a simple way to access specific pieces of information within objects. |

# 5. Angular Architecture

| Angular Element | Planned Implementation |
|---|---|
| Components | Login, Register, Chat, Users, Groups, Channels, Requests, Profile, Navigation, and Admin (split into Group Admin and Super Admin views). |
| Services | AuthService (login/register), UserService, GroupService, ChannelService, MessageService, SocketService (real-time messages, presence, join/leave events), RequestService (group/channel proposals, approvals). |
| Models | TypeScript interfaces for User, Group, Channel, Message and Request. |
| Routes | Navigation between Login, Register, Chat, Groups, Channels, Users, Requests and Admin sections. |
| Guards | AuthGuard restricts access to logged-in users. GroupAdminGuard and SuperAdminGuard restrict features by role. |
| HTTP Client | Angular's HttpClient communicates with the Node/Express backend for standard data requests. |
| Shared Components | Reusable UI elements such as the navbar, buttons, forms and message display, kept separate to avoid duplication. |
| State/Data Handling | Services hold shared data such as the logged-in user, selected group/channel, and the list of users currently present in a room. |
| Project Structure | Organised by components, services, models and routing to stay modular. |

**Proposed flow**
Components → Services → Express API → JSON file (Phase 1)
Components → SocketService → Socket.io server (real-time messages, presence, join/leave)

# 6. Server Based Endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | /api/auth/register | Register a new user account. | Public |
| POST | /api/auth/login | Authenticate a user using username/password. | Public |
| GET | /api/users/:id | Retrieve a user's own profile information. | Authenticated user |
| PUT | /api/users/:id | Update editable profile details. | Account owner |
| GET | /api/groups | Retrieve available groups for browsing. | Authenticated users |
| POST | /api/groups/requests | Submit a request to create a new group. | User |
| PUT | /api/groups/:id | Update group details such as name, description, age limit, or colour theme. | Group Admin |
| DELETE | /api/groups/:id | Request deletion of a group. | Group Admin |
| POST | /api/groups/:id/join | Submit a request to join a group. | User |
| GET | /api/groups/:id/members | Retrieve members of a group. | Group Admin |
| POST | /api/groups/:id/admins | Promote a group member to Group Admin. | Group Admin |
| DELETE | /api/groups/:id/admins/:userId | Demote a Group Admin. | Group Admin |
| GET | /api/groups/:id/channels | Retrieve channels belonging to a group. | Group member |
| POST | /api/groups/:id/channels/requests | Request creation of a new channel. | User |
| PUT | /api/channels/:id | Edit channel details such as its name. | Group Admin |
| DELETE | /api/channels/:id | Delete a channel where permitted. | Group Admin |
| POST | /api/requests/:id/approve | Approve a pending request. | Authorised admin |
| POST | /api/requests/:id/reject | Reject a request and provide a reason. | Authorised admin |
| GET | /api/requests/me | Retrieve the current user's pending and rejected requests. | Authenticated user |
| POST | /api/reports | Submit a report against a user or relevant activity. | Authenticated user |
| POST | /api/groups/:id/bans | Apply a group-level ban after the required process. | Group Admin |
| POST | /api/users/:id/system-ban-request | Request a system-wide ban following a report. | Group Admin |
| POST | /api/users/:id/system-ban | Apply a permanent system ban. | Super Admin |
| GET | /api/audit-log | Retrieve and filter system audit records. | Super Admin |

**Real-Time Socket.io Events**

| Event | Purpose |
|---|---|
| join-room | Add a user to a chat room. |
| leave-room | Remove a user from a chat room. |
| send-message | Send a text or image message in real time. |
| receive-message | Deliver a new message to users in the room. |
| user-joined | Notify users that someone has joined. |
| user-left | Notify users that someone has left. |
| room-users | Update the list of users currently in a room. |

# 7. 