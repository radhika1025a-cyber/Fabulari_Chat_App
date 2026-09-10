# Fabulari - Phase 2 Documentation

**Snumber:** s5423984  
**Name:** Radhika Agarwal  
**Workshop Time:** 9am Thursday  
**GitHub Repository:**  
https://github.com/radhika1025a-cyber/Fabulari_Chat_App

---

# 1. Project Overview

Fabulari is a full-stack chat application developed using MongoDB, Express, Angular 20+, Node.js, and Socket.IO.

The application provides role-based functionality for three permission levels:

- **User**
- **Group Admin**
- **Super Admin**

The interface and available controls change according to the logged-in user's role and group-specific permissions.

The application includes authentication, registration, role-based navigation, group and channel management, request and approval workflows, user profile functionality, user administration, audit logging, and a chat interface.

Persistent application data is being migrated to MongoDB using the **standard native MongoDB Node.js driver**. **Mongoose is not used or permitted.**

The completed application will provide persistent MongoDB storage, real-time Socket.IO chat, text and image messaging, room presence, join/leave notifications, validation, error handling, automated testing, responsive UI/UX, and accessibility-conscious design.

---

# 2. Git Development Strategy

**Repository:**  
https://github.com/radhika1025a-cyber/Fabulari_Chat_App

```text
RadhikaAgarwal_s5423984_FabulariApp/
├── client/
├── server/
│   ├── db.js
│   └── data/
├── design/
├── Fabulari_storyboards_s5423984.drawio
├── Phase1.md
├── Phase2.md
└── .gitignore
```

| Practice | Approach |
|---|---|
| Main branch | Keep stable and working. |
| Development | Make changes in logical units and use feature branches where appropriate. |
| Commits | Use clear commit messages describing meaningful changes. |
| Testing | Test important functionality before committing and pushing. |
| Conflicts | Review and resolve conflicts rather than overwriting changes blindly. |
| `.gitignore` | Exclude generated/unnecessary files such as `node_modules`, Angular cache, editor settings, and environment files. |
| Remote | Push development to the private GitHub repository at appropriate intervals. |
| Version history | Git history provides evidence of development progress and design decisions. |

---

# 3. Specifications and Functional Requirements

## 3.1 Authentication and Accounts

The application must support:

- user registration
- username/password login
- first-run Super Admin bootstrap
- only one Super Admin
- LocalStorage storage of the logged-in user
- logout
- route protection
- user-friendly login errors
- date of birth capture
- dynamic age calculation
- private user profiles
- a final unique email identifier where required by the supplied specification
- prevention of reuse of permanently banned email addresses

The first registered account is created as the Super Admin. After the Super Admin exists, the bootstrap option is not displayed again.

New ordinary accounts are created with the `user` role.

The server does not return passwords when user data is requested by the Angular client.

## 3.2 Roles and Permissions

### User

A User can:

- register and log in
- view their private profile
- browse available groups
- browse channels available through their group memberships
- request creation of a new group
- request to join a group
- request creation of a new channel/room in a group they belong to
- view their own pending and rejected requests
- access chat rooms available through their group memberships
- send text and image messages once real-time chat is fully implemented

### Group Admin

A Group Admin can:

- perform all normal User functions
- manage groups they administer
- view group members
- action join requests for groups they administer
- approve or reject channel requests for groups they administer
- add channels to groups they administer where required
- promote an existing group member to Group Admin
- demote another Group Admin while ensuring the group retains at least one admin
- administer any group in which their user ID appears in the group's admin list
- perform group-level moderation functions required by the final specification

### Super Admin

The Super Admin can:

- access system-level administration
- view all users
- action new-group requests
- delete permitted users
- access the audit log
- perform system-wide moderation/ban functions required by the specification
- view permanently banned system accounts where required

## 3.3 Group Creation

A user can request creation of a group.

A group creation request includes:

- group name/title
- description
- minimum age
- colour theme
- requester ID
- request status
- rejection reason where applicable
- timestamps

The Super Admin reviews group requests.

If approved:

