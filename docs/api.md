# API Contract

This document defines the initial REST API for ConnectHub.

Base URL:

```text
/api
```

Authenticated requests should include:

```text
Authorization: Bearer <jwt>
```

## Response Format

Successful responses:

```json
{
  "data": {},
  "message": "Optional success message"
}
```

Error responses:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable message",
    "details": {}
  }
}
```

## Common Error Codes

- `VALIDATION_ERROR`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `NOT_FOUND`
- `CONFLICT`
- `RATE_LIMITED`
- `INTERNAL_ERROR`

## Auth

### Register

```text
POST /api/auth/register
```

Body:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secure-password"
}
```

Response:

```json
{
  "data": {
    "token": "jwt",
    "user": {
      "id": "userId",
      "name": "Jane Doe",
      "email": "jane@example.com"
    }
  }
}
```

### Login

```text
POST /api/auth/login
```

Body:

```json
{
  "email": "jane@example.com",
  "password": "secure-password"
}
```

Response:

```json
{
  "data": {
    "token": "jwt",
    "user": {
      "id": "userId",
      "name": "Jane Doe",
      "email": "jane@example.com"
    }
  }
}
```

### Current User

```text
GET /api/auth/me
```

Requires auth.

Response:

```json
{
  "data": {
    "user": {
      "id": "userId",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "avatarUrl": null
    }
  }
}
```

### Logout

```text
POST /api/auth/logout
```

Requires auth.

For JWT-only auth, logout can be handled client-side by deleting the token. This endpoint is reserved for future token revocation.

## Workspaces

### Create Workspace

```text
POST /api/workspaces
```

Requires auth.

Body:

```json
{
  "name": "Acme Team",
  "slug": "acme-team",
  "description": "Internal team workspace"
}
```

Response:

```json
{
  "data": {
    "workspace": {
      "id": "workspaceId",
      "name": "Acme Team",
      "slug": "acme-team",
      "role": "admin"
    }
  }
}
```

### List My Workspaces

```text
GET /api/workspaces
```

Requires auth.

Returns workspaces where the user is an active member.

### Get Workspace

```text
GET /api/workspaces/:workspaceId
```

Requires active workspace membership.

### List Workspace Members

```text
GET /api/workspaces/:workspaceId/members
```

Requires active workspace membership.

### Invite Member

```text
POST /api/workspaces/:workspaceId/invites
```

Requires admin role.

Body:

```json
{
  "email": "teammate@example.com",
  "role": "member"
}
```

### Remove Member

```text
DELETE /api/workspaces/:workspaceId/members/:userId
```

Requires admin role.

## Channels

### Create Channel

```text
POST /api/workspaces/:workspaceId/channels
```

Requires admin role for the MVP.

Body:

```json
{
  "name": "general",
  "description": "Company-wide conversation",
  "type": "public"
}
```

### List Channels

```text
GET /api/workspaces/:workspaceId/channels
```

Requires active workspace membership.

Returns public channels and private channels the user belongs to.

### Get Channel

```text
GET /api/channels/:channelId
```

Requires channel access.

### Join Channel

```text
POST /api/channels/:channelId/members
```

Requires active workspace membership. Public channels may be joined directly. Private channels require invitation.

### Delete Channel

```text
DELETE /api/channels/:channelId
```

Requires admin role.

Soft-deletes the channel.

## Messages

### List Channel Messages

```text
GET /api/channels/:channelId/messages?before=messageId&limit=50
```

Requires channel access.

Response:

```json
{
  "data": {
    "messages": [
      {
        "id": "messageId",
        "channelId": "channelId",
        "sender": {
          "id": "userId",
          "name": "Jane Doe",
          "avatarUrl": null
        },
        "body": "Hello team",
        "attachments": [],
        "editedAt": null,
        "deletedAt": null,
        "createdAt": "2026-07-02T00:00:00.000Z"
      }
    ],
    "nextCursor": "messageId"
  }
}
```

### Create Message

```text
POST /api/channels/:channelId/messages
```

Requires channel access.

Body:

```json
{
  "body": "Hello team",
  "attachmentIds": []
}
```

The HTTP endpoint may be useful for non-realtime clients, but the primary chat path can use `message:send` over Socket.io.

### Edit Message

```text
PATCH /api/messages/:messageId
```

Requires message ownership.

Body:

```json
{
  "body": "Updated message"
}
```

### Delete Message

```text
DELETE /api/messages/:messageId
```

Requires message ownership or workspace admin role.

Soft-deletes the message.

## Uploads

### Upload Attachment

```text
POST /api/uploads
```

Requires auth.

Request type:

```text
multipart/form-data
```

Fields:

- `file`
- `workspaceId`

Response:

```json
{
  "data": {
    "attachment": {
      "id": "attachmentId",
      "fileName": "report.pdf",
      "mimeType": "application/pdf",
      "sizeBytes": 102400,
      "url": "https://..."
    }
  }
}
```

## Search

### Search Workspace

```text
GET /api/workspaces/:workspaceId/search?q=budget&type=messages
```

Requires active workspace membership.

Supported `type` values:

- `users`
- `channels`
- `messages`

Search can start simple with MongoDB text indexes and improve later.
