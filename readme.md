# ConnectHub

ConnectHub is a real-time team communication platform for organizations, schools, startups, nonprofits, churches, and student teams. It is designed to keep work conversations organized through workspaces, channels, direct messaging, user roles, and real-time updates.

The project is currently in MVP planning. The first build should focus on the core collaboration loop:

```text
Register -> Login -> Join Workspace -> Open Channel -> Send Message -> Receive Message
```

## Goals

- Provide a centralized space for team communication.
- Separate professional communication from personal messaging apps.
- Organize conversations by workspace, channel, and direct message.
- Support secure authentication and role-based access.
- Demonstrate a practical full-stack web application architecture.

## Target Users

- Small businesses
- Schools
- Startups
- NGOs and nonprofits
- Churches
- Student teams
- Software development teams

## Core Roles

### Administrator

Administrators manage the workspace and its members.

- Create workspaces
- Invite and remove members
- Create and delete channels
- Manage users
- View workspace analytics in future versions

### Member

Members participate in conversations and manage their own profiles.

- Join workspaces
- Join channels
- Send messages
- Upload files
- Update profile
- Search conversations

## MVP Features

### Authentication

- User registration
- User login
- Logout
- JWT authentication
- Password hashing
- Protected routes

### Workspaces

- Create workspace
- Join workspace
- Invite users
- View members

### Channels

- Create channel
- Join channel
- Delete channel
- View channel members

### Messaging

- Send text messages
- Store message history
- Receive messages in real time
- Edit messages
- Delete messages
- Send images and files

### Direct Messages

- One-to-one conversations
- Conversation history

### Profiles

- Upload avatar
- Update profile details
- Change password
- Update bio

### Search

- Search users
- Search channels
- Search messages

### Notifications and Presence

- Unread message indicators
- New message notifications
- Online and offline status
- Last seen status
- Typing indicators

## Recommended First Release Scope

The complete MVP is broad, so the first working release should prioritize the smallest useful product:

1. Authentication
2. Workspace creation and membership
3. Channel creation and listing
4. Channel message history
5. Real-time channel messaging
6. Basic profile display

After that foundation is stable, add direct messages, file uploads, search, unread notifications, typing indicators, presence, and administrative analytics.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| Realtime | Socket.io |
| File Uploads | Multer |
| Image Storage | Cloudinary optional |
| Version Control | Git and GitHub |

## Suggested Project Structure

```text
ConnectHub/
  client/
    src/
      components/
      pages/
      hooks/
      services/
      utils/
  server/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      sockets/
      utils/
    uploads/
  product_design.md
  readme.md
```

## Getting Started

Install dependencies from the repository root:

```bash
npm install
```

Create environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Start MongoDB locally or update `MONGODB_URI` in `server/.env` to use MongoDB Atlas.

Run both apps:

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:server
npm run dev:client
```

Default local URLs:

- Client: `http://localhost:5173`
- Server health check: `http://localhost:5000/health`

## Backend API Plan

Suggested route groups:

- `/api/auth` for register, login, logout, and current user.
- `/api/users` for profiles and user search.
- `/api/workspaces` for workspace creation, membership, and invites.
- `/api/channels` for channel creation, membership, and channel details.
- `/api/messages` for message history, create, edit, delete, and attachments.

## Realtime Events

Suggested Socket.io events:

- `connection`
- `disconnect`
- `workspace:join`
- `channel:join`
- `channel:leave`
- `message:send`
- `message:new`
- `message:update`
- `message:delete`
- `typing:start`
- `typing:stop`
- `presence:update`

## Data Models

Recommended initial models:

- `User`
- `Workspace`
- `WorkspaceMember`
- `Channel`
- `ChannelMember`
- `Message`
- `Attachment`

## Environment Variables

The server should use environment variables for configuration:

```text
PORT=5000
MONGODB_URI=mongodb://localhost:27017/connecthub
JWT_SECRET=replace-with-a-secure-secret
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

## Development Roadmap

### Phase 1: Foundation

- Create client and server apps.
- Configure linting and formatting.
- Connect Express to MongoDB.
- Add base API error handling.
- Add authentication and protected routes.

### Phase 2: Collaboration Core

- Add workspace and channel models.
- Build workspace and channel APIs.
- Build the main chat layout.
- Load channel message history.
- Add Socket.io message delivery.

### Phase 3: Communication Features

- Add direct messages.
- Add message editing and deletion.
- Add file and image uploads.
- Add typing indicators.
- Add online and offline presence.

### Phase 4: Product Polish

- Add search.
- Add unread notifications.
- Improve mobile responsiveness.
- Add admin management views.
- Add tests for critical flows.

## Success Criteria

The MVP is successful when a user can:

- Register an account.
- Log in securely.
- Create or join a workspace.
- Join a channel.
- Send and receive real-time messages.
- View previous messages.
- Upload a file.
- Search conversations.
- Log out securely.

## Out of Scope for the MVP

- Voice calls
- Video calls
- AI assistant
- Screen sharing
- Task management
- Calendar
- Whiteboard
- Polls
- End-to-end encryption
- Mobile applications
- Multi-language support

## Product Design

See [product_design.md](product_design.md) for the full product design document, including problem statement, target audience, functional requirements, risks, and future roadmap.
# connecthub
