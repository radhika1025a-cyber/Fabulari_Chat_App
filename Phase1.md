# Fabulari - Phase 1 Documentation

**Snumber:** s5423984\
**Name:** Radhika Agarwal\
**Workshop Time:** 9am Thursday\
**GitHub Repository:**
https://github.com/radhika1025a-cyber/Fabulari_Chat_App

------------------------------------------------------------------------

# 1. Project Overview

Fabulari is a full-stack chat application being developed using the MEAN
stack: MongoDB, Express, Angular 20+, and Node.js. Socket.IO is planned
for real-time communication in the completed application.

Phase 1 focuses on requirements analysis, planning, responsive UI
design, and an early working prototype. The prototype provides basic
username/password authentication, role-based interfaces, LocalStorage
user state, user registration, administration controls, and persistent
server-side JSON storage. MongoDB and real-time chat are planned for
Phase 2.

The application has three permission levels: **User, Group Admin, and
Super Admin**. The Angular interface changes according to the role of
the logged-in user.

------------------------------------------------------------------------

# 2. Git Development Strategy

**Repository:** https://github.com/radhika1025a-cyber/Fabulari_Chat_App

Development for Phase 1 is carried out on the `feature/phase1` branch.
This keeps Phase 1 development separate from the stable main branch
while features are being implemented and tested. Changes are committed
in logical units with descriptive commit messages and pushed to the
remote repository so the development history is preserved.

``` text
RadhikaAgarwal_s5423984_FabulariApp/
├── client/
├── server/
│   └── data/data.json
├── design/
├── Fabulari_storyboards_s5423984.drawio
├── Phase1.md
└── .gitignore
```

  ---------------------------------------------------------------------
  Practice                           Approach
  ---------------------------------- ----------------------------------
  Main branch                        Keep stable and working.

  Development                        Make changes in logical
                                     units/branches where appropriate.

  Commits                            Use clear messages for meaningful
                                     changes.

  Testing                            Test important functionality
                                     before committing/pushing.

  Conflicts                          Review and resolve conflicts
                                     rather than overwriting blindly.

  `.gitignore`                       Exclude generated/unnecessary
                                     files such as `node_modules`,
                                     Angular cache, editor settings,
                                     and environment files.

  Remote                             Push development to the private
                                     GitHub repository at appropriate
                                     intervals.
  ---------------------------------------------------------------------

Git history provides evidence of the development process rather than
only the final state.

------------------------------------------------------------------------

# 3. Specifications, Assumptions and Functional Requirements

## 3.1 Functional Requirements

  -----------------------------------------------------------------------
  ID                      Functional Requirement  Phase
  ----------------------- ----------------------- -----------------------
  FR1                     Users can register      Phase 1
                          using a username and    
                          password.               

  FR2                     Users can log in using  Phase 1
                          valid credentials.      

  FR3                     The logged-in user's    Phase 1
                          information is stored   
                          in LocalStorage.        

  FR4                     Protected Angular       Phase 1
                          routes require an       
                          authenticated user.     

  FR5                     The interface and       Phase 1
                          available controls      
                          change according to the 
                          User, Group Admin and   
                          Super Admin permission  
                          levels.                 

  FR6                     Permitted               Phase 1
                          administrators can view 
                          user information        
                          without receiving user  
                          passwords.              

  FR7                     Users can view          Phase 1
                          available groups and    
                          channels.               

  FR8                     The prototype           Phase 1
                          demonstrates group      
                          creation and            
                          user-to-group           
                          assignment.             

  FR9                     The prototype           Phase 1
                          demonstrates channel    
                          creation and            
                          user-to-channel         
                          assignment.             

  FR10                    Changes to users,       Phase 1
                          groups and channels are 
                          persisted using         
                          server-side JSON        
                          storage.                

  FR11                    Users will be able to   Phase 2
                          request creation of new 
                          groups.                 

  FR12                    Super Admins will be    Phase 2
                          able to approve or      
                          reject group creation   
                          requests.               

  FR13                    A requester will become Phase 2
                          a Group Admin when      
                          their group request is  
                          approved.               

  FR14                    Users will be able to   Phase 2
                          request membership of   
                          groups.                 

  FR15                    Relevant Group Admins   Phase 2
                          will be able to approve 
                          or reject group         
                          membership requests.    

  FR16                    Channel request and     Phase 2
                          approval workflows will 
                          be implemented where    
                          required.               

  FR17                    Users will be able to   Phase 2
                          join and leave channel  
                          rooms and communicate   
                          using real-time         
                          Socket.IO chat.         

  FR18                    MongoDB will replace    Phase 2
                          the Phase 1 JSON        
                          persistence mechanism.  
  -----------------------------------------------------------------------

## 3.2 Assumptions