- the group is created
- the requester is added as a member
- the requester becomes the default Group Admin
- the group ID is added to the user's group list
- the request is marked approved

If rejected:

- a rejection reason is required
- the request is marked rejected
- the user can view the rejection reason

## 3.4 Group Joining

Users request to join groups rather than being invited by Group Admins.

The server checks:

- the group exists
- the user exists
- the requester is not the Super Admin
- the user is not already a member
- the user meets the group's minimum age requirement
- no duplicate pending join request exists

Under-age users are rejected before a join request is created.

A Group Admin can approve or reject join requests only for groups they administer.

On approval:

- the user is added to `group.members`
- the group ID is added to `user.groups`
- the user gains access to all existing channels in the group
- the request is marked approved

On rejection:

- a reason is required
- the request is marked rejected

## 3.5 Group Administration

A group:

- must always have at least one Group Admin
- may have multiple Group Admins
- may have zero or more channels
- has a minimum age
- has a colour theme
- has no group profile picture

An existing Group Admin can promote an existing group member to Group Admin.

A Group Admin can demote another Group Admin provided another admin remains.

When an admin is demoted:

- they remain a group member
- they are removed only from the group's admin list
- their overall role returns to `user` only if they do not administer any other group

The group minimum age applies to all channels in the group.

If the minimum age is raised, existing members who no longer meet the age requirement must be removed as required by the final specification.

## 3.6 Channels / Rooms

Channels belong to a parent group.

The application supports:

- viewing channels
- Group Admin channel creation
- user channel requests
- Group Admin approval/rejection of channel requests
- mandatory rejection reason
- automatic channel access through group membership
- no separate per-channel join process

When a channel is created:

- the parent group must exist
- the creator must have suitable Group Admin permissions where required
- current group members automatically receive access
- the channel inherits the parent group's colour theme

When a new user later joins a group, they receive access to all existing channels in that group.

The final implementation also requires appropriate room editing/deletion behaviour according to the supplied specification.

## 3.7 Requests and Approval Rules

General request rules include:

- pending requests cannot be cancelled
- rejected requests require a reason
- users can view their own pending requests
- users can view their own rejected requests
- approval is limited to the correct administrative role
- no self-approval where the supplied specification prohibits it

| Action | Requested by | Actioned by |
|---|---|---|
| New group | User | Super Admin |
| Join group | User | Group Admin |
| New channel/room | User / group member | Group Admin |
| Group deletion | Group Admin | Super Admin |
| System-wide ban | Group Admin after report | Super Admin |

## 3.8 User Deletion and Moderation

The Super Admin can delete permitted users.

Deletion currently:

- prevents deletion of the Super Admin
- prevents deletion of a Group Admin who is the only admin of a group
- removes the user from group membership
- removes the user from group admin lists where safe
- removes the user from channel membership
- removes associated request data
- removes the user record

The final moderation model distinguishes:

### System-wide ban

- requires a report
- is performed by the Super Admin
- permanently removes the account
- prevents reuse of the banned email address

### Group-level ban

- is performed by a Group Admin
- removes the user from that group only
- does not remove unrelated account/group memberships

## 3.9 Profile

The Profile page is private and displays the logged-in user's current information.

Current fields displayed include:

- username
- date of birth
- calculated age
- role
- groups
- channels

The Profile component loads LocalStorage information immediately and refreshes the latest user record from the server.

All profile fields except the unique email identifier must be editable where required by the final specification.

## 3.10 Audit Log

The Super Admin has access to an Audit Log page.

The final audit log must:

- store significant system events
- display date/time
- display action/type
- display event details
- support filtering by type
- be ordered by date
- remain restricted to Super Admin access

Events to record include suitable administrative actions such as:

- registrations
- group request actions
- membership request actions
- channel request actions
- Group Admin promotion/demotion
- user deletion/ban actions
- other important administrative events

## 3.11 Chat and Real-Time Communication

The application contains a Chat interface.

The completed chat functionality must support:

- Socket.IO room joining
- Socket.IO room leaving
- real-time text messages
- real-time image messages
- presence list showing users currently in the room
- join system notifications
- leave system notifications
- a visible Group Admin indicator when an admin is chatting in their own group
- persisted message history where required

---

# 4. Current Implemented Functionality

## 4.1 Super Admin Bootstrap

The application checks whether users exist.

If no users exist:

- registration is shown as Super Admin bootstrap
- the first account receives the `superAdmin` role

Once the first account exists:

- bootstrap is no longer shown
- later registrations receive the normal `user` role

## 4.2 Registration and Age

Registration currently requires:

- username
- password
- date of birth

The server rejects:

- missing required values
- invalid date of birth
- future date of birth
- duplicate usernames

Age is calculated dynamically from date of birth.

## 4.3 Login and User State

Login sends credentials to the Express API.

A successful response contains sanitized user data, including:

- user ID
- username
- DOB
- calculated age
- role
- groups
- channels

The response is stored in LocalStorage under `user`.

Logout clears the stored user and returns to the login page.

## 4.4 Route Guards

The application currently uses:

- `authGuard` for authenticated routes
- `adminGuard` for administrative routes

Backend routes also perform permission checks for sensitive group/admin actions.

## 4.5 Group Requests

Users can submit group requests containing:

```json
{
  "requesterId": 2,
  "name": "group1",
  "description": "Example group",
  "minimumAge": 15,
  "colorTheme": "#0d6efd"
}
```

The Super Admin can approve or reject requests.

Approved requests create the group and make the requester its first Group Admin.

## 4.6 Join Requests and Age Checks

Users can request to join groups.

The server validates age before creating the request.

Relevant Group Admins can approve/reject pending requests.

Approved users automatically receive access to the group's existing channels.

## 4.7 Channel Management

The Channels page supports:

- available-channel display
- Group Admin direct channel creation
- channel requests by ordinary group members
- Group Admin approval/rejection
- request status/history
- automatic membership/access based on group membership

Manual assignment of individual users to channels was removed because group membership grants channel access.

## 4.8 Group Admin Promotion and Demotion

The Groups page contains Group Administration controls.

An admin can:

- view members
- identify current admins
- promote a member
- demote an admin where another admin remains

A server endpoint updates both the group's admin list and the affected user's current role.

A single-user refresh endpoint allows already logged-in clients to refresh their current role from the server.

## 4.9 User Administration and Deletion

The Users page provides:

- user list
- DOB
- age
- role
- group assignments
- channel assignments
- deletion controls for Super Admin

The Super Admin account is protected.

## 4.10 Profile Page

A Profile component has been added and is available through a protected route.

It retrieves current user information and displays account details.

## 4.11 Chat Page

A Chat component has been created with:

- chat heading
- message area
- message input
- Send button

Socket.IO functionality will be connected to this interface.

## 4.12 Audit Log Page

An Audit Log component has been created with:

- Date
- Action
- Details

The API route and page location exist. Event population and filtering remain to be completed.

## 4.13 Navigation and UI

The application includes:

- Fabulari logo
- persistent navbar
- role-aware navigation
- dashboard
- Groups page
- Channels page
- Users page
- Profile page
- Chat page
- Audit Log page

Redundant request shortcuts were removed from the dashboard because the corresponding request workflows already exist inside the Groups and Channels pages.

---

# 5. Data Structures

## 5.1 User

| Field | Type | Purpose |
|---|---|---|
| `id` | Number / MongoDB identifier | User identifier. |
| `username` | String | Current login/display identifier. |
| `email` | String | Final unique account identifier where implemented. |
| `password` | String | Authentication password. |
| `dob` | String/Date | Date of birth. |
| `role` | String | `user`, `groupAdmin`, or `superAdmin`. |
| `groups` | Array | Associated group IDs. |
| `channels` | Array | Associated channel IDs. |

Example:

```json
{
  "id": 2,
  "username": "user1@com.au",
  "password": "123",
  "dob": "1971-01-01",
  "role": "groupAdmin",
  "groups": [101],
  "channels": [201]
}
```

## 5.2 Group

