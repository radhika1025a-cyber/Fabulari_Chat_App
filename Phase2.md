# Fabulari - Phase 2 Documentation

**Snumber:** s5423984   

**Name:** Radhika Agarwal   

**Workshop Time:** 9am Thursday   

**GitHub Repository:** https://github.com/radhika1025a-cyber/Fabulari_Chat_App

---

# 1. Project Overview

Fabulari is a full-stack community chat application developed using Angular, Node.js, Express, MongoDB and Socket.IO. It provides role-based functionality for **User**, **Group Admin**, and **Super Admin** accounts.

The application includes registration and login, first-run Super Admin bootstrap, role-based navigation, group and channel workflows, age-controlled membership, Group Admin management, private editable profiles, profile images, reports and moderation, controlled user and group deletion, permanent system bans, audit logging, persistent MongoDB storage, and real-time channel chat with text, images, presence, join/leave notifications and live typing indicators.

MongoDB is accessed using the **standard native MongoDB Node.js driver**. Mongoose is not used.

---

# 2. Git Development Strategy

Development is stored in the Fabulari GitHub repository. The main branch is kept in a working state and changes are committed in meaningful functional units after important functionality has been tested.

Major development milestones included real-time image chat and presence, audit logging, report moderation and banning, system bans, group editing and inherited themes, channel editing, profile image support and chat avatars, controlled user-deletion requests, permanent deleted-identifier protection, automated testing, live typing indicators, accessibility improvements, UI animations, audit-log pagination and MongoDB indexing.

Generated files such as `node_modules`, Angular cache files and editor-specific files are excluded using `.gitignore`.

---

# 3. Functional Requirements and Implemented Behaviour

## 3.1 Authentication and Accounts

Fabulari supports registration, username/password login, logout, first-run Super Admin bootstrap, client-side protected routes and server-side role checks for privileged administrative operations.

When the database contains no users, the first successfully registered account becomes the single **Super Admin**. Once this account exists, later registrations create ordinary users.

Registration records a username/login identifier, password and date of birth. Age is calculated dynamically from DOB, and invalid or future dates are rejected. Passwords are hashed with bcryptjs before new accounts are persisted to MongoDB. Existing legacy plaintext passwords are automatically replaced with bcrypt hashes after the user's next successful login. Login verifies hashed passwords using bcrypt comparison. The logged-in user is stored in LocalStorage for client session state, while passwords are not returned in normal user-data responses.

### Security Limitation and Future Improvement

The current implementation uses LocalStorage to maintain client session state and sends user identifiers with requests so the server can perform role and ownership checks. Privileged operations, including Super Admin group-request actions and audit-log access, are validated on the server before being permitted. However, Fabulari does not currently use a cryptographically authenticated session or signed authentication token such as JWT. In a production implementation, authentication would be strengthened by using a secure server-side session or signed token so that the acting user's identity is derived from authenticated credentials rather than a client-supplied identifier.

The current implementation uses the username as the login identifier, so email-form usernames such as `user1@com.au` can be used.

Permanent account restrictions are also enforced. A system-banned identifier cannot log in or be registered again. When a user is permanently deleted, their identifier is recorded separately in `deletedIdentifiers` and cannot later be reused.

## 3.2 Roles and Permissions

| Role | Main functionality |
|---|---|
| **User** | Register/login, edit own private profile, browse groups, request a group, request group membership, propose channels, view request outcomes, use group channels, participate in chat and submit reports. |
| **Group Admin** | All User functions plus administration of groups they manage: edit group details, manage join requests, create/edit/delete channels, action channel proposals, view members/banned users, promote/demote Group Admins, moderate eligible reports and submit group/user deletion requests. |
| **Super Admin** | Approve/reject group creation, group deletion and user deletion requests; view system-level moderation information; apply eligible permanent system bans; and view/filter audit records. |

A Group Admin's authority is group-specific. Administrative controls for one group do not grant control over unrelated groups.

## 3.3 Groups

A group stores its name, description, minimum age, colour theme, members and Group Admins.

Users create groups through a request containing the requested group details and requester ID. The Super Admin can approve or reject the request. Approval creates the group, adds the requester as a member and makes the requester its first Group Admin. Rejection records a reason.

Groups may contain zero or more channels and must always retain at least one Group Admin. Group Admins can directly edit the name, description, minimum age and colour theme of a group they administer.

If a minimum age is raised, members who no longer satisfy it are automatically removed from the group and its channels. The update is rejected if it would remove every Group Admin.

The group's colour theme is inherited by its channels and used in the group/chat interface.

## 3.4 Group Membership and Age Rules

Fabulari uses membership requests rather than invitations. Before a request is created, the server verifies the user and group, existing membership, age eligibility, group-ban status and duplicate pending requests.

An under-age user is rejected before a join request is created. A Group Admin can approve or reject requests only for groups they administer. Approval grants group membership and access to the group's channels; rejection records a reason.

All groups remain visible for discovery even when the current user is not eligible to join them.

## 3.5 Channels / Rooms

