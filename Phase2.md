# Fabulari - Phase 2 Documentation

**Snumber:** s5423984\
**Name:** Radhika Agarwal\
**Workshop Time:** 9am Thursday\
**GitHub Repository:**
https://github.com/radhika1025a-cyber/Fabulari_Chat_App

------------------------------------------------------------------------

# 1. Project Overview

Fabulari is a full-stack community chat application developed using
Angular 20+, Node.js, Express, MongoDB and Socket.IO. It provides
role-based functionality for **User**, **Group Admin**, and **Super
Admin** accounts.

The completed application includes registration and login, first-run
Super Admin bootstrap, role-based navigation, group and channel
workflows, age-controlled membership, Group Admin management, editable
profiles, reports and moderation, permanent system bans, audit logging,
persistent MongoDB storage, and real-time channel chat with text,
images, presence and join/leave notifications.

MongoDB is accessed using the **standard native MongoDB Node.js
driver**. Mongoose is not used.

------------------------------------------------------------------------

# 2. Git Development Strategy

Development is stored in a private GitHub repository. The main branch is
kept in a working state and changes are committed in meaningful
functional units. Important functionality is tested before commits are
pushed.

Examples of completed development milestones include real-time image
chat and presence, audit logging, report moderation and banning, system
bans, group editing and inherited themes, channel editing, profile
editing, and automated testing.

Generated files such as `node_modules`, Angular cache files and
editor-specific files are excluded using `.gitignore`.

------------------------------------------------------------------------

# 3. Functional Requirements and Implemented Behaviour

## 3.1 Authentication and Accounts

Fabulari supports:

-   user registration
-   username/password login
-   first-run Super Admin bootstrap
-   only one Super Admin
-   logout
-   authenticated route protection
-   administrative route protection
-   date of birth capture
-   dynamic age calculation
-   private profiles
-   user-friendly backend error messages
-   permanent system bans

When the database contains no users, the first registered account
becomes the Super Admin. Once this account exists, later registrations
create ordinary users and the bootstrap state is no longer displayed.

The logged-in user is stored in LocalStorage for client session state.
Passwords are not returned in normal user data responses.

The current implementation uses the username as the login identifier.
Teacher test accounts can therefore use email-form usernames such as
`user1@com.au`.

## 3.2 Roles and Permissions

### User

A User can register, log in, view and edit their profile, browse groups,
request a group, request to join a group, request a channel in a group
they belong to, view their request status, access channels granted
through group membership, use real-time chat, send images, and submit
reports about another member of their group.

### Group Admin

A Group Admin can perform normal User functions and administer groups in
which their ID appears in the group's `admins` array. This includes
editing group details, managing join requests, creating channels,
approving/rejecting channel requests, editing channels, viewing members,
promoting members to Group Admin, demoting another Group Admin where at
least one admin remains, and actioning group-level reports where
self-action is not allowed.

### Super Admin

The Super Admin can view users, approve/reject new-group requests,
delete permitted users, view and filter audit logs, view reports, and
apply permanent system-wide bans from report records.

## 3.3 Groups

A group contains a name, description, minimum age, colour theme, members
and Group Admins.

Users submit group creation requests containing:

-   group name
-   description
-   minimum age
-   colour theme
-   requester ID

The Super Admin approves or rejects the request. Approval creates the
group, adds the requester as a member and makes the requester the first
Group Admin. Rejection requires a reason.

A group must always retain at least one Group Admin and may contain zero
or more channels.

Group Admins can edit the group name, description, minimum age and
colour theme. If the minimum age is raised, members who no longer
satisfy the age requirement are automatically removed from that group
and its channels. An update is rejected if it would remove every Group
Admin.

The group's colour theme is inherited by its channels and is displayed
in the group and chat interfaces.

## 3.4 Group Membership and Age Rules

Users request membership rather than being manually invited.

Before a join request is created, the server checks that:

-   the user and group exist
-   the requester is not the Super Admin
-   the user is not already a member
-   the user satisfies the minimum age
-   the user is not banned from that group
-   there is no duplicate pending request

An under-age user is rejected before a join request is created.

A Group Admin can approve or reject requests only for groups they
administer. Approval adds the group to the user and grants access to all
existing channels in that group. Rejection requires a reason.

Age is calculated from the stored date of birth when user data is
returned, so the displayed age changes naturally as the user gets older
without changing the DOB.

## 3.5 Channels / Rooms

Channels belong to a parent group. Group membership grants access to
every channel in that group, so there is no separate channel-join
workflow.

Fabulari supports:

-   viewing available channels
-   direct channel creation by a Group Admin
-   channel requests by ordinary group members
-   Group Admin approval/rejection
-   mandatory rejection reasons
-   Group Admin channel editing
-   inherited group colour themes
-   automatic access for group members

A Group Admin can edit a channel only when they administer that
channel's parent group.

## 3.6 Group Admin Promotion and Demotion

An existing Group Admin can promote an existing group member. A Group
Admin can demote another admin only if at least one Group Admin will
remain.

Demotion removes the user from the group's admin list but does not
remove their membership. A user's overall `groupAdmin` role remains if
they administer another group; otherwise it returns to `user`.

## 3.7 Profile

The Profile page is private. It displays the current user's login
identifier, date of birth, calculated age, role, groups and channels.

The login identifier is read-only. Date of birth can be edited. The
server validates the new DOB, rejects future dates, recalculates age
dynamically, persists the change to MongoDB, and returns the updated
user to the client.

## 3.8 User Deletion

The Super Admin can delete permitted users.

Deletion:

-   prevents deletion of the Super Admin
-   prevents deletion of the sole Group Admin of a group
-   removes the user from group membership
-   safely removes admin membership
-   removes channel membership
-   removes associated request data where applicable
-   removes the user record

## 3.9 Reports, Group Bans and System Bans

A user can report another member of the same group. Self-reporting and
duplicate pending reports are rejected.

A Group Admin can dismiss a report or ban the reported user from that
group. The Group Admin cannot action their own report. A Group Admin
target must first be handled safely so that group administration rules
are not broken.

A group ban removes the target from that group and its channels and
prevents the user from requesting to rejoin.

The Super Admin can apply a permanent Fabulari system ban from a report.
A system-banned account cannot log in and its banned username cannot be
registered again. The ban is stored persistently in MongoDB.

## 3.10 Audit Log

Significant actions create persistent audit records. Implemented audit
events include:

-   user registration
-   group request submission/approval/rejection
-   join request submission/approval/rejection
-   channel request submission/approval/rejection
-   channel creation
-   channel update
-   group update
-   Group Admin promotion/demotion
-   user deletion
-   report submission
-   group ban/report dismissal
-   system ban

The Super Admin Audit Log page displays entries newest first and
supports filtering by action/type and date.

------------------------------------------------------------------------

# 4. Real-Time Chat and Socket.IO

Fabulari uses Socket.IO for channel-specific real-time communication.

Implemented functionality includes:

-   joining Socket.IO channel rooms
-   leaving/changing rooms
-   real-time text messages
-   real-time image messages
-   persistent MongoDB message history
-   username and timestamp display
-   current-room presence
-   join notifications
-   leave notifications
-   Group Admin indicator
-   automatic chat scrolling
-   channel isolation so messages are not broadcast to unrelated rooms

The client uses `socket.io-client` and the Node server uses `socket.io`.

Images are transferred as Base64 data through the chat workflow. Both
client and server validate image input. Only image data is accepted and
the implemented maximum image size is **3 MB**. The Socket.IO server
buffer is configured to support the permitted image payload.

------------------------------------------------------------------------

# 5. MongoDB Storage

Fabulari uses MongoDB for persistent application storage.

**Driver:** `mongodb@7.6.0`\
**Connection:** `mongodb://127.0.0.1:27017`\
**Database:** `fabulari`