| Field | Type | Purpose |
|---|---|---|
| `id` | Number / MongoDB identifier | Group identifier. |
| `name` | String | Group name. |
| `description` | String | Group description. |
| `minimumAge` | Number | Minimum age required to join. |
| `colorTheme` | String | Group colour theme. |
| `members` | Array | Member user IDs. |
| `admins` | Array | Group Admin user IDs. |

## 5.3 Channel

| Field | Type | Purpose |
|---|---|---|
| `id` | Number / MongoDB identifier | Channel identifier. |
| `name` | String | Channel name. |
| `groupId` | Number / MongoDB identifier | Parent group. |
| `createdBy` | User ID | Creator/approving admin. |
| `requestedBy` | User ID / null | Original requester where applicable. |
| `members` | Array | Current member IDs. |

## 5.4 Group Request

| Field | Purpose |
|---|---|
| `id` | Request identifier. |
| `requesterId` | User submitting the request. |
| `name` | Requested group name. |
| `description` | Requested description. |
| `minimumAge` | Requested age limit. |
| `colorTheme` | Requested colour theme. |
| `status` | `pending`, `approved`, or `rejected`. |
| `reason` | Rejection reason where applicable. |
| `createdAt` | Creation date/time. |
| `actionedAt` | Approval/rejection date/time. |

## 5.5 Group Join Request

| Field | Purpose |
|---|---|
| `id` | Request identifier. |
| `groupId` | Requested group. |
| `requesterId` | User requesting membership. |
| `status` | Request status. |
| `reason` | Rejection reason where applicable. |
| `createdAt` | Request date/time. |
| `actionedAt` | Action date/time. |

## 5.6 Channel Request

| Field | Purpose |
|---|---|
| `id` | Request identifier. |
| `requesterId` | Requesting user. |
| `groupId` | Parent group. |
| `name` | Requested channel name. |
| `status` | Request status. |
| `reason` | Rejection reason where applicable. |
| `createdAt` | Creation date/time. |
| `actionedAt` | Action date/time. |

## 5.7 Audit Log

| Field | Purpose |
|---|---|
| `_id` / `id` | Unique audit entry. |
| `date` | Event date/time. |
| `type` | Filterable event type. |
| `action` | Action performed. |
| `details` | Human-readable details. |
| `actorId` | User responsible for the event where relevant. |

## 5.8 Message

| Field | Purpose |
|---|---|
| `_id` | MongoDB message identifier. |
| `channelId` | Channel/room. |
| `senderId` | Sender. |
| `content` | Text content. |
| `image` | Image data/reference where applicable. |
| `messageType` | Text, image, or system. |
| `timestamp` | Date/time sent. |

---

# 6. MongoDB Storage

The completed application stores all relevant persistent data in MongoDB.

The teacher has specified that the **standard Node.js MongoDB driver** must be used.

Mongoose is not permitted.

The installed server dependency is:

```text
mongodb@7.6.0
```

The database connection is implemented with:

```js
const { MongoClient } = require('mongodb');
```

Current local connection:

```text
mongodb://127.0.0.1:27017
```

Database:

```text
fabulari
```

MongoDB Compass is used to inspect collections and persisted data during development.

## 6.1 Collections

The planned/required collection structure includes:

```text
users
groups
channels
groupRequests
groupJoinRequests
channelRequests
auditLogs
messages
```

Additional collections may be used where required, for example:

```text
reports
bannedUsers
```

## 6.2 Migration

The existing JSON persistence mechanism is being replaced by MongoDB.

Migration will be completed incrementally to preserve currently working functionality:

1. establish MongoDB connection
2. migrate users
3. migrate groups
4. migrate channels
5. migrate request data
6. migrate audit data
7. add persisted message data
8. remove remaining JSON dependencies
9. verify persistence after server restart
10. verify collections through MongoDB Compass

---

# 7. Angular Architecture

## 7.1 Components