Channels belong to a parent group. Group membership grants access to the group's channels, so there is no separate channel-membership request workflow.

Ordinary group members can propose a channel. Group Admins can approve or reject proposals and provide a rejection reason. Pending and past rejected requests remain visible to the requester, while a pending proposal cannot be cancelled.

Group Admins can also create channels directly, edit the name of an existing channel, and delete an existing channel belonging to a group they administer. Channel deletion removes the channel from application state, removes channel references from users, cleans related request state and deletes the channel's stored MongoDB chat messages. Channels inherit the parent group's theme.

## 3.6 Group Admin Promotion and Demotion

An existing Group Admin can promote an existing group member to Group Admin.

Demotion removes administrative status without removing the user's group membership. A Group Admin may self-demote when another Group Admin remains. Operations that would leave a group with no Group Admin are rejected.

If a user no longer administers any group, their overall role returns to `user`; otherwise their `groupAdmin` role remains.

## 3.7 Profile and Profile Images

Profiles are private to the logged-in user. The Profile page displays account information including login identifier, DOB, calculated age, role, groups/channels and profile image where present.

The login identifier is read-only. DOB can be edited and is validated by the server before being persisted to MongoDB. Age is recalculated from the stored DOB.

Users can upload or remove a profile image. Profile images are also displayed as chat avatars. When no image exists, the chat interface uses a fallback initial.

Image data is validated and the implemented maximum image size is **3 MB**.

## 3.8 User Deletion

Permanent user deletion uses a Group Admin → Super Admin request workflow.

A Group Admin can submit a deletion request for an eligible user associated with a group they administer. The Super Admin can approve or reject the request.

Approval protects the Super Admin and prevents deletion of a user when doing so would leave a group without a Group Admin. Relevant group/channel/admin/request state is cleaned up, the user record is removed, and the deleted login identifier is recorded in `deletedIdentifiers` so it cannot be registered again.

## 3.9 Group Deletion

A Group Admin can request deletion of a group they administer. The Super Admin can approve or reject the request and provide a reason where required.

Approval removes the group and associated application state according to the implemented cleanup workflow.

## 3.10 Reports, Group Bans and System Bans

A user can report another member of the same group. Self-reporting and duplicate pending reports are rejected.

A Group Admin can dismiss an eligible report or ban the reported user from that group. A Group Admin cannot action their own report. The interface also prevents unsafe moderation of a current Group Admin where doing so would bypass group-administration rules.

A group ban removes the target from the individual group and its channels and prevents the user from requesting to rejoin.

The Super Admin can escalate an eligible report that has already resulted in a group ban to a permanent system ban. Pending or dismissed reports cannot be escalated directly.

A system-banned account cannot log in or re-register its identifier. System-banned accounts remain visible to the appropriate administrative interface.

## 3.11 Audit Log

Significant application actions create persistent audit records. These include registration, request submission and decisions, group/channel changes, Group Admin promotion/demotion, deletion workflows and moderation actions.

The Super Admin Audit Log displays entries and supports filtering by **action/type** and **date**.

---

# 4. Real-Time Chat and Socket.IO

Fabulari uses Socket.IO for channel-specific, two-way real-time communication. Socket.IO rooms isolate conversations so users in one channel do not receive messages belonging to another channel.

The chat implementation supports:

| Feature | Behaviour |
|---|---|
| Channel rooms | Users join/select channel-specific Socket.IO rooms. |
| Text chat | Messages are sent and broadcast in real time. |
| Image chat | Validated Base64 image messages are sent in real time. |
| Persistence | Message history is stored in MongoDB. |
| Avatars | Current profile images are displayed with live/historical messages where available. |
| Presence | Users can see who else is currently in the room. |
| Join/leave notifications | Room members are notified when users enter or leave. |
| GA indicator | Group Admin status is visibly identified in chat. |
| Auto-scroll | The chat moves smoothly to new messages automatically. |
| Typing indicator | Other users in the same channel can see temporary live typing status. |
| Accessible live updates | Message, error, presence and typing updates use semantic/ARIA live regions where appropriate. |
| Isolation | Messages are broadcast only to the appropriate room. |

The client uses `socket.io-client` and the Node server uses `socket.io`. Typing status is transient Socket.IO state and is not persisted to MongoDB; it is cleared when typing stops, a message is sent, the user changes channel or the socket disconnects.

Images are transferred as Base64 data. Client and server validation ensure that accepted data is an image and does not exceed the **3 MB** application limit. The Socket.IO server buffer is configured to support the permitted image payload.

---

# 5. MongoDB Storage

Fabulari uses MongoDB for persistent application storage.

| Setting | Value |
|---|---|
| Driver | `mongodb@7.6.0` |
| Connection | `mongodb://127.0.0.1:27017` |
| Database | `fabulari` |
| ODM | None — Mongoose is not used |

The connection uses the native driver:

```js

const { MongoClient } = require('mongodb');

```

Persistent collections are:

| Collection | Stored data |
|---|---|
| `users` | User accounts, roles, DOB, memberships and profile information |
| `groups` | Groups, members, Group Admins, age rules, themes and bans |
| `channels` | Group channels/rooms |
| `groupRequests` | Group creation requests |
| `groupJoinRequests` | Group membership requests |
| `channelRequests` | User channel proposals |
| `groupDeletionRequests` | Group Admin requests to delete groups |
| `userDeletionRequests` | Group Admin requests to delete users |
| `auditLogs` | Persistent audit records |
| `messages` | Text/image chat history |
| `reports` | User reports and moderation status |
| `systemBans` | Permanent system-ban records |
| `deletedIdentifiers` | Identifiers belonging to permanently deleted accounts |

The native MongoDB persistence layer in `server/db.js` loads and saves 12 application-state collections: `users`, `groups`, `channels`, `groupRequests`, `groupJoinRequests`, `channelRequests`, `groupDeletionRequests`, `userDeletionRequests`, `auditLogs`, `reports`, `systemBans` and `deletedIdentifiers`. These collections are loaded into the server data object and saved back using the native driver. The `messages` collection is handled separately and directly by the Socket.IO server through the MongoDB connection when chat history is loaded and new messages are stored. Persistence was manually verified by restarting the server and confirming that users, groups, requests, channels, moderation state and messages remained available.

MongoDB Compass was used during development to inspect the database and collections.

### 5.1 Database Efficiency and Indexing

On startup, `server/db.js` creates non-unique indexes for common lookup paths: user `id`, username, group `id`, channel `id`, channel `groupId`, and a compound `messages` index on `{ channelId: 1, createdAt: 1 }`. The compound message index supports the chat history query that retrieves one channel's messages in chronological order.

The existing assignment persistence design for the 12 application-state collections remains intentionally unchanged: `saveData()` rewrites those collections using `deleteMany()` followed by `insertMany()`. This is simple and predictable for the assignment-sized dataset, but it would not be the preferred approach for a large production system. A production extension would use targeted document updates and server-side/cursor pagination rather than loading and rewriting complete collections.

---

# 6. Main Data Structures

## 6.1 User

| Field | Purpose |
|---|---|
| `id` | Application user identifier |
| `username` | Login/display identifier |
| `password` | bcrypt-hashed authentication credential stored in MongoDB |
| `dob` | Date of birth |
| `role` | `user`, `groupAdmin`, or `superAdmin` |
| `groups` | Group IDs |
| `channels` | Channel IDs |
| `profileImage` | Optional profile image data |

`age` is calculated dynamically from `dob`. Administrative user data can also include derived system-ban status for display.

## 6.2 Group

| Field | Purpose |
|---|---|
| `id` | Group identifier |
| `name` | Group name |
| `description` | Group description |
| `minimumAge` | Minimum membership age |
| `colorTheme` | Group/channel visual theme |
| `members` | Member user IDs |
| `admins` | Group Admin user IDs |
| `bannedUsers` | Users banned from the group |

## 6.3 Channel

| Field | Purpose |
|---|---|
| `id` | Channel identifier |
| `name` | Channel name |
| `groupId` | Parent group |
| `createdBy` | Creator/admin ID |
| `requestedBy` | Original requester where applicable |
| `members` | Member IDs where stored |
| `colorTheme` | Theme inherited from parent group |

## 6.4 Requests

Group, join, channel, group-deletion and user-deletion request records contain the identifiers required for the workflow, request details, status, reasons where required and timestamps.

Common request states include `pending`, `approved` and `rejected`.

## 6.5 Message

| Field | Purpose |
|---|---|
| `channelId` | Channel/room |
| `userId` | Sender ID |
| `username` | Sender identifier |
| `message` | Text content where present |
| `image` | Base64 image data where present |
| `profileImage` | Sender avatar where available |
| `createdAt` | Date/time sent |

## 6.6 Report / Ban

Report records identify the reporter, reported user, group, reason, status and action information.

System-ban records preserve the banned identifier/user reference, report reference, reason, banning administrator and timestamp.

## 6.7 Audit Log

Audit entries store an identifier, date/time, action/type and human-readable details.

---

# 7. Angular Architecture

## 7.1 Components

| Component | Purpose |
|---|---|
| `App` | Root application component/router outlet |
| `Login` | Authentication |
| `Register` | Registration and first-user bootstrap |
| `Dashboard` | Role-aware landing page |
| `Navbar` | Navigation, current-user context and logout |
| `Users` | Administrative user visibility and user-deletion workflow |
| `Groups` | Group browsing, requests, membership and Group Admin management |
| `Channels` | Channel browsing, proposals, creation, approval/rejection, editing and deletion |
| `Profile` | Private profile, DOB and profile-image editing |
| `Chat` | Real-time channel chat, images, avatars, presence, typing indicators and accessible live updates |
| `Reports` | Report submission and moderation |
| `AuditLog` | Super Admin audit interface, filtering and signal/computed-based pagination |

## 7.2 Services