-   Phase 1 uses a simplified username and password authentication
    system.
-   Newly registered users receive the `user` role.
-   Phase 1 uses JSON storage instead of MongoDB.
-   Direct group and channel creation and assignment controls are
    prototype mechanisms used to demonstrate Phase 1 administration.
-   Group administration is determined by administrator IDs stored in
    each group's `admins` array.
-   Request/approval workflows and real-time chat are planned for Phase
    2.  
-   The final user model can include a unique email address and more
    complete authentication information.

## 3.3 Roles

  -----------------------------------------------------------------------
  Role                    Scope                   Phase 1 Interface /
                                                  Permissions
  ----------------------- ----------------------- -----------------------
  User                    Own account             Register, log in, view
                                                  groups/channels, and
                                                  view prototype controls
                                                  for later
                                                  functionality.

  Group Admin             Groups they administer  Access relevant
                                                  group/channel
                                                  management controls
                                                  demonstrated in Phase
                                                  1.

  Super Admin             Whole application       Access system-level
                                                  administration UI, view
                                                  users, and use the
                                                  Phase 1 group
                                                  administration
                                                  prototype.
  -----------------------------------------------------------------------

Group administration is associated with the administrator IDs stored in
each group rather than group membership alone.

## 3.4 Registration, Login and LocalStorage

Phase 1 registration requires a username and password. New accounts
receive the role `user` and empty `groups` and `channels` arrays.

For login, Angular sends the username and password to Express. If they
match a stored user, the server returns non-password user information.
Angular stores the successful response in LocalStorage under `user`.

``` json
{
  "valid": true,
  "id": 2,
  "username": "groupadmin",
  "role": "groupAdmin",
  "groups": [1],
  "channels": [1]
}
```

Logout removes the LocalStorage `user` item and redirects to login. An
Angular authentication guard prevents logged-out users from directly
accessing protected routes.

## 3.5 Groups and Channels

Phase 1 supports viewing groups/channels and demonstrates creation and
membership assignment.

A group contains an ID, name, description, member IDs, and administrator
IDs. When a user is assigned to a group, both `user.groups` and
`group.members` are updated.

A channel contains an ID, name, parent `groupId`, and member IDs. When a
user is assigned to a channel, both `user.channels` and
`channel.members` are updated.

The final application will replace direct prototype workflows where
required with the official request/approval workflows described above.

## 3.6 Persistent JSON Storage

Phase 1 uses `server/data/data.json`. When the Node.js server starts, it
loads and parses the JSON data into memory. API operations use this
in-memory data. When a mutation occurs, the server serializes the
updated data and writes it back to `data.json`.

`JSON.parse()` converts stored JSON text into JavaScript data and
`JSON.stringify()` serializes updated JavaScript data for storage.
Because mutations are saved, the information remains after a server
restart. MongoDB is planned to replace this storage in Phase 2.

------------------------------------------------------------------------

## 3.7 UI and Permission Prototype

A regular **User** can access Dashboard, Groups, and Channels.
Administrative user management is not displayed. Later request/chat
functionality may appear as prototype or disabled controls.

A **Group Admin** receives management controls relevant to groups they
administer. Phase 1 demonstrates membership administration, channel
creation, and channel membership administration. Phase 2 will add the
official request approval workflows.

A **Super Admin** receives system-level administration UI, including the
Users view and the Phase 1 group administration prototype. In the final
application, group creation is driven by approved requests.

------------------------------------------------------------------------

------------------------------------------------------------------------

# 4. Data Structures

## 4.1 User

  Field        Type     Purpose
  ------------ -------- ----------------------------------------
  `id`         Number   Unique Phase 1 identifier.
  `username`   String   Phase 1 registration/login username.
  `password`   String   Basic Phase 1 authentication password.
  `role`       String   `user`, `groupAdmin`, or `superAdmin`.
  `groups`     Array    Associated group IDs.
  `channels`   Array    Associated channel IDs.

``` json
{
  "id": 2,
  "username": "groupadmin",
  "password": "admin123",
  "role": "groupAdmin",
  "groups": [1],
  "channels": [1]
}
```

Passwords are part of the simplified Phase 1 prototype. `GET /api/users`
does not return passwords to Angular. The final user model can be
extended with a unique email and more complete authentication data.

## 4.2 Group

  Field           Type     Purpose
  --------------- -------- --------------------------
  `id`            Number   Unique group identifier.
  `name`          String   Group name.
  `description`   String   Group description.
  `members`       Array    Member user IDs.
  `admins`        Array    Administrator user IDs.

``` json
{
  "id": 1,
  "name": "General",
  "description": "General discussion group",
  "members": [2],
  "admins": [2]
}
```