| Component | Purpose |
|---|---|
| `App` | Root component and router outlet. |
| `Login` | User authentication interface. |
| `Register` | User registration and Super Admin bootstrap. |
| `Dashboard` | Role-specific landing page. |
| `Navbar` | Persistent navigation, current username and logout. |
| `Users` | User administration and deletion controls. |
| `Groups` | Group browsing, requests, join requests and Group Admin management. |
| `Channels` | Channel browsing, creation, requests and approval workflow. |
| `Profile` | Private current-user profile. |
| `Chat` | Chat interface. |
| `AuditLog` | Super Admin audit log interface. |

## 7.2 Services

### AuthService

Handles:

- login
- retrieval of LocalStorage user state
- logout

### DataService

Handles REST communication for:

- bootstrap status
- users
- single-user refresh
- registration
- deletion
- groups
- group requests
- join requests
- Group Admin promotion/demotion
- channels
- channel requests
- audit logs

### SocketService

Will handle:

- Socket.IO connection
- join room
- leave room
- text messages
- image messages
- presence
- join/leave notifications
- additional real-time events

## 7.3 Models

The application will use TypeScript interfaces/models where appropriate for:

- User
- Group
- Channel
- GroupRequest
- GroupJoinRequest
- ChannelRequest
- Message
- AuditLog
- Report/Ban data where required

## 7.4 Guards

### authGuard

Restricts protected pages to authenticated users.

### adminGuard

Restricts appropriate administrative pages.

Backend permission checks are also used for sensitive actions.

## 7.5 Routes

| Route | Component | Access |
|---|---|---|
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/dashboard` | Dashboard | Authenticated |
| `/users` | Users | Administrative |
| `/groups` | Groups | Authenticated |
| `/channels` | Channels | Authenticated |
| `/profile` | Profile | Authenticated |
| `/chat` | Chat | Authenticated |
| `/audit-log` | AuditLog | Administrative |

## 7.6 Data Flow

Standard application data:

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

Real-time data:

```text
Chat Component
        ↓
SocketService
        ↓
Socket.IO Client
        ⇅
Socket.IO Server
        ↓
MongoDB message persistence
```

---

# 8. REST API Documentation

All REST routes are mounted under:

```text
/api
```

Angular runs on port `4200`.

Node/Express runs on port `3000`.

## 8.1 Authentication and Users

| Method | Route | Data | Purpose |
|---|---|---|---|
| GET | `/api/bootstrap-status` | None | Check whether Super Admin bootstrap is required. |
| POST | `/api/auth` | `username`, `password` | Authenticate a user. |
| GET | `/api/users` | None | Retrieve sanitized users. |
| GET | `/api/users/:userId` | `userId` | Retrieve one current user. |
| POST | `/api/users` | registration fields | Register/bootstrap a user. |
| DELETE | `/api/users/:userId` | `adminId` | Delete a permitted user. |

## 8.2 Groups and Requests

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/groups` | Retrieve groups. |
| POST | `/api/group-requests` | Submit a group creation request. |
| GET | `/api/group-requests` | Retrieve group requests. |
| PUT | `/api/group-requests/:requestId` | Approve/reject group request. |
| POST | `/api/groups/:groupId/join-requests` | Submit group join request. |
| GET | `/api/group-join-requests` | Retrieve join requests. |
| PUT | `/api/group-join-requests/:requestId` | Approve/reject join request. |
| PUT | `/api/groups/:groupId/admins/:userId` | Promote/demote Group Admin. |

## 8.3 Channels and Requests

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/channels` | Retrieve channels. |
| POST | `/api/channels` | Create channel for a managed group. |
| POST | `/api/channel-requests` | Submit channel request. |
| GET | `/api/channel-requests` | Retrieve channel requests. |
| PUT | `/api/channel-requests/:requestId` | Approve/reject channel request. |

## 8.4 Audit Logs

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/audit-logs` | Retrieve audit log data. |

## 8.5 Messages

Planned/final message history endpoints will be documented after the messaging implementation is final.

