import { MessageSquare, ShieldCheck, Users } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register } from "../services/authService.js";
import { useAuthStore } from "../store/authStore.js";

const initialValues = {
  name: "",
  email: "",
  password: ""
};

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const setSession = useAuthStore((state) => state.setSession);
  const navigate = useNavigate();

  const isRegister = mode === "register";

  function updateValue(event) {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = isRegister ? await register(values) : await login(values);
      setSession(response.data.token, response.data.user);
      navigate("/app");
    } catch (requestError) {
      setError(
        requestError.response?.data?.error?.message ||
          "We could not complete that request."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  return (
    <main className="min-h-screen bg-mist text-ink">
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 lg:grid-cols-[1fr_420px]">
        <section className="flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-12">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-brand text-white">
              <MessageSquare size={22} />
            </div>
            <span className="text-lg font-semibold">ConnectHub</span>
          </div>

          <div className="max-w-2xl py-12">
            <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-brand">
              Team communication
            </p>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              Organized workspaces, channels, and messages for focused teams.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
              Start with the core flow: authenticate, join a workspace, open a
              channel, and exchange real-time messages.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-md border border-slate-200 bg-white p-4">
              <ShieldCheck className="text-teal" size={24} />
              <span className="text-sm font-medium">JWT protected routes</span>
            </div>
            <div className="flex items-center gap-3 rounded-md border border-slate-200 bg-white p-4">
              <Users className="text-brand" size={24} />
              <span className="text-sm font-medium">Workspace-first access</span>
            </div>
          </div>
        </section>

        <section className="flex items-center px-6 py-8 sm:px-10 lg:px-0">
          <form
            className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
            onSubmit={handleSubmit}
          >
            <div className="mb-6">
              <h2 className="text-2xl font-semibold">
                {isRegister ? "Create account" : "Welcome back"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {isRegister
                  ? "Register to create or join your first workspace."
                  : "Log in to continue to your workspace."}
              </p>
            </div>

            <div className="mb-5 grid grid-cols-2 rounded-md bg-slate-100 p-1">
              <button
                className={`rounded px-3 py-2 text-sm font-medium ${
                  !isRegister ? "bg-white shadow-sm" : "text-slate-600"
                }`}
                type="button"
                onClick={() => switchMode("login")}
              >
                Login
              </button>
              <button
                className={`rounded px-3 py-2 text-sm font-medium ${
                  isRegister ? "bg-white shadow-sm" : "text-slate-600"
                }`}
                type="button"
                onClick={() => switchMode("register")}
              >
                Register
              </button>
            </div>

            {isRegister && (
              <label className="mb-4 block">
                <span className="mb-1 block text-sm font-medium">Name</span>
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  name="name"
                  onChange={updateValue}
                  placeholder="Jane Doe"
                  type="text"
                  value={values.name}
                />
              </label>
            )}

            <label className="mb-4 block">
              <span className="mb-1 block text-sm font-medium">Email</span>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                name="email"
                onChange={updateValue}
                placeholder="jane@example.com"
                type="email"
                value={values.email}
              />
            </label>

            <label className="mb-5 block">
              <span className="mb-1 block text-sm font-medium">Password</span>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                name="password"
                onChange={updateValue}
                placeholder="At least 8 characters"
                type="password"
                value={values.password}
              />
            </label>

            {error && (
              <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              className="w-full rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Login"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