## 4.3 Channel

  Field       Type     Purpose
  ----------- -------- ----------------------------
  `id`        Number   Unique channel identifier.
  `name`      String   Channel name.
  `groupId`   Number   Parent group ID.
  `members`   Array    Member user IDs.

``` json
{
  "id": 1,
  "name": "General Chat",
  "groupId": 1,
  "members": [2]
}
```

## 4.4 Root JSON Structure

``` json
{
  "users": [],
  "groups": [],
  "channels": []
}
```

This deliberately simple structure will be replaced by MongoDB
collections/models in Phase 2.

------------------------------------------------------------------------

# 5. Proposed Angular Architecture

## 5.1 Implemented Phase 1 Components

  Component     Purpose
  ------------- -------------------------------------------------
  `App`         Root component/router outlet.
  `Login`       Authentication interface.
  `Register`    User registration.
  `Dashboard`   Role-specific dashboard.
  `Navbar`      Navigation, username, and logout.
  `Users`       Permitted user administration view.
  `Groups`      Group display and permitted Phase 1 controls.
  `Channels`    Channel display and permitted Phase 1 controls.

## 5.2 Services and Guard

**AuthService** sends login requests, reads the LocalStorage user, and
handles logout.

**DataService** handles Phase 1 REST communication for users,
registration, groups, group assignment, channels, and channel
assignment.

**authGuard** checks for the LocalStorage `user` item and redirects
unauthenticated users to `/login`.

## 5.3 Implemented Routes

  Route          Component   Access
  -------------- ----------- ----------------------------------------
  `/login`       Login       Public
  `/register`    Register    Public
  `/dashboard`   Dashboard   Authenticated
  `/users`       Users       Super Admin administration
  `/groups`      Groups      Authenticated; controls depend on role
  `/channels`    Channels    Authenticated; controls depend on role

The empty path redirects to `/login`.

## 5.4 Angular Models and Data Representation

Phase 1 keeps the client data representation simple and does not require
separate Angular model files. The components and services work with
user, group, and channel objects returned by the REST API. Their fields
correspond to the structures documented in Section 4.

  -----------------------------------------------------------------------
  Data Object             Phase 1 Fields Used by  Representation
                          Angular                 
  ----------------------- ----------------------- -----------------------
  User                    `id`, `username`,       Object returned by
                          `role`, `groups`,       authentication/user
                          `channels`              endpoints and stored in
                                                  LocalStorage where
                                                  required.

  Group                   `id`, `name`,           Object returned by the
                          `description`,          group endpoints.
                          `members`, `admins`     

  Channel                 `id`, `name`,           Object returned by the
                          `groupId`, `members`    channel endpoints.
  -----------------------------------------------------------------------

For the completed application, dedicated models are proposed for `User`,
`Group`, `Channel`, `GroupRequest`, `MembershipRequest`,
`ChannelRequest`, and `Message`. These are proposed architectural
elements and are not claimed as implemented Phase 1 files.

## 5.5 Proposed Phase 2 Angular Extensions

Planned additions include components/services/models for group requests,
membership requests, channel requests, approvals, profile/account
management, chat rooms, messages, administration/moderation, and
Socket.IO communication.

Proposed models include `User`, `Group`, `Channel`, `GroupRequest`,
`MembershipRequest`, `ChannelRequest`, and `Message`.

These are proposed elements, not claimed as implemented Phase 1 source
files.

## 5.6 Data Flow

``` text
Angular Component
        ↓
AuthService / DataService
        ↓
HttpClient
        ↓
Express REST API
        ↓
In-memory server data
        ↓
data.json when data changes
```

------------------------------------------------------------------------

# 6. Proposed Server-Based Endpoints

The Angular frontend communicates with the Express backend through
routes mounted under `/api`. Angular runs on port `4200`, Node.js on
port `3000`, and CORS allows communication between them.

The implemented Phase 1 API table below documents each route's HTTP
method, route, request parameters/body, return value, and purpose.

## 6.1 Implemented Phase 1 API

  ---------------------------------------------------------------------------------------------------
  Method   Route                                      Parameters /    Return          Purpose
                                                      Body                            
  -------- ------------------------------------------ --------------- --------------- ---------------
  POST     `/api/auth`                                `username`,     User data with  Authenticate
                                                      `password`      `valid:true`,   user.
                                                                      or              
                                                                      `valid:false`   

  GET      `/api/users`                               None            Sanitized users Retrieve users
                                                                      array           without
                                                                                      passwords.

  POST     `/api/users`                               `username`,     Registration    Register a
                                                      `password`      confirmation    regular user.

  GET      `/api/groups`                              None            Groups array    Retrieve
                                                                                      groups.

  POST     `/api/groups`                              `name`,         New group       Phase 1
                                                      `description`                   prototype group
                                                                                      creation.

  POST     `/api/groups/:groupId/users/:userId`       `groupId`,      Confirmation    Assign user to
                                                      `userId`                        group and
                                                                                      persist
                                                                                      relationship.

  GET      `/api/channels`                            None            Channels array  Retrieve
                                                                                      channels.

  POST     `/api/channels`                            `name`,         New channel     Phase 1
                                                      `groupId`                       prototype
                                                                                      channel
                                                                                      creation.

  POST     `/api/channels/:channelId/users/:userId`   `channelId`,    Confirmation    Assign user to
                                                      `userId`                        channel and
                                                                                      persist
                                                                                      relationship.
  ---------------------------------------------------------------------------------------------------