| Service | Purpose |
|---|---|
| `AuthService` | Login/session handling, LocalStorage user retrieval and logout |
| `DataService` | REST communication for users, profiles, groups, requests, channels, moderation, deletion workflows and audit data |
| `SocketService` | Socket.IO connection, room joining, messages, image messages, history, errors, presence and typing state |

## 7.3 Guards

`authGuard` restricts authenticated routes. Administrative guards restrict role-specific routes, including screens shared by Group Admin and Super Admin where appropriate.

Angular guards improve navigation and usability, but sensitive operations are independently checked by the Express backend.

### Application Routes

| Route | Component | Guard |
|---|---|---|
| `/login` | `Login` | Public |
| `/register` | `Register` | Public |
| `/dashboard` | `Dashboard` | `authGuard` |
| `/users` | `Users` | `groupAdminGuard` |
| `/groups` | `Groups` | `authGuard` |
| `/channels` | `Channels` | `authGuard` |
| `/profile` | `Profile` | `authGuard` |
| `/chat` | `Chat` | `authGuard` |
| `/reports` | `Reports` | `authGuard` |
| `/audit-log` | `AuditLog` | `adminGuard` |
| unknown route | Redirect to `/login` | Fallback |

## 7.4 Data Flow

REST-based application data follows:

```text

Angular Component

      ↓

AuthService / DataService

      ↓

HttpClient

      ↓

Express REST API

      ↓

Native MongoDB Node.js Driver

      ↓

MongoDB

```

Real-time communication follows:

```text

Chat Component

      ↓

SocketService

      ↓

socket.io-client

      ⇅

Socket.IO Node Server

      ↓

Channel Room + MongoDB Message Persistence

```

## 7.5 Models and Application Data

Fabulari uses the TypeScript model/interface files `user.ts`, `group.ts`, `channel.ts` and `request.ts` for core application structures, with additional TypeScript/JavaScript objects used for reports, messages and audit records.

Derived information such as age, system-ban display state, Group Admin status and enriched moderation information is calculated or added where required by the interface.

---

# 8. REST API Documentation

The Angular client communicates with the Node/Express backend over HTTP. All REST endpoints are mounted by Express under the `/api` base path, so the client uses `http://localhost:3000/api`. The development servers are:

| Application | Address |
|---|---|
| Angular client | `http://localhost:4200` |
| Express / Socket.IO server | `http://localhost:3000` |

## 8.1 Authentication and Users

| Method | Route | Parameters / Body | Return / Purpose |
|---|---|---|---|
| `GET` | `/api/bootstrap-status` | None | Returns whether first-user bootstrap is required. |
| `POST` | `/api/auth` | Username and password | Authenticates the account and returns current-user information on success. |
| `GET` | `/api/users` | None | Returns sanitized user records used by authorised views. |
| `GET` | `/api/users/:userId` | `userId` | Returns one current user record or an error such as `404` when unknown. |
| `POST` | `/api/users` | Registration data | Registers a user; performs first-user Super Admin bootstrap when required. |
| `PUT` | `/api/users/:userId/profile` | `userId`, DOB/profile image | Validates and updates editable profile information. |

Registration can be rejected for invalid input, duplicate identifiers, system-banned identifiers or identifiers recorded as permanently deleted.

## 8.2 Groups and Membership

| Method | Route | Parameters / Body | Return / Purpose |
|---|---|---|---|
| `GET` | `/api/groups` | None | Returns groups. |
| `PUT` | `/api/groups/:groupId` | `groupId`, acting GA and editable group fields | Updates a managed group and applies age/theme/admin rules. |
| `POST` | `/api/group-requests` | Group details and requester | Creates a group-creation request. |
| `GET` | `/api/group-requests` | Request context | Returns relevant group requests. |
| `PUT` | `/api/group-requests/:requestId` | `requestId`, `adminId`, action and optional reason | Verifies that the acting user is the Super Admin before approving/rejecting a group request; unauthorised attempts return `403`. |
| `POST` | `/api/groups/:groupId/join-requests` | `groupId`, requesting user | Creates a join request after eligibility checks. |
| `GET` | `/api/group-join-requests` | Request context | Returns relevant join requests. |
| `PUT` | `/api/group-join-requests/:requestId` | GA decision/reason | Approves/rejects a join request. |
| `PUT` | `/api/groups/:groupId/admins/:userId` | Group, target user and admin action | Promotes/demotes Group Admin status while enforcing the final-admin rule. |

## 8.3 Group Deletion Requests

| Method | Route | Parameters / Body | Return / Purpose |
|---|---|---|---|
| `POST` | `/api/group-deletion-requests` | Group, requesting GA and reason | Submits a group deletion request. |
| `GET` | `/api/group-deletion-requests` | Request context | Returns relevant group deletion requests. |
| `PUT` | `/api/group-deletion-requests/:requestId` | Super Admin decision/reason | Approves/rejects the deletion request. |

## 8.4 User Deletion Requests

