# Database Design

ConnectHub uses MongoDB with Mongoose. Data should be modeled around workspace isolation, predictable access checks, and efficient message history queries.

## Design Principles

- Keep workspace ownership explicit on records that belong to a workspace.
- Prefer references over deeply nested documents for data that grows over time.
- Index high-traffic query paths early.
- Use soft deletion for messages and channels where history matters.
- Store file metadata in MongoDB, not file bytes.

## Collections

Recommended initial collections:

- `users`
- `workspaces`
- `workspace_members`
- `channels`
- `channel_members`
- `messages`
- `attachments`

## User

Represents an account.

```js
{
  _id: ObjectId,
  name: String,
  email: String,
  passwordHash: String,
  avatarUrl: String,
  bio: String,
  status: "active" | "disabled",
  lastSeenAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

- Unique index on `email`.
- Optional text index on `name` and `email` for user search.

Notes:

- Never store raw passwords.
- Keep global account data separate from workspace role data.

## Workspace

Represents an organization or team space.

```js
{
  _id: ObjectId,
  name: String,
  slug: String,
  description: String,
  ownerId: ObjectId,
  avatarUrl: String,
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

- Unique index on `slug`.
- Index on `ownerId`.

## WorkspaceMember

Connects users to workspaces and stores their role.

```js
{
  _id: ObjectId,
  workspaceId: ObjectId,
  userId: ObjectId,
  role: "admin" | "member",
  status: "active" | "invited" | "removed",
  joinedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

- Unique compound index on `{ workspaceId, userId }`.
- Index on `{ userId, status }`.
- Index on `{ workspaceId, role }`.

Authorization:

- Workspace access is allowed only when membership status is `active`.
- Admin permissions come from this collection.

## Channel

Represents a workspace conversation area.

```js
{
  _id: ObjectId,
  workspaceId: ObjectId,
  name: String,
  description: String,
  type: "public" | "private",
  createdBy: ObjectId,
  isArchived: Boolean,
  deletedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

- Compound index on `{ workspaceId, name }`.
- Index on `{ workspaceId, isArchived }`.

Notes:

- Channel names should be unique within a workspace.
- Use `deletedAt` for soft deletion.

## ChannelMember

Connects users to channels.

```js
{
  _id: ObjectId,
  workspaceId: ObjectId,
  channelId: ObjectId,
  userId: ObjectId,
  role: "member",
  joinedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

- Unique compound index on `{ channelId, userId }`.
- Index on `{ workspaceId, userId }`.

Notes:

- Public channels may auto-add workspace members, but the membership model still keeps access checks consistent.

## Message

Represents a channel or direct message.

```js
{
  _id: ObjectId,
  workspaceId: ObjectId,
  channelId: ObjectId,
  conversationId: ObjectId,
  senderId: ObjectId,
  body: String,
  type: "channel" | "direct",
  attachmentIds: [ObjectId],
  editedAt: Date,
  deletedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

- Compound index on `{ channelId, createdAt }`.
- Compound index on `{ conversationId, createdAt }`.
- Index on `{ workspaceId, createdAt }`.
- Text index on `body` for basic search.

Notes:

- `channelId` is required for channel messages.
- `conversationId` is reserved for direct messages.
- Soft-delete messages by setting `deletedAt` and clearing or masking `body`.

## Attachment

Represents uploaded file metadata.

```js
{
  _id: ObjectId,
  workspaceId: ObjectId,
  messageId: ObjectId,
  uploadedBy: ObjectId,
  fileName: String,
  mimeType: String,
  sizeBytes: Number,
  storageProvider: "local" | "cloudinary",
  url: String,
  publicId: String,
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

- Index on `{ workspaceId, createdAt }`.
- Index on `messageId`.

Rules:

- Enforce file size limits.
- Allow only approved MIME types.
- Do not trust client-provided file names for storage paths.

## Direct Messaging

Direct messaging can be added after channel messaging is stable.

Recommended collection:

```js
{
  _id: ObjectId,
  workspaceId: ObjectId,
  participantIds: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

Indexes:

- Index on `{ workspaceId, participantIds }`.

For one-to-one conversations, enforce exactly two participants.

## Pagination

Message history should use cursor-based pagination.

Example query:

```text
GET /api/channels/:channelId/messages?before=messageId&limit=50
```

Sort newest first in the database, then reverse for display if needed.

## Deletion Strategy

- Users should usually be disabled, not hard-deleted.
- Channels should be soft-deleted with `deletedAt`.
- Messages should be soft-deleted so conversation history remains stable.
- Attachments may be hard-deleted from storage if policy allows it.

## Workspace Isolation

Every workspace-owned record should include `workspaceId`.

This makes it easier to:

- enforce permissions
- build indexes
- delete/export workspace data later
- prevent accidental cross-workspace access