Connection code uses:

``` js
const { MongoClient } = require('mongodb');
```

Mongoose is not used.

Persistent collections include application data for:

``` text
users
groups
channels
groupRequests
groupJoinRequests
channelRequests
auditLogs
messages
reports
systemBans
```

The application loads persistent data from MongoDB and saves updates
back to the relevant collections. Persistence was manually verified by
restarting the server and confirming that users, groups, requests,
channels, moderation data and messages remained available.

MongoDB Compass was used during development to inspect the database and
collections.

------------------------------------------------------------------------

# 6. Main Data Structures

## 6.1 User

  -----------------------------------------------------------------------
  Field                               Purpose
  ----------------------------------- -----------------------------------
  `id`                                Application user identifier

  `username`                          Login/display identifier

  `password`                          Authentication credential stored by
                                      the current implementation

  `dob`                               Date of birth

  `role`                              `user`, `groupAdmin`, or
                                      `superAdmin`

  `groups`                            Group IDs

  `channels`                          Channel IDs
  -----------------------------------------------------------------------

`age` is calculated dynamically from `dob`.

## 6.2 Group

  Field           Purpose
  --------------- ------------------------------
  `id`            Group identifier
  `name`          Group name
  `description`   Group description
  `minimumAge`    Minimum membership age
  `colorTheme`    Group/room visual theme
  `members`       Member user IDs
  `admins`        Group Admin user IDs
  `bannedUsers`   Users banned from this group

## 6.3 Channel

  Field           Purpose
  --------------- -------------------------------------
  `id`            Channel identifier
  `name`          Channel name
  `groupId`       Parent group
  `createdBy`     Creator/admin ID
  `requestedBy`   Original requester where applicable
  `members`       Member IDs
  `colorTheme`    Theme inherited from parent group

## 6.4 Requests

Group, join and channel request records contain IDs identifying the
requester and target group, request details, a status such as `pending`,
`approved` or `rejected`, rejection/action reasons where required, and
timestamps.

## 6.5 Message

  Field                             Purpose
  --------------------------------- ---------------------------------
  `channelId`                       Channel/room
  `username` / sender information   Message sender
  `message`                         Text content
  `image`                           Base64 image data where present
  `timestamp`                       Date/time sent

## 6.6 Report / Ban

Report records identify the reporter, reported user, group, reason,
status and action reason. System-ban records preserve the banned
username/user reference, report reference, reason, banning administrator
and timestamp.

## 6.7 Audit Log

Audit entries store a unique ID, date/time, action and human-readable
details.

------------------------------------------------------------------------

# 7. Angular Architecture

## 7.1 Components

  Component     Purpose
  ------------- ---------------------------------------------------------
  `App`         Root component/router outlet
  `Login`       Authentication
  `Register`    Registration and Super Admin bootstrap
  `Dashboard`   Role-aware landing page
  `Navbar`      Navigation, current user and logout
  `Users`       Super Admin user administration
  `Groups`      Group browsing, requests, membership and administration
  `Channels`    Channel browsing, requests, creation and editing
  `Profile`     Private profile and DOB editing
  `Chat`        Real-time room chat
  `Reports`     Report submission/moderation
  `AuditLog`    Super Admin audit interface

## 7.2 Services

### AuthService

Handles login, LocalStorage user retrieval and logout.

### DataService

Handles REST communication for bootstrap status, users, registration,
profiles, groups, group requests, join requests, Group Admin changes,
channels, channel requests, reports, bans and audit logs.

### SocketService

Handles Socket.IO connection, room joining, room messages, image
messages, chat errors, message history and room presence.

## 7.3 Guards

`authGuard` restricts authenticated routes. `adminGuard` restricts
appropriate administrative routes. Sensitive operations are also checked
by the Express backend rather than relying only on Angular UI
restrictions.

## 7.4 Data Flow

``` text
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

Real-time flow:

``` text
Chat Component
      ↓
