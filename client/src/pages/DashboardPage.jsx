import {
  Check,
  Edit3,
  FileText,
  Loader2,
  LogOut,
  MessageSquare,
  Paperclip,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  X
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  createChannel,
  listChannels
} from "../services/channelService.js";
import {
  createChannelMessage,
  deleteMessage,
  listChannelMessages,
  updateMessage
} from "../services/messageService.js";
import {
  inviteWorkspaceMember,
  listWorkspaceMembers,
  removeWorkspaceMember
} from "../services/memberService.js";
import {
  connectSocket,
  getSocket
} from "../services/socketClient.js";
import { searchWorkspace } from "../services/searchService.js";
import {
  createWorkspace,
  listWorkspaces
} from "../services/workspaceService.js";
import { uploadAttachment } from "../services/uploadService.js";
import { useAuthStore } from "../store/authStore.js";

const initialWorkspaceValues = {
  name: "",
  slug: "",
  description: ""
};

const initialChannelValues = {
  name: "",
  description: "",
  type: "public"
};

const initialInviteValues = {
  email: "",
  role: "member"
};

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function fileUrl(url) {
  if (!url) {
    return "#";
  }

  if (url.startsWith("http")) {
    return url;
  }

  return `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${url}`;
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState("");
  const [workspaceValues, setWorkspaceValues] = useState(initialWorkspaceValues);
  const [channelValues, setChannelValues] = useState(initialChannelValues);
  const [channels, setChannels] = useState([]);
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeChannelId, setActiveChannelId] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [editingMessageId, setEditingMessageId] = useState("");
  const [editingMessageBody, setEditingMessageBody] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState({
    users: [],
    channels: [],
    messages: []
  });
  const [inviteValues, setInviteValues] = useState(initialInviteValues);
  const [typingUsers, setTypingUsers] = useState([]);
  const [isChannelFormOpen, setIsChannelFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingChannels, setIsLoadingChannels] = useState(false);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isCreatingChannel, setIsCreatingChannel] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isUploadingAttachments, setIsUploadingAttachments] = useState(false);
  const [isMutatingMessage, setIsMutatingMessage] = useState(false);
  const [isInvitingMember, setIsInvitingMember] = useState(false);
  const [error, setError] = useState("");
  const [channelError, setChannelError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [memberError, setMemberError] = useState("");
  const [searchError, setSearchError] = useState("");
  const token = useAuthStore((state) => state.token);

  const activeWorkspace = useMemo(
    () =>
      workspaces.find((workspace) => workspace.id === activeWorkspaceId) ||
      workspaces[0],
    [activeWorkspaceId, workspaces]
  );

  const activeChannel = useMemo(
    () =>
      channels.find((channel) => channel.id === activeChannelId) || channels[0],
    [activeChannelId, channels]
  );

  const currentUserMembership = useMemo(
    () => members.find((member) => member.user.id === user?.id),
    [members, user?.id]
  );
  const canManageMembers = currentUserMembership?.role === "admin";

  useEffect(() => {
    let isMounted = true;

    async function loadWorkspaces() {
      try {
        const response = await listWorkspaces();
        const nextWorkspaces = response.data.workspaces || [];

        if (isMounted) {
          setWorkspaces(nextWorkspaces);
          setActiveWorkspaceId(nextWorkspaces[0]?.id || "");
        }
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError.response?.data?.error?.message ||
              "Could not load your workspaces."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadWorkspaces();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadChannels() {
      if (!activeWorkspace?.id) {
        setChannels([]);
        setActiveChannelId("");
        return;
      }

      setIsLoadingChannels(true);
      setChannelError("");

      try {
        const response = await listChannels(activeWorkspace.id);
        const nextChannels = response.data.channels || [];

        if (isMounted) {
          setChannels(nextChannels);
          setActiveChannelId(nextChannels[0]?.id || "");
        }
      } catch (requestError) {
        if (isMounted) {
          setChannelError(
            requestError.response?.data?.error?.message ||
              "Could not load channels."
          );
          setChannels([]);
          setActiveChannelId("");
        }
      } finally {
        if (isMounted) {
          setIsLoadingChannels(false);
        }
      }
    }

    loadChannels();

    return () => {
      isMounted = false;
    };
  }, [activeWorkspace?.id]);

  useEffect(() => {
    let isMounted = true;

    async function runSearch() {
      if (!activeWorkspace?.id || !searchQuery.trim()) {
        setSearchResults({ users: [], channels: [], messages: [] });
        setSearchError("");
        return;
      }

      setIsSearching(true);
      setSearchError("");

      try {
        const response = await searchWorkspace(activeWorkspace.id, searchQuery);

        if (isMounted) {
          setSearchResults(response.data);
        }
      } catch (requestError) {
        if (isMounted) {
          setSearchError(
            requestError.response?.data?.error?.message || "Search failed."
          );
          setSearchResults({ users: [], channels: [], messages: [] });
        }
      } finally {
        if (isMounted) {
          setIsSearching(false);
        }
      }
    }

    const timeoutId = window.setTimeout(runSearch, 250);

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
    };
  }, [activeWorkspace?.id, searchQuery]);

  useEffect(() => {
    let isMounted = true;

    async function loadMembers() {
      if (!activeWorkspace?.id) {
        setMembers([]);
        return;
      }

      setIsLoadingMembers(true);
      setMemberError("");

      try {
        const response = await listWorkspaceMembers(activeWorkspace.id);

        if (isMounted) {
          setMembers(response.data.members || []);
        }
      } catch (requestError) {
        if (isMounted) {
          setMemberError(
            requestError.response?.data?.error?.message ||
              "Could not load members."
          );
          setMembers([]);
        }
      } finally {
        if (isMounted) {
          setIsLoadingMembers(false);
        }
      }
    }

    loadMembers();

    return () => {
      isMounted = false;
    };
  }, [activeWorkspace?.id]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const socket = getSocket() || connectSocket(token);

    return () => {
      socket.off("message:new");
    };
  }, [token]);

  useEffect(() => {
    let isMounted = true;

    async function loadMessages() {
      if (!activeChannel?.id) {
        setMessages([]);
        return;
      }

      setIsLoadingMessages(true);
      setMessageError("");

      try {
        const response = await listChannelMessages(activeChannel.id);

        if (isMounted) {
          setMessages(response.data.messages || []);
        }
      } catch (requestError) {
        if (isMounted) {
          setMessageError(
            requestError.response?.data?.error?.message ||
              "Could not load messages."
          );
          setMessages([]);
        }
      } finally {
        if (isMounted) {
          setIsLoadingMessages(false);
        }
      }
    }

    loadMessages();

    return () => {
      isMounted = false;
    };
  }, [activeChannel?.id]);

  useEffect(() => {
    if (!activeChannel?.id || !token) {
      return undefined;
    }

    const socket = getSocket() || connectSocket(token);

    socket.emit("channel:join", { channelId: activeChannel.id });

    function handleNewMessage(payload) {
      const incomingMessage = payload.message;

      if (incomingMessage.channelId?.toString() !== activeChannel.id?.toString()) {
        return;
      }

      setMessages((current) => {
        if (
          current.some(
            (message) => message.id?.toString() === incomingMessage.id?.toString()
          )
        ) {
          return current;
        }

        return [...current, incomingMessage];
      });
    }

    function handleUpdatedMessage(payload) {
      const updatedMessage = payload.message;

      if (updatedMessage.channelId?.toString() !== activeChannel.id?.toString()) {
        return;
      }

      setMessages((current) =>
        current.map((message) =>
          message.id?.toString() === updatedMessage.id?.toString()
            ? updatedMessage
            : message
        )
      );
    }

    function handleDeletedMessage(payload) {
      if (payload.channelId?.toString() !== activeChannel.id?.toString()) {
        return;
      }

      setMessages((current) =>
        current.filter(
          (message) => message.id?.toString() !== payload.messageId?.toString()
        )
      );
    }

    function handleTypingStart(payload) {
      if (payload.channelId?.toString() !== activeChannel.id?.toString()) {
        return;
      }

      setTypingUsers((current) => {
        if (current.some((typingUser) => typingUser.id === payload.user.id)) {
          return current;
        }

        return [...current, payload.user];
      });
    }

    function handleTypingStop(payload) {
      if (payload.channelId?.toString() !== activeChannel.id?.toString()) {
        return;
      }

      setTypingUsers((current) =>
        current.filter((typingUser) => typingUser.id !== payload.userId)
      );
    }

    socket.on("message:new", handleNewMessage);
    socket.on("message:update", handleUpdatedMessage);
    socket.on("message:delete", handleDeletedMessage);
    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);

    return () => {
      socket.emit("typing:stop", { channelId: activeChannel.id });
      socket.emit("channel:leave", { channelId: activeChannel.id });
      socket.off("message:new", handleNewMessage);
      socket.off("message:update", handleUpdatedMessage);
      socket.off("message:delete", handleDeletedMessage);
      socket.off("typing:start", handleTypingStart);
      socket.off("typing:stop", handleTypingStop);
      setTypingUsers([]);
    };
  }, [activeChannel?.id, token]);

  useEffect(() => {
    if (!activeChannel?.id || !messageBody.trim()) {
      return undefined;
    }

    const socket = getSocket();

    if (!socket?.connected) {
      return undefined;
    }

    socket.emit("typing:start", { channelId: activeChannel.id });

    const timeoutId = window.setTimeout(() => {
      socket.emit("typing:stop", { channelId: activeChannel.id });
    }, 1200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [activeChannel?.id, messageBody]);

  function updateWorkspaceValue(event) {
    const { name, value } = event.target;

    setWorkspaceValues((current) => ({
      ...current,
      [name]: value,
      ...(name === "name" && !current.slug
        ? {
            slug: slugify(value)
          }
        : {})
    }));
  }

  function updateChannelValue(event) {
    const { name, value } = event.target;

    setChannelValues((current) => ({
      ...current,
      [name]: name === "name" ? slugify(value) : value
    }));
  }

  function updateInviteValue(event) {
    const { name, value } = event.target;

    setInviteValues((current) => ({
      ...current,
      [name]: value
    }));
  }

  async function handleCreateWorkspace(event) {
    event.preventDefault();
    setError("");
    setIsCreating(true);

    try {
      const payload = {
        ...workspaceValues,
        slug: workspaceValues.slug || slugify(workspaceValues.name)
      };
      const response = await createWorkspace(payload);
      const workspace = response.data.workspace;

      setWorkspaces((current) => [workspace, ...current]);
      setActiveWorkspaceId(workspace.id);
      setWorkspaceValues(initialWorkspaceValues);
    } catch (requestError) {
      setError(
        requestError.response?.data?.error?.message ||
          "Could not create that workspace."
      );
    } finally {
      setIsCreating(false);
    }
  }

  async function handleCreateChannel(event) {
    event.preventDefault();

    if (!activeWorkspace?.id) {
      return;
    }

    setChannelError("");
    setIsCreatingChannel(true);

    try {
      const payload = {
        ...channelValues,
        name: slugify(channelValues.name)
      };
      const response = await createChannel(activeWorkspace.id, payload);
      const channel = response.data.channel;

      setChannels((current) => [...current, channel]);
      setActiveChannelId(channel.id);
      setChannelValues(initialChannelValues);
      setIsChannelFormOpen(false);
    } catch (requestError) {
      setChannelError(
        requestError.response?.data?.error?.message ||
          "Could not create that channel."
      );
    } finally {
      setIsCreatingChannel(false);
    }
  }

  async function handleSendMessage(event) {
    event.preventDefault();

    if (!activeChannel?.id || (!messageBody.trim() && !selectedFiles.length)) {
      return;
    }

    setMessageError("");
    setIsSendingMessage(true);
    setIsUploadingAttachments(selectedFiles.length > 0);

    const body = messageBody.trim();
    const clientMessageId = crypto.randomUUID();

    try {
      const uploadedAttachments = [];

      for (const file of selectedFiles) {
        const response = await uploadAttachment(activeWorkspace.id, file);
        uploadedAttachments.push(response.data.attachment);
      }

      const attachmentIds = uploadedAttachments.map(
        (attachment) => attachment.id
      );
      const socket = getSocket();

      if (socket?.connected) {
        await new Promise((resolve, reject) => {
          socket.emit(
            "message:send",
            {
              channelId: activeChannel.id,
              clientMessageId,
              body,
              attachmentIds
            },
            (acknowledgement) => {
              if (acknowledgement?.ok) {
                resolve(acknowledgement.data);
              } else {
                reject(new Error(acknowledgement?.error?.message || "Send failed"));
              }
            }
          );
        });
      } else {
        const response = await createChannelMessage(activeChannel.id, {
          body,
          attachmentIds
        });

        setMessages((current) => [...current, response.data.message]);
      }

      setMessageBody("");
      setSelectedFiles([]);
      getSocket()?.emit("typing:stop", { channelId: activeChannel.id });
    } catch (requestError) {
      setMessageError(
        requestError.response?.data?.error?.message ||
          requestError.message ||
          "Could not send message."
      );
    } finally {
      setIsSendingMessage(false);
      setIsUploadingAttachments(false);
    }
  }

  function handleFileSelect(event) {
    setSelectedFiles(Array.from(event.target.files || []).slice(0, 4));
    event.target.value = "";
  }

  function removeSelectedFile(fileName) {
    setSelectedFiles((current) =>
      current.filter((file) => file.name !== fileName)
    );
  }

  function beginEditMessage(message) {
    setEditingMessageId(message.id);
    setEditingMessageBody(message.body);
    setMessageError("");
  }

  function cancelEditMessage() {
    setEditingMessageId("");
    setEditingMessageBody("");
  }

  async function handleUpdateMessage(event) {
    event.preventDefault();

    if (!editingMessageId || !editingMessageBody.trim()) {
      return;
    }

    setIsMutatingMessage(true);
    setMessageError("");

    try {
      const response = await updateMessage(editingMessageId, {
        body: editingMessageBody.trim()
      });
      const updatedMessage = response.data.message;

      setMessages((current) =>
        current.map((message) =>
          message.id === updatedMessage.id ? updatedMessage : message
        )
      );
      cancelEditMessage();
    } catch (requestError) {
      setMessageError(
        requestError.response?.data?.error?.message ||
          "Could not update message."
      );
    } finally {
      setIsMutatingMessage(false);
    }
  }

  async function handleDeleteMessage(message) {
    setIsMutatingMessage(true);
    setMessageError("");

    try {
      await deleteMessage(message.id);
      setMessages((current) =>
        current.filter((currentMessage) => currentMessage.id !== message.id)
      );
    } catch (requestError) {
      setMessageError(
        requestError.response?.data?.error?.message ||
          "Could not delete message."
      );
    } finally {
      setIsMutatingMessage(false);
    }
  }

  async function handleInviteMember(event) {
    event.preventDefault();

    if (!activeWorkspace?.id) {
      return;
    }

    setMemberError("");
    setIsInvitingMember(true);

    try {
      const response = await inviteWorkspaceMember(
        activeWorkspace.id,
        inviteValues
      );
      const member = response.data.member;

      setMembers((current) => {
        const withoutExisting = current.filter(
          (currentMember) => currentMember.user.id !== member.user.id
        );

        return [...withoutExisting, member];
      });
      setInviteValues(initialInviteValues);
    } catch (requestError) {
      setMemberError(
        requestError.response?.data?.error?.message ||
          "Could not add that member."
      );
    } finally {
      setIsInvitingMember(false);
    }
  }

  async function handleRemoveMember(member) {
    if (!activeWorkspace?.id) {
      return;
    }

    setMemberError("");

    try {
      await removeWorkspaceMember(activeWorkspace.id, member.user.id);
      setMembers((current) =>
        current.filter((currentMember) => currentMember.user.id !== member.user.id)
      );
    } catch (requestError) {
      setMemberError(
        requestError.response?.data?.error?.message ||
          "Could not remove that member."
      );
    }
  }

  function handleSearchChannelSelect(channelId) {
    setActiveChannelId(channelId);
    setSearchQuery("");
  }

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 text-ink">
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <Loader2 className="animate-spin text-brand" size={20} />
          <span className="text-sm font-medium">Loading your workspace...</span>
        </div>
      </main>
    );
  }

  if (!workspaces.length) {
    return (
      <main className="min-h-screen bg-mist px-4 py-6 text-ink sm:px-6 lg:px-8">
        <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl items-center">
          <div className="grid w-full gap-8 lg:grid-cols-[1fr_420px] lg:items-center">
            <section>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-brand">
                <Sparkles size={16} />
                First workspace
              </div>
              <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
                Create the place where your team will work together.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
                A workspace keeps members, channels, messages, files, and admin
                controls organized under one team home.
              </p>
            </section>

            <form
              className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
              onSubmit={handleCreateWorkspace}
            >
              <h2 className="text-2xl font-semibold">Create workspace</h2>
              <p className="mt-2 text-sm text-slate-500">
                Start with a name and a short URL-friendly slug.
              </p>

              <label className="mt-6 block">
                <span className="mb-1 block text-sm font-medium">
                  Workspace name
                </span>
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  name="name"
                  onChange={updateWorkspaceValue}
                  placeholder="Tech Minds Academy"
                  required
                  type="text"
                  value={workspaceValues.name}
                />
              </label>

              <label className="mt-4 block">
                <span className="mb-1 block text-sm font-medium">Slug</span>
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  name="slug"
                  onChange={updateWorkspaceValue}
                  placeholder="tech-minds-academy"
                  required
                  type="text"
                  value={workspaceValues.slug}
                />
              </label>

              <label className="mt-4 block">
                <span className="mb-1 block text-sm font-medium">
                  Description
                </span>
                <textarea
                  className="min-h-24 w-full resize-none rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  name="description"
                  onChange={updateWorkspaceValue}
                  placeholder="Internal communication for our students and staff."
                  value={workspaceValues.description}
                />
              </label>

              {error && (
                <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                className="mt-5 flex min-h-11 w-full items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isCreating}
                type="submit"
              >
                {isCreating ? "Creating..." : "Create workspace"}
              </button>

              <button
                className="mt-3 flex min-h-10 w-full items-center justify-center rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={logout}
                type="button"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen grid-cols-1 bg-white text-ink lg:grid-cols-[260px_1fr_300px]">
      <aside className="border-r border-slate-200 bg-slate-50 p-4">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-md bg-brand text-white">
            <MessageSquare size={20} />
          </div>
          <div>
            <h1 className="font-semibold">ConnectHub</h1>
            <p className="text-xs text-slate-500">
              {activeWorkspace?.name || "Workspace"}
            </p>
          </div>
        </div>

        {workspaces.length > 1 && (
          <select
            className="mb-4 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
            onChange={(event) => setActiveWorkspaceId(event.target.value)}
            value={activeWorkspace?.id || ""}
          >
            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
        )}

        <div className="mb-4">
          <label className="flex w-full items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
            <Search size={16} />
            <input
              className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search workspace"
              type="search"
              value={searchQuery}
            />
          </label>

          {searchQuery.trim() && (
            <div className="mt-2 max-h-96 overflow-y-auto rounded-md border border-slate-200 bg-white p-3 shadow-sm">
              {isSearching && (
                <div className="flex items-center gap-2 py-2 text-xs text-slate-500">
                  <Loader2 className="animate-spin" size={14} />
                  Searching
                </div>
              )}

              {searchError && (
                <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
                  {searchError}
                </p>
              )}

              {!isSearching && !searchError && (
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase text-slate-400">
                      Channels
                    </p>
                    {searchResults.channels.length ? (
                      <div className="space-y-1">
                        {searchResults.channels.map((channel) => (
                          <button
                            className="w-full rounded-md px-2 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                            key={channel.id}
                            onClick={() => handleSearchChannelSelect(channel.id)}
                            type="button"
                          >
                            # {channel.name}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">No channels found.</p>
                    )}
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase text-slate-400">
                      Members
                    </p>
                    {searchResults.users.length ? (
                      <div className="space-y-2">
                        {searchResults.users.map((resultUser) => (
                          <div className="text-xs" key={resultUser.id}>
                            <p className="font-semibold text-slate-700">
                              {resultUser.name}
                            </p>
                            <p className="truncate text-slate-400">
                              {resultUser.email}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">No members found.</p>
                    )}
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase text-slate-400">
                      Messages
                    </p>
                    {searchResults.messages.length ? (
                      <div className="space-y-2">
                        {searchResults.messages.map((message) => (
                          <button
                            className="w-full rounded-md px-2 py-1.5 text-left text-xs text-slate-600 hover:bg-slate-50"
                            key={message.id}
                            onClick={() => handleSearchChannelSelect(message.channelId)}
                            type="button"
                          >
                            <span className="font-semibold text-slate-700">
                              {message.sender?.name || "Unknown"}:
                            </span>{" "}
                            {message.body}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">No messages found.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Channels
          </span>
          <button
            className="grid h-7 w-7 place-items-center rounded-md hover:bg-slate-200"
            onClick={() => setIsChannelFormOpen((value) => !value)}
            title="Create channel"
            type="button"
          >
            <Plus size={16} />
          </button>
        </div>

        {isChannelFormOpen && (
          <form
            className="mb-4 rounded-md border border-slate-200 bg-white p-3"
            onSubmit={handleCreateChannel}
          >
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                Channel name
              </span>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                name="name"
                onChange={updateChannelValue}
                placeholder="announcements"
                required
                type="text"
                value={channelValues.name}
              />
            </label>
            <label className="mt-3 block">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                Description
              </span>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                name="description"
                onChange={updateChannelValue}
                placeholder="Team updates"
                type="text"
                value={channelValues.description}
              />
            </label>
            {channelError && (
              <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
                {channelError}
              </p>
            )}
            <button
              className="mt-3 flex min-h-9 w-full items-center justify-center rounded-md bg-brand px-3 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isCreatingChannel}
              type="submit"
            >
              {isCreatingChannel ? "Creating..." : "Create channel"}
            </button>
          </form>
        )}

        {!isChannelFormOpen && channelError && (
          <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
            {channelError}
          </p>
        )}

        <nav className="space-y-1">
          {isLoadingChannels && (
            <div className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-500">
              <Loader2 className="animate-spin" size={15} />
              Loading channels
            </div>
          )}

          {!isLoadingChannels &&
            channels.map((channel) => (
              <button
                className={`w-full rounded-md px-3 py-2 text-left text-sm font-medium ${
                  activeChannel?.id === channel.id
                    ? "bg-white text-brand shadow-sm"
                    : "text-slate-700 hover:bg-white"
                }`}
                key={channel.id}
                onClick={() => setActiveChannelId(channel.id)}
                type="button"
              >
                # {channel.name}
              </button>
            ))}

          {!isLoadingChannels && !channels.length && (
            <p className="rounded-md border border-dashed border-slate-300 bg-white px-3 py-3 text-xs leading-5 text-slate-500">
              No channels yet. Create your first channel to start organizing
              conversations.
            </p>
          )}
        </nav>
      </aside>

      <section className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-semibold">
              {activeChannel ? `# ${activeChannel.name}` : "Create a channel"}
            </h2>
            <p className="text-sm text-slate-500">
              {activeChannel?.description ||
                "Channels keep workspace conversations organized."}
            </p>
          </div>
          <button
            className="grid h-9 w-9 place-items-center rounded-md hover:bg-slate-100"
            onClick={logout}
            title="Log out"
            type="button"
          >
            <LogOut size={18} />
          </button>
        </header>

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {isLoadingMessages && (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
                <Loader2 className="animate-spin" size={16} />
                Loading messages
              </div>
            )}

            {!isLoadingMessages && messageError && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                {messageError}
              </p>
            )}

            {!isLoadingMessages &&
              !messageError &&
              messages.map((message) => {
                const canManageMessage =
                  message.sender?.id === user?.id || canManageMembers;
                const isEditing = editingMessageId === message.id;

                return (
                  <div className="group flex gap-3" key={message.id}>
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-brand text-sm font-semibold text-white">
                      {(message.sender?.name || user?.name || "?").slice(0, 1)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <p className="font-semibold">
                          {message.sender?.name || "Unknown user"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {message.createdAt
                            ? new Date(message.createdAt).toLocaleString()
                            : ""}
                        </p>
                        {message.editedAt && (
                          <p className="text-xs text-slate-400">edited</p>
                        )}
                      </div>

                      {isEditing ? (
                        <form
                          className="mt-2 flex items-start gap-2"
                          onSubmit={handleUpdateMessage}
                        >
                          <textarea
                            className="min-h-20 flex-1 resize-none rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                            onChange={(event) =>
                              setEditingMessageBody(event.target.value)
                            }
                            value={editingMessageBody}
                          />
                          <button
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand text-white disabled:opacity-50"
                            disabled={
                              isMutatingMessage || !editingMessageBody.trim()
                            }
                            title="Save message"
                            type="submit"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50"
                            onClick={cancelEditMessage}
                            title="Cancel edit"
                            type="button"
                          >
                            <X size={16} />
                          </button>
                        </form>
                      ) : (
                        <>
                          {message.body && (
                            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                              {message.body}
                            </p>
                          )}
                          {message.attachments?.length > 0 && (
                            <div className="mt-3 grid gap-2">
                              {message.attachments.map((attachment) => (
                                <a
                                  className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50"
                                  href={fileUrl(attachment.url)}
                                  key={attachment.id}
                                  rel="noreferrer"
                                  target="_blank"
                                >
                                  <FileText size={16} />
                                  <span className="min-w-0 flex-1 truncate">
                                    {attachment.fileName}
                                  </span>
                                </a>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {canManageMessage && !isEditing && (
                      <div className="flex shrink-0 gap-1 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                        {message.sender?.id === user?.id && (
                          <button
                            className="grid h-8 w-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            onClick={() => beginEditMessage(message)}
                            title="Edit message"
                            type="button"
                          >
                            <Edit3 size={15} />
                          </button>
                        )}
                        <button
                          className="grid h-8 w-8 place-items-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
                          disabled={isMutatingMessage}
                          onClick={() => handleDeleteMessage(message)}
                          title="Delete message"
                          type="button"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

            {!isLoadingMessages &&
              !messageError &&
              activeChannel &&
              !messages.length && (
                <div className="flex h-full items-center justify-center text-center">
                  <div>
                    <p className="mb-2 text-sm text-slate-500">
                      Logged in as {user?.name || user?.email || "a ConnectHub user"}
                    </p>
                    <h3 className="text-2xl font-semibold">
                      Start the conversation.
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                      Send the first message in this channel. It will be saved
                      and broadcast through Socket.io when the server is running.
                    </p>
                  </div>
                </div>
              )}
          </div>

          <form
            className="border-t border-slate-200 p-4"
            onSubmit={handleSendMessage}
          >
            {typingUsers.length > 0 && (
              <p className="mb-2 px-1 text-xs font-medium text-slate-500">
                {typingUsers.map((typingUser) => typingUser.name).join(", ")}{" "}
                {typingUsers.length === 1 ? "is" : "are"} typing...
              </p>
            )}
            {selectedFiles.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {selectedFiles.map((file) => (
                  <span
                    className="inline-flex max-w-full items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600"
                    key={file.name}
                  >
                    <Paperclip size={13} />
                    <span className="max-w-40 truncate">{file.name}</span>
                    <button
                      className="text-slate-400 hover:text-red-600"
                      onClick={() => removeSelectedFile(file.name)}
                      type="button"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-end gap-3 rounded-md border border-slate-200 bg-white p-2 shadow-sm">
              <textarea
                className="max-h-36 min-h-11 flex-1 resize-none border-0 px-2 py-2 text-sm outline-none"
                disabled={!activeChannel || isSendingMessage}
                onChange={(event) => setMessageBody(event.target.value)}
                placeholder={
                  activeChannel
                    ? `Message #${activeChannel.name}`
                    : "Create a channel before messaging"
                }
                value={messageBody}
              />
              <label className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-md border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800">
                <Paperclip size={18} />
                <input
                  className="hidden"
                  disabled={!activeChannel || isSendingMessage}
                  multiple
                  onChange={handleFileSelect}
                  type="file"
                />
              </label>
              <button
                className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-brand text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={
                  !activeChannel ||
                  (!messageBody.trim() && !selectedFiles.length) ||
                  isSendingMessage
                }
                title="Send message"
                type="submit"
              >
                {isSendingMessage || isUploadingAttachments ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      <aside className="border-l border-slate-200 bg-slate-50 p-4">
        <div className="mb-4">
          <h2 className="font-semibold">Members</h2>
          <p className="text-xs text-slate-500">
            {members.length} active {members.length === 1 ? "member" : "members"}
          </p>
        </div>

        {canManageMembers && (
          <form
            className="mb-4 rounded-md border border-slate-200 bg-white p-3"
            onSubmit={handleInviteMember}
          >
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                Add by email
              </span>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                name="email"
                onChange={updateInviteValue}
                placeholder="teammate@example.com"
                required
                type="email"
                value={inviteValues.email}
              />
            </label>

            <label className="mt-3 block">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                Role
              </span>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                name="role"
                onChange={updateInviteValue}
                value={inviteValues.role}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </label>

            <button
              className="mt-3 flex min-h-9 w-full items-center justify-center rounded-md bg-brand px-3 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isInvitingMember}
              type="submit"
            >
              {isInvitingMember ? "Adding..." : "Add member"}
            </button>
          </form>
        )}

        {memberError && (
          <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
            {memberError}
          </p>
        )}

        {isLoadingMembers && (
          <div className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-500">
            <Loader2 className="animate-spin" size={15} />
            Loading members
          </div>
        )}

        <div className="space-y-2">
          {!isLoadingMembers &&
            members.map((member) => (
              <div
                className="rounded-md border border-slate-200 bg-white p-3"
                key={member.id}
              >
                <div className="flex items-start gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-slate-900 text-sm font-semibold text-white">
                    {member.user.name.slice(0, 1)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {member.user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {member.user.email}
                    </p>
                    <p className="mt-1 text-xs font-medium capitalize text-brand">
                      {member.role}
                    </p>
                  </div>
                </div>

                {canManageMembers && member.user.id !== user?.id && (
                  <button
                    className="mt-3 text-xs font-semibold text-red-600 hover:text-red-700"
                    onClick={() => handleRemoveMember(member)}
                    type="button"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
        </div>
      </aside>
    </main>
  );
}