### Authentication example

Request:

``` json
{
  "username": "groupadmin",
  "password": "admin123"
}
```

Successful response:

``` json
{
  "valid": true,
  "id": 2,
  "username": "groupadmin",
  "role": "groupAdmin",
  "groups": [1],
  "channels": [1]
}
```

Invalid login:

``` json
{
  "valid": false
}
```

### Registration example

``` json
{
  "username": "newuser",
  "password": "password123"
}
```

The server creates a regular user with empty group/channel assignments.
Duplicate usernames are rejected.

### Group creation example

``` json
{
  "name": "Cyber Security",
  "description": "Cyber security discussion group"
}
```

This is a Phase 1 administration prototype. In the completed
application, normal group creation is tied to an approved request and
the requester becomes a Group Admin.

### Channel creation example

``` json
{
  "name": "Security Chat",
  "groupId": 1
}
```

The group must exist.

## 6.2 Proposed Phase 2 API

These routes describe proposed API areas; exact names may be refined
during implementation.

  -------------------------------------------------------------------------------
  Method       Proposed Route                                    Purpose
  ------------ ------------------------------------------------- ----------------
  POST         `/api/group-requests`                             Submit a group
                                                                 creation
                                                                 request.

  GET          `/api/group-requests`                             Super Admin
                                                                 reviews group
                                                                 requests.

  PUT          `/api/group-requests/:requestId`                  Approve/reject a
                                                                 group request.

  POST         `/api/groups/:groupId/join-requests`              Request group
                                                                 membership.

  GET          `/api/groups/:groupId/join-requests`              Relevant Group
                                                                 Admin reviews
                                                                 membership
                                                                 requests.

  PUT          `/api/groups/:groupId/join-requests/:requestId`   Approve/reject
                                                                 membership
                                                                 request.

  POST         `/api/channel-requests`                           Submit a channel
                                                                 request where
                                                                 required.

  PUT          `/api/channel-requests/:requestId`                Approve/reject a
                                                                 channel request.

  GET          `/api/channels/:channelId/messages`               Retrieve channel
                                                                 messages.

  POST         `/api/channels/:channelId/messages`               Persist/send a
                                                                 message as
                                                                 required by the
                                                                 final design.
  -------------------------------------------------------------------------------

Socket.IO events will complement REST for real-time room and message
behaviour.

------------------------------------------------------------------------

# 7. Design Documents and Storyboards

The editable source is `Fabulari_storyboards_s5423984.drawio`. PNG
exports are stored in `design/`.

## 7.1 Login

![Login Storyboard](design/Login.drawio.png)

Provides username/password inputs, login, and navigation to
registration.

## 7.2 Register

![Register Storyboard](design/Register.drawio.png)

Provides registration inputs and navigation back to login.

## 7.3 User Dashboard

![User Dashboard Storyboard](design/User%20Dashboard.drawio.png)

Shows user-level navigation and proposed controls for requests and chat.

## 7.4 Group Admin Dashboard

![Group Admin Dashboard
Storyboard](design/Group%20Admin%20Dashboard.drawio.png)

Shows group/channel management navigation and proposed later controls.

## 7.5 Super Admin Dashboard

![Super Admin Dashboard
Storyboard](design/Super%20Admin%20Dashboard.drawio.png)

Shows system-level administration and proposed request/audit
functionality.

## 7.6 Group Management

![Group Management Storyboard](design/Group%20Management.drawio.png)

Shows available groups, group creation, and Phase 1 user-to-group
assignment. The direct assignment control is explicitly identified as a
Phase 1 prototype, while the storyboard records the planned
request-driven creation workflow.

## 7.7 Channel Management

![Channel Management Storyboard](design/Channel%20Management.drawio.png)

Shows available channels, channel creation, parent-group selection, and
Phase 1 user-to-channel assignment. The direct assignment control is
explicitly identified as a Phase 1 prototype.

## 7.8 Responsive Design

![Responsive Design Storyboard](design/Responsive%20Design.drawio.png)

Shows the proposed desktop and mobile layouts using Bootstrap. Controls
can reorganize vertically on narrower screens instead of relying on a
fixed desktop-only layout.