Possible REST responsibilities include:

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/channels/:channelId/messages` | Retrieve channel history. |
| POST | `/api/channels/:channelId/messages` | Persist a message where required. |

The final documentation will contain the actual routes used by the completed application.

---

# 9. Socket.IO Documentation

Socket.IO is used for real-time communication.

Required behaviour includes:

- text-message broadcast
- image-message broadcast
- joining rooms
- leaving rooms
- presence updates
- user-joined notifications
- user-left notifications
- other real-time functionality required by the final implementation

The final event table will be updated to match the actual implementation.

| Event | Direction | Purpose |
|---|---|---|
| `join channel` | Client → Server | Join a Socket.IO room. |
| `leave channel` | Client → Server | Leave a room. |
| `chat message` | Client ↔ Server | Send/broadcast text. |
| `image message` | Client ↔ Server | Send/broadcast image. |
| `room users` | Server → Client | Update room presence. |
| `user joined` | Server → Client | Join notification. |
| `user left` | Server → Client | Leave notification. |

---

# 10. Validation and Error Checking

Validation is performed on both the frontend and backend where appropriate.

Current validation includes:

- required registration fields
- invalid/future DOB detection
- duplicate username checking
- required group details
- valid minimum age
- group membership checks
- age eligibility checks
- duplicate pending request checks
- mandatory rejection reasons
- Group Admin permission checks
- prevention of groups with zero admins
- protected Super Admin account
- safe user deletion rules

Further validation will cover:

- unique email
- MongoDB operation errors
- message validation
- room access validation
- Socket.IO events
- image validation
- moderation/report inputs
- user-friendly client error messages

---

# 11. Image Support

The application must support the required image functionality.

Chat image functionality will include:

- user image selection
- input/file validation
- transfer through the chosen socket/data workflow
- real-time display in chat
- persistence where required
- graceful handling of failed or invalid image operations

The final storage/transfer method will be documented once implemented.

---

# 12. Testing

## 12.1 Testing Methodology

Testing will include:

- Angular frontend automated tests
- Node/Express backend automated tests
- end-to-end automated tests
- Socket.IO testing
- manual multi-browser testing
- MongoDB persistence verification

The Phase 2 rubric requires significant automated testing on both Angular and the Node.js backend as well as E2E testing.

## 12.2 Automated Test Table

This table will be updated with actual completed test results.

| Test Area | Test | Type | Result |
|---|---|---|---|
| Login | Valid user can log in | Angular/E2E | To be completed |
| Login | Invalid login shows feedback | Angular/E2E | To be completed |
| Guards | Protected page blocks unauthenticated user | Angular | To be completed |
| Bootstrap | First user becomes Super Admin | Backend/E2E | To be completed |
| Registration | Invalid DOB is rejected | Backend | To be completed |
| Group request | User can submit request | Backend/E2E | To be completed |
| Group approval | Super Admin can approve group | Backend/E2E | To be completed |
| Join age | Under-age user cannot join | Backend/E2E | To be completed |
| Join approval | Group Admin approves eligible user | Backend/E2E | To be completed |
| Channel | Group Admin can add channel | Backend/E2E | To be completed |
| Channel request | Member request can be approved/rejected | Backend/E2E | To be completed |
| Admin role | Member can be promoted | Backend/E2E | To be completed |
| Admin role | Last admin cannot be removed | Backend | To be completed |
| Delete user | Super Admin can delete permitted user | Backend/E2E | To be completed |
| MongoDB | Data persists after restart | Backend/manual | To be completed |
| Socket chat | Text message reaches room clients | Socket/E2E | To be completed |
| Socket presence | Join/leave presence updates | Socket/E2E | To be completed |
| Images | Image can be sent/displayed | Socket/E2E | To be completed |

Instructions for running tests will be included after the testing setup is final.

---

# 13. Design Documents and Storyboards

The final storyboards will be recreated after the application implementation is complete so that the design documentation accurately reflects the final UI and workflows.

The design set will cover the final implemented screens and major workflows, including:

- Login
- Register
- Dashboard
- Groups
- Group Requests
- Join Requests
- Group Administration
- Channels
- Channel Requests
- Users
- Profile
- Chat
- Audit Log
- responsive layouts
- any additional moderation/admin interfaces added during implementation

The editable storyboard source will remain in the project repository and the final exports will be referenced in this section.

---

# 14. UI/UX, Usability and Accessibility

The application will aim for the highest rubric standard by providing:

- professional original presentation
- consistent Fabulari branding
- responsive Bootstrap layout
- clear persistent navigation
- role-appropriate controls
- accessible form labels
- readable typography
- appropriate colour contrast
- keyboard-friendly interactions
- clear loading states
- disabled states where appropriate
- understandable error messages
- sensible empty states
- reduced unnecessary duplication
- responsive chat layout
- clear group/channel navigation

Current interface improvements include:

- Fabulari logo
- light navbar
- persistent navigation
- role-specific dashboards
- consolidated Groups functionality
- consolidated Channels functionality
- Profile page
- Chat page
- Audit Log page
- removal of unnecessary duplicate dashboard request controls

---

# 15. Comments and Naming

The codebase will follow consistent naming and formatting.

Requirements include:

- logical file names
- descriptive function names
- descriptive variable names
- consistent indentation
- clear syntax
- comments for functions and important logic
- consistent structure between frontend and backend code

Comments should explain purpose and non-obvious behaviour without unnecessarily describing every trivial line.

---

# 16. MongoDB Implementation Status

The current MongoDB setup includes:

```text
MongoDB installed locally
MongoDB Compass available
mongodb npm package installed
mongodb@7.6.0
db.js created with MongoClient
local connection: mongodb://127.0.0.1:27017
database: fabulari
server startup updated to connect before listening
```

The remaining storage work is:

- migrate users
- migrate groups
- migrate channels
- migrate request records
- migrate audit records
- persist message data
- remove JSON persistence dependency
- verify all collections in MongoDB Compass
- verify persistence after server restart

---

# 17. Remaining Implementation Work

Remaining application work includes:

- complete MongoDB migration
- implement final unique-email account behaviour
- implement profile editing where required
- implement group editing and minimum-age change behaviour
- implement channel editing/deletion requirements
- implement report and ban workflows
- complete audit log event creation/filtering
- implement Socket.IO rooms
- implement text chat
- implement image messaging
- implement current-room presence
- implement join/leave notifications
- implement Group Admin chat indicator
- complete validation/error handling
- create/update TypeScript models
- complete automated frontend tests
- complete automated backend tests
- complete E2E tests
- recreate final storyboards
- update this document with final API/socket/test details

---

# 18. Submission Requirements

The required documentation file is:

```text
Phase2.md
```

It must include:

1. clearly documented specifications/requirements for the application
2. full API documentation for server-side functionality
3. full description of Angular components, services and models used
4. design documents
5. description of testing tools/methodology
6. a table listing automated tests performed

The final submission includes a PDF containing:

- name and student number
- GitHub repository link
- a copy of the raw `Phase2.md`

The teaching staff member must be added as a collaborator to the GitHub repository before marking.

Marking is completed through a one-to-one interview where the application is demonstrated and implementation/design decisions must be explained.

---

# 19. Rubric Alignment

| Rubric Area | Implementation Target |
|---|---|
| Submission | Complete required submission information and repository access. |
| GitHub | Clear and meaningful development history. |
| Website Design | Professional, original, usable, accessible and responsive. |
| User Login | Fault-tolerant login with guards and useful feedback. |
| Storage and MongoDB | All relevant data persisted using native MongoDB Node.js driver and appropriate collections. |
| Sockets | Real-time text/image broadcast, join/leave indication and other useful real-time functionality. |
| Image Support | All required image functions supported. |
| Validation and Error Checking | Client and server validation with user-friendly errors. |
| Comments and Naming | Logical naming, formatting and useful comments. |
| Testing | Significant Angular, backend and E2E automated testing with passing tests and run instructions. |
| REST API / Sockets | Complete readable API and Socket.IO documentation. |
| Supporting Documentation | Complete data structures, Angular architecture, specifications and final storyboards. |
| Creativity and Complexity | Appropriate Angular features, strong usability, clear navigation and thoughtful database/security design. |