| Method | Route | Parameters / Body | Return / Purpose |
|---|---|---|---|
| `POST` | `/api/user-deletion-requests` | Requesting GA, target user/group and reason | Submits an eligible user deletion request. |
| `GET` | `/api/user-deletion-requests` | Request context | Returns relevant user deletion requests. |
| `PUT` | `/api/user-deletion-requests/:requestId` | Super Admin decision/reason | Approves/rejects the request; approval performs protected cleanup and stores the deleted identifier. |

## 8.5 Channels

| Method | Route | Parameters / Body | Return / Purpose |
|---|---|---|---|
| `GET` | `/api/channels` | None | Returns channels. |
| `POST` | `/api/channels` | Parent group, name and acting GA | Direct GA channel creation. |
| `PUT` | `/api/channels/:channelId` | `channelId`, acting GA and new name | Edits an existing channel. |
| `DELETE` | `/api/channels/:channelId` | `channelId` and acting GA | Deletes a channel administered by the acting Group Admin and removes its stored MongoDB messages and related channel references. |
| `POST` | `/api/channel-requests` | Group, requester and proposed name | Creates a user channel proposal. |
| `GET` | `/api/channel-requests` | Request context | Returns relevant channel requests. |
| `PUT` | `/api/channel-requests/:requestId` | GA decision/reason | Approves/rejects a channel proposal. |

## 8.6 Reports and Moderation

| Method | Route | Parameters / Body | Return / Purpose |
|---|---|---|---|
| `POST` | `/api/reports` | Reporter, target user, group and reason | Creates a validated user report. |
| `GET` | `/api/reports` | Current-user/role context | Returns enriched reports for the relevant interface. |
| `PUT` | `/api/reports/:reportId` | Report ID, GA action and reason | Dismisses/actions a report or applies an eligible group ban. |
| `PUT` | `/api/reports/:reportId/system-ban` | Report ID, Super Admin and reason | Permanently system-bans a user from an eligible group-banned report. |

## 8.7 Audit

| Method | Route | Parameters / Query | Return / Purpose |
|---|---|---|---|
| `GET` | `/api/audit-logs` | `adminId` query parameter | Verifies that the acting user is the Super Admin before returning persistent audit records; unauthorised requests return `403`. |

Chat message submission is handled through Socket.IO rather than a REST message-submission endpoint.

---

# 9. Socket.IO Documentation

Socket.IO provides two-way communication between the Angular client and Node server.

| Event / responsibility | Direction | Purpose |
|---|---|---|
| `join channel` | Client → Server | Sends `{ channelId, username }`, joins/selects a channel-specific Socket.IO room and triggers history/presence updates. |
| `leave channel` | Client → Server | Leaves the specified channel room when the user changes channel. |
| `chat message` | Client → Server | Sends channel ID, text, username, user ID and optional Base64 image data. |
| `chat history` | Server → Client | Supplies stored MongoDB message history for the selected channel in chronological order. |
| `chat message` | Server → Clients | Broadcasts an accepted and persisted message only to clients in the relevant channel room. |
| `channel users` | Server → Clients | Sends the usernames currently present in the selected channel room. |
| `system message` | Server → Clients | Announces users joining or leaving the channel, including disconnects. |
| `typing` | Client → Server | Sends `{ channelId, username, isTyping }` to update transient typing state for the current room. |
| `typing users` | Server → Clients | Broadcasts the usernames currently typing in the selected channel room. |
| `chat error` | Server → Client | Returns image/message validation errors to the sender. |
| `disconnect` | Socket.IO lifecycle | Removes the disconnected user from room presence and causes updated presence/leave information to be broadcast. |

### Message Flow

```text

User selects channel

        ↓

Client joins Socket.IO room

        ↓

Server establishes room presence

        ↓

Client sends chat message

        ↓

Server validates user/channel/message/image

        ↓

Message persisted to MongoDB

        ↓

Server broadcasts to selected room

        ↓

Angular updates chat, typing/presence state and auto-scrolls

```

The room-based design prevents unrelated channels from receiving each other's messages.

---

# 10. Validation and Error Handling

Validation is performed on both the Angular client and Express server where appropriate.

| Area | Validation / protection |
|---|---|
| Registration | Required values, password length in UI, valid DOB, duplicate identifier, system-ban and deleted-identifier checks |
| Profile | Valid user, valid/non-future DOB, image validation |
| Groups | Required group data, valid minimum age, Group Admin permissions and final-admin protection |
| Membership | Age eligibility, membership state, group-ban state and duplicate pending requests |
| Channels | Valid group/member/admin state, required names, request status and rejection reasons; channel deletion is restricted to an administrator of the parent group |
| Reports | Valid same-group users, no self-reporting, duplicate/report-state checks and no GA self-action |
| Group bans | Membership/admin safety and blocked rejoining |
| System bans | Super Admin authority and eligible report state |
| Deletion | Super Admin protection, sole-GA protection and cleanup rules |
| Images | Image data/type validation and 3 MB client/server limit |
| Chat | Valid room/channel/user and useful chat errors |

The Angular interface displays useful errors rather than silently failing. Backend validation remains authoritative even when an invalid action is hidden by the UI.

---

# 11. Image Support

Fabulari supports both **profile images** and **chat images**.