SocketService
      ↓
socket.io-client
      ⇅
Socket.IO Node Server
      ↓
MongoDB message persistence
```

------------------------------------------------------------------------

# 8. REST API Documentation

All REST routes are mounted under `/api`.

Angular development server: `http://localhost:4200`\
Express/Socket.IO server: `http://localhost:3000`

## 8.1 Authentication and Users

  ------------------------------------------------------------------------------
  Method                  Route                          Purpose
  ----------------------- ------------------------------ -----------------------
  GET                     `/api/bootstrap-status`        Check whether
                                                         first-user bootstrap is
                                                         required

  POST                    `/api/auth`                    Authenticate
                                                         username/password

  GET                     `/api/users`                   Retrieve sanitized
                                                         users

  GET                     `/api/users/:userId`           Retrieve one current
                                                         user

  POST                    `/api/users`                   Register/bootstrap user

  DELETE                  `/api/users/:userId`           Delete permitted user

  PUT                     `/api/users/:userId/profile`   Update the user's
                                                         editable profile DOB
  ------------------------------------------------------------------------------

## 8.2 Groups

  ---------------------------------------------------------------------------------------
  Method                  Route                                   Purpose
  ----------------------- --------------------------------------- -----------------------
  GET                     `/api/groups`                           Retrieve groups

  PUT                     `/api/groups/:groupId`                  Edit a managed group
                                                                  and enforce age/theme
                                                                  rules

  POST                    `/api/group-requests`                   Submit group creation
                                                                  request

  GET                     `/api/group-requests`                   Retrieve group requests

  PUT                     `/api/group-requests/:requestId`        Approve/reject group
                                                                  request

  POST                    `/api/groups/:groupId/join-requests`    Submit group join
                                                                  request

  GET                     `/api/group-join-requests`              Retrieve join requests

  PUT                     `/api/group-join-requests/:requestId`   Approve/reject join
                                                                  request

  PUT                     `/api/groups/:groupId/admins/:userId`   Promote/demote Group
                                                                  Admin
  ---------------------------------------------------------------------------------------

## 8.3 Channels

  ------------------------------------------------------------------------------------
  Method                  Route                                Purpose
  ----------------------- ------------------------------------ -----------------------
  GET                     `/api/channels`                      Retrieve channels

  POST                    `/api/channels`                      Create channel for
                                                               managed group

  PUT                     `/api/channels/:channelId`           Edit channel name

  POST                    `/api/channel-requests`              Submit channel request

  GET                     `/api/channel-requests`              Retrieve channel
                                                               requests

  PUT                     `/api/channel-requests/:requestId`   Approve/reject channel
                                                               request
  ------------------------------------------------------------------------------------

## 8.4 Reports and Moderation

  -------------------------------------------------------------------------------------
  Method                  Route                                 Purpose
  ----------------------- ------------------------------------- -----------------------
  POST                    `/api/reports`                        Submit user report

  GET                     `/api/reports`                        Retrieve enriched
                                                                reports

  PUT                     `/api/reports/:reportId`              Group Admin
                                                                dismiss/group-ban
                                                                action

  PUT                     `/api/reports/:reportId/system-ban`   Super Admin permanent
                                                                system ban
  -------------------------------------------------------------------------------------

## 8.5 Audit

  Method   Route               Purpose
  -------- ------------------- -------------------------------------
  GET      `/api/audit-logs`   Retrieve audit records newest first

Chat message history is handled as part of the Socket.IO/MongoDB chat
workflow rather than requiring a separate client-facing REST message
submission process.

------------------------------------------------------------------------

# 9. Socket.IO Documentation

  -----------------------------------------------------------------------
  Event                   Direction               Purpose
  ----------------------- ----------------------- -----------------------
  `join channel`          Client → Server         Join/select a channel
                                                  room

  `chat message`          Client → Server and     Send and broadcast
                          Server → Clients        channel text/image data

  `chat error`            Server → Client         Return server-side
                                                  chat/image validation
                                                  errors

  room/presence update    Server → Client         Update users currently
                                                  present in the selected
                                                  channel

  join/leave notification Server → Client         Inform room members
                                                  when users enter or
                                                  leave
  -----------------------------------------------------------------------

