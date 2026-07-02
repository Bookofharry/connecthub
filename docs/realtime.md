# Realtime Contract

ConnectHub uses Socket.io for live collaboration events.

REST remains the source of truth for durable data. Socket.io is used to deliver changes quickly after the server validates and persists them.

## Connection

The client connects after login and sends the JWT in the socket auth payload.

Client example:

```js
io(API_URL, {
  auth: {
    token: "jwt"
  }
});
```

Server behavior:

- Validate token during socket connection.
- Attach `userId` to the socket context.
- Reject unauthenticated sockets.

## Room Naming

Use predictable server-only room names.

```text
workspace:<workspaceId>
channel:<channelId>
user:<userId>
conversation:<conversationId>
```

Clients should request joins by ID. The server builds the actual room names.

## Event Naming

Use `domain:action` names.

Examples:

- `workspace:join`
- `channel:join`
- `message:send`
- `message:new`
- `typing:start`
- `presence:update`

## Workspace Events

### workspace:join

Client emits:

```json
{
  "workspaceId": "workspaceId"
}
```

Server behavior:

- Verify active workspace membership.
- Join `workspace:<workspaceId>`.
- Emit `presence:update` to the workspace room.

### workspace:leave

Client emits:

```json
{
  "workspaceId": "workspaceId"
}
```

Server behavior:

- Leave `workspace:<workspaceId>`.

## Channel Events

### channel:join

Client emits:

```json
{
  "channelId": "channelId"
}
```

Server behavior:

- Load channel.
- Verify workspace membership.
- Verify private channel membership when needed.
- Join `channel:<channelId>`.

### channel:leave

Client emits:

```json
{
  "channelId": "channelId"
}
```

Server behavior:

- Leave `channel:<channelId>`.

## Message Events

### message:send

Client emits:

```json
{
  "channelId": "channelId",
  "clientMessageId": "temporary-client-id",
  "body": "Hello team",
  "attachmentIds": []
}
```

Server behavior:

- Validate payload.
- Verify channel access.
- Persist message.
- Emit `message:new` to `channel:<channelId>`.
- Include `clientMessageId` so the sending client can reconcile optimistic UI.

Server emits `message:new`:

```json
{
  "clientMessageId": "temporary-client-id",
  "message": {
    "id": "messageId",
    "workspaceId": "workspaceId",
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
}
```

### message:update

Server emits after a message is edited:

```json
{
  "message": {
    "id": "messageId",
    "body": "Updated message",
    "editedAt": "2026-07-02T00:05:00.000Z"
  }
}
```

### message:delete

Server emits after a message is soft-deleted:

```json
{
  "messageId": "messageId",
  "channelId": "channelId",
  "deletedAt": "2026-07-02T00:10:00.000Z"
}
```

## Typing Events

Typing events should not be persisted.

### typing:start

Client emits:

```json
{
  "channelId": "channelId"
}
```

Server emits to other channel members:

```json
{
  "channelId": "channelId",
  "user": {
    "id": "userId",
    "name": "Jane Doe"
  }
}
```

### typing:stop

Client emits:

```json
{
  "channelId": "channelId"
}
```

Server emits to other channel members:

```json
{
  "channelId": "channelId",
  "userId": "userId"
}
```

Client behavior:

- Emit `typing:start` when the user begins typing.
- Debounce repeated start events.
- Emit `typing:stop` after inactivity or when the message is sent.
- Clear stale typing indicators after a short timeout.

## Presence Events

Presence can start as in-memory state and move to Redis later.

### presence:update

Server emits:

```json
{
  "workspaceId": "workspaceId",
  "userId": "userId",
  "status": "online",
  "lastSeenAt": null
}
```

On disconnect, the server should mark the user offline after a short grace period to avoid flickering during reconnects.

## Error Events

For socket-specific failures, emit:

```text
error:event
```

Payload:

```json
{
  "code": "FORBIDDEN",
  "message": "You do not have access to this channel",
  "requestId": "optional-id"
}
```

Common socket error codes:

- `UNAUTHORIZED`
- `FORBIDDEN`
- `VALIDATION_ERROR`
- `NOT_FOUND`
- `RATE_LIMITED`

## Reconnection

Client behavior after reconnect:

1. Re-authenticate through Socket.io auth.
2. Rejoin the active workspace.
3. Rejoin the active channel.
4. Refetch recent message history through REST.

This avoids relying on missed socket events.

## Scaling

When the server runs more than one instance:

- Add the Socket.io Redis adapter.
- Move presence state to Redis.
- Keep message persistence in MongoDB.
- Make event handlers idempotent where possible.

## MVP Event List

Start with:

- `workspace:join`
- `channel:join`
- `channel:leave`
- `message:send`
- `message:new`

Add later:

- `message:update`
- `message:delete`
- `typing:start`
- `typing:stop`
- `presence:update`