Profile images can be uploaded/removed from the private Profile page and are persisted with user information. They appear as avatars beside live and historical chat messages where available, with an initial fallback when no profile image exists.

Chat images are selected through the Chat interface. The client verifies the image and size before converting it to Base64. The server performs corresponding validation before accepting the Socket.IO message. Valid images are persisted with message history and rendered in the appropriate room.

The implemented image limit is **3 MB**.

---

# 12. Testing

## 12.1 Testing Methodology

Fabulari uses three complementary levels of automated testing: **unit/component testing, integration testing and end-to-end testing**.

### Unit / Component Testing

Angular frontend functionality is tested using **Vitest**, Angular's testing environment and `TestBed`.

These tests isolate Angular components and their behaviour using controlled test data and mocked service responses where appropriate. They verify component creation, validation, state changes, role-dependent behaviour and successful/error response handling without requiring the complete application stack to run.

### Integration Testing

The Node/Express backend is tested using Node.js's built-in `node:test` runner and `assert`.

The integration tests send real HTTP requests to the running Express API at:

```text
http://localhost:3000/api
```

These tests verify that routes, request handling, validation, application data and backend responses work together correctly.

The backend server and MongoDB must therefore be running before the integration tests are executed.

The tests are designed to avoid destructive changes to persistent application data where possible.

### End-to-End Testing

**Playwright** is used for browser-based end-to-end testing.

These tests interact with the running Angular application in the same way as a user. They enter login credentials, navigate protected routes, verify visible feedback, check route guards and confirm that authenticated session state survives a browser page reload.

The Angular client and Node/Express backend must both be running for the Playwright tests.

Manual testing was additionally used for multi-account behaviour, Socket.IO real-time communication, MongoDB persistence and role-specific workflows that are more naturally demonstrated using multiple active users.

---

## 12.2 Automated Test Results

| Test Level | Framework / Tool | Tests | Result |
|---|---|---:|---|
| Angular unit/component | Vitest + Angular TestBed | 35 | **PASS** |
| Node/Express integration | Node `node:test` + `assert` | 36 | **PASS** |
| End-to-end | Playwright | 8 | **PASS** |
| **Total** |  | **79** | **79/79 PASS** |

---

### Angular Unit / Component Tests

Thirteen Angular test files contain **35 passing tests**. All 12 Angular components have at least two dedicated component tests, covering component creation, initialization, data loading, role-based behaviour, state updates, navigation and interaction with mocked services. The suite also retains the existing Group model test.

Run from the `client` directory:

```bash
ng test --watch=false
```

Final result:

```text
Test Files  13 passed (13)
Tests       35 passed (35)
```

---

### Node/Express Integration Tests

The backend integration suite contains **36 passing tests**. All **33 Express API routes** have at least one automated integration test.

| Automated Test | Behaviour Verified |
|---|---|
| Bootstrap status | Returns a valid boolean `bootstrapRequired` state |
| Users endpoint | Returns the users collection as an array |
| Groups endpoint | Returns the groups collection as an array |
| Channels endpoint | Returns the channels collection as an array |
| Group requests endpoint | Returns group requests as an array |
| Group join requests endpoint | Returns membership requests as an array |
| Channel requests endpoint | Returns channel requests as an array |
| Group deletion requests endpoint | Returns group deletion requests as an array |
| User deletion requests endpoint | Returns user deletion requests as an array |
| Reports endpoint | Returns reports as an array |
| Audit logs authorization | Unauthorised audit-log access returns `403` |
| Audit logs endpoint | Super Admin can retrieve audit records as an array |
| Invalid login | Invalid credentials return `valid: false` |
| Unknown user lookup | Unknown user returns `404` |
| Invalid registration | Missing required registration fields are rejected |
| Unknown-user profile update | Profile update for a nonexistent user returns `404` |
| Future DOB validation | Future date of birth is rejected |
| Invalid group request | Unknown requester is rejected |
| Invalid join request | Unknown group is rejected |
| Invalid group deletion request | Unknown requester is rejected |
| Group request authorization | Unauthorised group-request action returns `403` |
| Invalid channel request | Unknown requester is rejected |
| Invalid channel edit | Unknown channel returns `404` |
| Invalid channel deletion | Unknown channel returns `404` |
| Channel deletion authorization | Non-Group-Admin deletion attempt returns `403` |
| Invalid user deletion request | Unknown requester is rejected |
| Invalid report submission | Unknown reporting user is rejected |
| Group deletion request action | Unknown deletion request returns `404` after Super Admin authorization |
| Group update | Unknown group returns `404` |
| Group join request action | Unknown join request returns `404` |
| Channel creation | Unknown group returns `404` |
| Channel request action | Unknown channel request returns `404` |
| Group Admin update | Unknown user or group returns `404` |
| User deletion request action | Unknown deletion request returns `404` after Super Admin authorization |
| Report action | Unknown report returns `404` |
| System-ban escalation | Unknown report returns `404` |

Run from the `server` directory while the backend and MongoDB are running:

```bash
node --test api.test.js
```