Socket.IO rooms isolate conversations so users in one channel do not
receive another channel's messages.

------------------------------------------------------------------------

# 10. Validation and Error Handling

Validation is performed on both the Angular client and Express server
where appropriate.

Implemented validation includes:

-   required registration values
-   duplicate username checks
-   invalid/future DOB checks
-   profile DOB validation
-   group field validation
-   valid minimum age
-   age eligibility
-   duplicate pending requests
-   mandatory rejection/action reasons
-   Group Admin permission checks
-   prevention of zero-admin groups
-   protected Super Admin account
-   safe deletion rules
-   group-ban membership rules
-   prevention of banned users rejoining
-   permanent system-ban login/registration blocking
-   report validation
-   no self-reporting
-   no Group Admin self-action on their own report
-   image file-type validation
-   3 MB image-size validation on client and server
-   room/channel checks
-   user-friendly client error messages

------------------------------------------------------------------------

# 11. Image Support

Chat supports real-time image messaging.

The user selects an image through the Chat interface. The client
verifies that the selected file is an image and is no larger than 3 MB.
The server performs corresponding validation before accepting the
Socket.IO message.

Valid images are converted to Base64 data, transmitted with the chat
message, persisted with message history and rendered in the room.
Invalid image operations display a useful error rather than silently
failing.

------------------------------------------------------------------------

# 12. Testing

## 12.1 Testing Methodology

Fabulari was tested using three automated levels:

1.  **Angular frontend unit/component tests** using the Angular test
    runner/Vitest.
2.  **Node/Express backend API tests** using Node's built-in test
    runner.
3.  **Playwright end-to-end tests** against the running Angular and
    Express application.

Manual testing was also used for multi-user Socket.IO behaviour, image
chat, MongoDB persistence, age restrictions, moderation, group/channel
workflows and role changes.

## 12.2 Completed Automated Results

All currently configured automated tests pass.

  Test Suite                   Tests Passed Result
  -------------------------- -------------- ----------------
  Angular frontend                       19 PASS
  Node/Express backend API                9 PASS
  Playwright E2E                          3 PASS
  **Total**                          **31** **31/31 PASS**

Angular tests cover component/model behaviour and important
Login/Register/Profile/Groups functionality, including successful and
failed authentication responses and profile/group operations.

Backend automated tests include:

-   bootstrap status returns `bootstrapRequired`
-   users endpoint returns an array
-   groups endpoint returns an array
-   channels endpoint returns an array
-   audit endpoint returns an array
-   unknown user returns 404
-   invalid login returns 401
-   profile update rejects an unknown user
-   profile update rejects a future DOB

Playwright E2E tests verify:

-   a valid user can log in and reach the dashboard
-   invalid credentials display an error
-   a logged-in user can open the Profile page

## 12.3 Running the Tests

### Angular

From `client`:

``` bash
npm test -- --watch=false
```

Expected final result:

``` text
Test Files  5 passed (5)
Tests       19 passed (19)
```

### Backend

From `server`:

``` bash
node --test api.test.js
```

Expected final result:

``` text
tests 9
pass 9
fail 0
```

### End-to-End

The Angular client and Node server must be running. From the project
root on Windows CMD, provide a valid existing test account:

``` bat
set E2E_USERNAME=user1
set E2E_PASSWORD=password123
npx playwright test
```

Expected final result:

``` text
3 passed
```

The E2E credentials are environment variables so the automated tests do
not require hard-coded account credentials.

------------------------------------------------------------------------

# 13. Manual Testing

Important manual workflows verified during development include:

-   Super Admin bootstrap
-   registration and login
-   persistence after server restart
-   group request approval/rejection
-   age-restricted group joining
-   join approval/rejection
-   channel creation and channel requests
-   channel editing
-   Group Admin promotion/demotion
-   protection of the final Group Admin
-   profile DOB editing
-   automatic age recalculation
-   raising group minimum age and removing under-age members
-   inherited group/channel themes
-   user deletion
-   report dismissal
-   group banning and blocked rejoining
-   permanent system banning and blocked login/re-registration
-   audit filtering
-   real-time room-isolated text chat
-   image chat
-   presence
-   join/leave notifications
-   automatic chat scrolling

------------------------------------------------------------------------

# 14. Design Documents and Storyboards

The storyboard set is recreated/finalised after implementation so that
it reflects the actual submitted application rather than an earlier
prototype.

The final design set should show the implemented major screens and
workflows:

-   Login
-   Register
-   Dashboard
-   Groups and Group Administration
-   group/join request states
-   Channels and channel request administration
-   Users
-   Profile
-   Chat
-   Reports/moderation
-   Audit Log
-   responsive layouts

The editable Draw.io storyboard source is stored with the project.

------------------------------------------------------------------------

# 15. UI/UX, Usability and Accessibility

The application uses consistent Fabulari branding, a persistent light
navbar, Bootstrap-based responsive layouts, role-aware controls, clear
headings and form labels, readable typography, understandable errors,
empty states and reduced duplication.

The interface hides actions that are not relevant to the current role.
Group-specific administration checks are also applied so a Group Admin
does not receive administrative controls for an unrelated group.

The chat interface provides channel selection, group/theme context,
message history, online users, image input and automatic scrolling.

------------------------------------------------------------------------

# 16. Comments and Naming

The project uses descriptive component, service, variable and function
names with consistent formatting. Comments are used for important or
non-obvious behaviour without unnecessarily describing every trivial
statement.

The frontend and backend are separated into logical Angular and
Node/Express structures.

------------------------------------------------------------------------

# 17. Submission Requirements

The required documentation file is:

``` text
Phase2.md
```

The final submission PDF must contain the student's name and number,
GitHub repository link and a copy of the raw `Phase2.md`.

The teaching staff member must be added as a collaborator to the GitHub
repository before marking.

The application is demonstrated in the one-to-one interview, where
implementation and design decisions must be explained.

------------------------------------------------------------------------

# 18. Rubric Alignment

  -----------------------------------------------------------------------
  Rubric Area                         Evidence in Fabulari
  ----------------------------------- -----------------------------------
  Submission                          Student/repository information and
                                      required documentation

  GitHub                              Meaningful commits and pushed
                                      development history

  Website Design                      Responsive branded role-aware
                                      Angular interface

  User Login                          Registration, login, bootstrap,
                                      guards and useful errors

  MongoDB                             Persistent storage using native
                                      Node MongoDB driver

  Sockets                             Room-based text/image chat,
                                      presence and notifications

  Image Support                       Validated real-time image messaging
                                      and persistence

  Validation                          Client/server validation and
                                      user-facing errors

  Comments/Naming                     Logical naming, formatting and
                                      purposeful comments

  Testing                             19 Angular + 9 backend + 3 E2E
                                      tests, all passing

  REST API/Sockets                    REST and Socket.IO documentation in
                                      this file

  Supporting Documentation            Requirements, data structures,
                                      architecture, tests and storyboards

  Creativity/Complexity               Roles, request workflows,
                                      moderation, audit, age enforcement,
                                      themes and real-time chat
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 19. Final Implementation Status

The major Fabulari implementation is complete and working: MongoDB
persistence, authentication, roles, groups, age rules, channels, profile
editing, reports, group/system bans, audit logging, Socket.IO text/image
chat, presence, notifications, themes and automated testing have been
implemented and tested.

The remaining submission work is primarily **final
presentation/documentation work**: recreate/finalise the storyboards so
they match the submitted UI, perform the final requirement/demo
walkthrough, and prepare the submission PDF.
