# Architecture

ConnectHub is a full-stack real-time communication app built around workspaces, channels, direct messages, and persisted message history.

The first implementation should use a modular monorepo:

```text
ConnectHub/
  client/
  server/
  docs/
```

## System Overview

```text
Browser Client
  |
  | REST API: auth, workspaces, channels, history
  | Socket.io: live messages, typing, presence
  v
Express API + Socket.io Server
  |
  | Mongoose models
  v
MongoDB
```

## Client Responsibilities

The React client owns presentation and local interaction state.

- Render authentication screens.
- Store authenticated user state.
- Request workspace, channel, and message data from the REST API.
- Connect to Socket.io after login.
- Join workspace and channel socket rooms.
- Render real-time message, typing, and presence updates.
- Handle optimistic UI only where rollback is simple.

The client should not decide authorization. It may hide unavailable actions, but the server must enforce all permissions.

## Server Responsibilities

The Express server owns business rules, persistence, permissions, and realtime event validation.

- Authenticate users.
- Validate all request bodies and socket payloads.
- Enforce workspace membership and roles.
- Persist messages before broadcasting them.
- Return consistent API errors.
- Keep socket events scoped to the correct workspace or channel rooms.
- Apply upload limits, rate limits, and security middleware.

## Runtime Components

### REST API

Use REST for durable operations:

- Register and login.
- Fetch current user.
- Create and update workspaces.
- Create and update channels.
- Fetch message history.
- Upload files.
- Search users, channels, and messages.

### Socket.io

Use Socket.io for short-lived real-time events:

- New messages.
- Message edits and deletes.
- Typing indicators.
- Presence updates.
- Room join and leave events.

Socket events should not replace persistence. For example, a sent message must be saved in MongoDB before the server emits `message:new`.

## Folder Boundaries

Recommended server structure:

```text
server/src/
  app.js
  server.js
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  sockets/
  utils/
```

- `routes/` maps URLs to controllers.
- `controllers/` handles request/response details.
- `services/` contains business logic.
- `models/` defines Mongoose schemas.
- `middleware/` handles auth, validation, errors, uploads, and rate limits.
- `sockets/` registers Socket.io event handlers.
- `utils/` holds small shared helpers.

Recommended client structure:

```text
client/src/
  components/
  pages/
  layouts/
  hooks/
  services/
  store/
  utils/
```

- `pages/` maps to main routes.
- `components/` holds reusable UI.
- `services/` wraps API and socket calls.
- `store/` holds cross-page state if needed.
- `hooks/` holds reusable React behavior.

## Request Flow

Example: loading a channel.

```text
Client opens channel
  -> GET /api/channels/:channelId
  -> server verifies user belongs to workspace
  -> server returns channel details
  -> GET /api/channels/:channelId/messages
  -> server returns paginated message history
  -> client emits channel:join
  -> server joins socket to channel room
```

## Message Flow

```text
Client emits message:send
  -> server validates payload
  -> server verifies channel membership
  -> server saves message
  -> server emits message:new to channel room
  -> clients render the new message
```

## Authentication Flow

```text
Register/Login
  -> server validates credentials
  -> server returns signed JWT and user profile
  -> client stores token
  -> REST requests include Authorization: Bearer <token>
  -> socket connection sends token in auth payload
```

JWTs should be short-lived enough to limit damage if leaked. Refresh tokens can be added later if needed.

## Authorization Rules

Authorization is workspace-scoped.

- A user cannot access a workspace unless they are a member.
- A user cannot access a private channel unless they are a channel member.
- Only admins can remove members.
- Only admins can delete channels.
- Message authors can edit or delete their own messages.
- Admins may delete messages in their workspace if moderation is implemented.

## Scaling Notes

For the first version, one Express process and one MongoDB instance are enough.

Future scale considerations:

- Use Redis adapter for Socket.io when running multiple server instances.
- Add MongoDB indexes for workspace, channel, and timestamp queries.
- Store uploaded files in Cloudinary or object storage instead of local disk.
- Add background jobs for notifications, cleanup, and analytics.
- Add centralized logging and request tracing.

## Non-Goals for MVP

- End-to-end encryption.
- Video or voice calls.
- Offline-first sync.
- Multi-region deployment.
- Full audit logging.