Final result:

```text
tests 36
pass 36
fail 0
```

These tests exercise the actual Express API rather than testing isolated helper functions, so they are classified as **integration tests**.

---

### Playwright End-to-End Tests

The Playwright suite contains **8 passing browser-based tests**.

| E2E Test | Behaviour Verified |
|---|---|
| Successful login | Valid credentials authenticate the user and open the Dashboard |
| Invalid login | Invalid credentials display the correct error and remain on Login |
| Authentication guard | Unauthenticated access to a protected route redirects to Login |
| Profile access | Authenticated user can access their Profile and see their username |
| Groups access | Authenticated user can access the Groups page |
| Channels access | Authenticated user can access the Channels page |
| Reports access | Authenticated user can access the Reports page |
| Session persistence | Logged-in state remains available after a browser page reload |

The test credentials are supplied through environment variables rather than being hard-coded into the test file.

With the Angular client and Node server running, execute from the project root on Windows CMD:

```bat
set E2E_USERNAME=user1
set E2E_PASSWORD=password123
npx playwright test
```

If different credentials are being used for the E2E test account, replace the two environment-variable values accordingly.

Final result:

```text
8 passed
```

---

## 12.3 Testing Summary

The final automated test suite contains **79 passing tests across all three required testing levels**:

```text
Angular unit/component testing       35 passed
Node/Express integration testing     36 passed
Playwright end-to-end testing         8 passed
                                      ---------
Total                                79 passed
Failures                              0
```

This testing approach checks individual frontend behaviour, integration between backend routes and application data, and complete browser-level user workflows.

---

# 13. Manual Testing

Important workflows manually verified during development include:

| Area | Verified behaviour |
|---|---|
| Accounts | Super Admin bootstrap, registration, login, system-ban blocking, deleted-identifier blocking |
| MongoDB | Data remains after server restart |
| Groups | Creation approval/rejection, editing, age rules, inherited themes |
| Membership | Age rejection, join approval/rejection, group-ban rejoin blocking |
| Group Admin | Promotion, demotion, membership preservation, final-admin protection |
| Channels | User proposals, rejection reasons, GA approval, direct creation, editing and GA channel deletion, including MongoDB message cleanup |
| Profiles | DOB editing, automatic age recalculation, profile image upload/removal |
| User deletion | GA request, Super approval/rejection and safety checks |
| Group deletion | GA request and Super approval/rejection |
| Reports | Submission, dismissal, GA moderation and self-action protection |
| Bans | Group bans, system-ban escalation, and blocked login for a system-banned account were manually verified |
| Audit | Persistent records, action/type and date filtering, plus 10/25/50-entry client-side pagination |
| Chat | Room-isolated text chat, image chat, avatars, presence, GA indicator, join/leave notifications, auto-scroll and live typing indicators between users |

---

# 14. Design Documents and Storyboards

The final storyboards below represent the completed Fabulari interface and role-based workflows. PNG exports are stored in the repository's `design/` folder.

## 14.1 Login

![Login Storyboard](design/Login.drawio.png)

Provides username/password login and navigation to registration.

## 14.2 Register

![Register Storyboard](design/Register.drawio.png)

Provides account registration and navigation back to login.

## 14.3 Profile

![Profile Storyboard](design/Profile.drawio.png)

Shows the private profile and edit workflow, including profile image and date of birth.

## 14.4 User Dashboard

![User Dashboard Storyboard](design/User%20Dashboard.drawio.png)

Shows user-level navigation and access to the main Fabulari functions.

## 14.5 User Groups

![User Groups Storyboard](design/User%20Groups.drawio.png)

Shows group discovery, group requests, join requests and request history.

## 14.6 User Channels

![User Channels Storyboard](design/User%20Channels.drawio.png)

Shows accessible channels and the ordinary-user channel proposal workflow.

## 14.7 User Reports

![User Reports Storyboard](design/User%20Reports.drawio.png)

Shows the user reporting workflow.

## 14.8 User Open Chat

![User Open Chat Storyboard](design/User%20Open%20Chat.drawio.png)

Shows channel chat, group theme context, image messaging and room presence. The implemented interface also provides a live typing indicator and accessible live status updates.

## 14.9 Group Admin - Groups

![Group Admin - Groups Storyboard](design/GroupAdmin%20Groups.drawio.png)

Shows group editing, join requests, member administration and group deletion requests.

## 14.10 Group Admin - Channels

![Group Admin - Channels Storyboard](design/GroupAdmin%20Channels.drawio.png)

Shows direct channel creation, channel request decisions and channel-name editing. The final implementation additionally allows a Group Admin to delete an existing channel belonging to a group they administer.

## 14.11 Group Admin - Reports

![Group Admin - Reports Storyboard](design/GroupAdmin%20Reports.drawio.png)

Shows group-level report moderation and banned-user visibility.

## 14.12 Group Admin - Users

![Group Admin - Users Storyboard](design/GroupAdmin%20Users.drawio.png)

Shows Group Admin user management and the user-deletion request workflow.

## 14.13 Super Admin Dashboard

![Super Admin Dashboard Storyboard](design/Super%20Admin%20Dashboard.drawio.png)

Shows system-level Super Admin navigation.

## 14.14 Super Admin - Audit Log

![Super Admin - Audit Log Storyboard](design/Superadmin%20Audit%20Log.drawio.png)

Shows persistent audit records with action/type and date filtering. The implemented interface additionally paginates records and allows 10, 25 or 50 entries per page.

## 14.15 Super Admin - Channels

![Super Admin - Channels Storyboard](design/Superadmin%20Channels.drawio.png)

Shows the Super Admin channel overview.

## 14.16 Super Admin - Groups

![Super Admin - Groups Storyboard](design/Superadmin%20Groups.drawio.png)

Shows group-creation and group-deletion request management.

## 14.17 Super Admin - Reports

![Super Admin - Reports Storyboard](design/Superadmin%20Reports.drawio.png)

Shows system-level reports, permanently banned accounts and system-ban escalation.

## 14.18 Responsive Design

![Responsive Design Storyboard](design/Responsive%20Design.drawio.png)

Shows how the interface adapts between desktop and smaller displays.

















# 15. UI/UX, Usability and Accessibility

Fabulari uses consistent branding, a persistent light navigation bar, Bootstrap-based responsive layouts, role-aware controls, clear headings/form labels, readable typography, understandable errors and useful empty/status states.

The interface hides actions that are irrelevant to the current role. Group-specific checks prevent a Group Admin from receiving administration controls for an unrelated group.

Status information is surfaced visually where useful, including request states, Group Admin indicators and system-ban state.

The chat interface combines channel selection, group/theme context, message history, sender avatars, online presence, image input, automatic scrolling and live typing status without requiring separate pages for each chat action. Chat controls use associated labels, semantic `main`/`section`/`article`/`aside` structure, useful alternative text and ARIA live regions for dynamic messages, errors, presence and typing state. Keyboard focus is made more visible with `:focus-visible` styling.

Subtle entrance animations are used for the chat page, cards, new messages, images, attachments and presence changes. A `prefers-reduced-motion` media query disables meaningful motion for users who request reduced motion.

The Audit Log uses a responsive table, labelled filters, accessible pagination controls and live page/result information. Pagination limits rendered records to 10, 25 or 50 entries per page.

The responsive design adapts the main interface for desktop and smaller displays.

---

# 16. Creativity, Complexity and Scalability

Fabulari extends the required chat functionality with additional real-time, usability and efficiency features. Angular signals are used throughout the application, while the Audit Log uses both `signal()` and `computed()` state for reactive pagination calculations.

The real-time chat includes an additional Socket.IO typing workflow alongside message broadcasting and presence. Typing state is temporary rather than stored in MongoDB, preventing unnecessary persistent writes for short-lived UI state.

The interface includes subtle animations for messages, cards, images, attachments and presence changes, while `prefers-reduced-motion` provides an accessibility-aware alternative. Chat and Audit Log screens also include semantic HTML, associated labels, ARIA live/status regions and visible keyboard focus behaviour.

For larger datasets, the Audit Log limits DOM rendering through client-side pagination, and MongoDB indexes support frequently used lookup paths and chronological channel-message retrieval. The current Audit Log still retrieves the full audit array from the API, so this is a rendering optimisation rather than full server-side pagination. For substantially larger production data, the next step would be MongoDB cursor or `skip()`/`limit()` pagination and targeted document updates instead of whole-collection persistence.

These additions improve real-time UX, accessibility, maintainability and performance while preserving the existing tested assignment workflows.

---

# 17. Comments and Naming

The project uses descriptive component, service, variable and function names with consistent formatting and indentation. File and function names describe their purpose rather than relying on unclear abbreviations.

Examples include `getGroupMembers`, `isGroupAdmin`, `canRequestDeletion`, `updateProfile`, `getSystemBannedAccounts`, `groupDeletionRequests`, `deletedIdentifiers` and `systemBans`.

Comments document functions and important or non-obvious behaviour. Frontend Angular responsibilities, REST/database responsibilities and Socket.IO responsibilities are kept in logical files/services to make the code easier to understand and maintain.

---

# 18. Final Implementation Summary

Fabulari is implemented as a persistent role-based community chat application using Angular, Node.js/Express, native MongoDB and Socket.IO.

The completed system integrates authentication, groups, age-controlled membership, channels, Group Admin management, profiles/profile images, request workflows, controlled user/group deletion, reports, group and permanent system bans, audit logging, inherited themes and real-time room-isolated text/image chat with avatars, presence, join/leave notifications and typing indicators. The final interface also includes accessibility-aware animations, semantic/ARIA improvements, signal-based audit pagination and MongoDB indexes for common lookup paths.

The final automated regression run passes **79/79 tests** with **0 failures**: 35 Angular unit/component tests, 36 Node/Express integration tests and 8 Playwright end-to-end tests. All 12 Angular components have at least two dedicated component tests, and all 33 Express API routes have automated integration-test coverage.