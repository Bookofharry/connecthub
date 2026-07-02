import {
  ArrowRight,
  Bell,
  Building2,
  Check,
  ChevronDown,
  FileText,
  GraduationCap,
  Hash,
  Layers,
  LockKeyhole,
  Menu,
  MessageCircle,
  MessageSquare,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";

const navLinks = ["Features", "Solutions", "Pricing", "FAQ"];

const trustedNames = [
  "Tech Minds Academy",
  "Nevila Systems",
  "Code Campus",
  "BuildLab"
];

const problems = [
  "Announcements disappear inside noisy group chats.",
  "Personal and work conversations live in the same place.",
  "Teams lack clear channels for departments and projects.",
  "Admins cannot manage members, files, or access with confidence."
];

const features = [
  {
    icon: Layers,
    title: "Workspaces",
    text: "Create focused spaces for every school, company, club, or team."
  },
  {
    icon: Hash,
    title: "Channels",
    text: "Organize conversations by class, department, project, or topic."
  },
  {
    icon: MessageCircle,
    title: "Direct Messages",
    text: "Keep quick one-to-one conversations connected to the workspace."
  },
  {
    icon: FileText,
    title: "File Sharing",
    text: "Share documents, images, and resources without losing context."
  },
  {
    icon: Search,
    title: "Search",
    text: "Find users, channels, messages, and files from one reliable place."
  },
  {
    icon: ShieldCheck,
    title: "Admin Control",
    text: "Manage members, roles, channels, and workspace access cleanly."
  },
  {
    icon: Users,
    title: "Online Status",
    text: "See who is available, active, or away before starting a conversation."
  },
  {
    icon: Bell,
    title: "Notifications",
    text: "Track unread messages and new updates across the workspace."
  }
];

const solutions = [
  {
    icon: GraduationCap,
    title: "For Schools",
    text: "Coordinate classes, clubs, departments, and announcements in structured channels."
  },
  {
    icon: Rocket,
    title: "For Startups",
    text: "Move fast with a shared workspace for product, support, design, and growth."
  },
  {
    icon: Building2,
    title: "For Small Businesses",
    text: "Bring managers, staff, documents, and updates into one professional system."
  },
  {
    icon: Sparkles,
    title: "For Student Teams",
    text: "Run projects, study groups, and hackathon teams without scattered chats."
  }
];

const steps = [
  "Create Workspace",
  "Invite Members",
  "Create Channels",
  "Start Collaborating"
];

const pricing = [
  {
    name: "Free",
    price: "$0",
    description: "For student teams and small groups starting out.",
    features: ["1 workspace", "5 channels", "Basic messaging", "Community support"]
  },
  {
    name: "Pro",
    price: "$12",
    description: "For growing teams that need structure and speed.",
    features: ["Unlimited channels", "Direct messages", "File sharing", "Priority support"],
    highlighted: true
  },
  {
    name: "Business",
    price: "$29",
    description: "For organizations that need admin control at scale.",
    features: ["Advanced admin tools", "Workspace analytics", "Audit-ready controls", "Dedicated support"]
  }
];

const faqs = [
  {
    question: "Who is ConnectHub built for?",
    answer:
      "ConnectHub is built for schools, startups, small businesses, NGOs, churches, and student teams that need organized internal communication."
  },
  {
    question: "How is it different from WhatsApp groups?",
    answer:
      "ConnectHub separates conversations into workspaces, channels, and direct messages, so announcements, files, and decisions are easier to find."
  },
  {
    question: "Does ConnectHub support real-time messaging?",
    answer:
      "Yes. The product is designed around real-time messages, typing indicators, online status, and unread notifications."
  },
  {
    question: "Can admins manage users and channels?",
    answer:
      "Yes. Admins can manage workspace members, roles, channels, and access permissions."
  },
  {
    question: "Is there a free plan?",
    answer:
      "Yes. The planned free tier is intended for small teams that want to try the core collaboration flow."
  }
];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 }
};

function SectionIntro({ eyebrow, title, text, inverse = false }) {
  return (
    <motion.div
      className="mx-auto mb-12 max-w-3xl text-center"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={fadeUp}
      transition={{ duration: 0.6 }}
    >
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
        {eyebrow}
      </p>
      <h2
        className={`text-3xl font-bold sm:text-4xl lg:text-5xl ${
          inverse ? "text-white" : "text-slate-950"
        }`}
      >
        {title}
      </h2>
      {text && (
        <p
          className={`mt-5 text-base leading-7 ${
            inverse ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {text}
        </p>
      )}
    </motion.div>
  );
}

function Button({ children, variant = "primary" }) {
  const styles =
    variant === "primary"
      ? "bg-slate-950 text-white shadow-xl shadow-blue-950/15 hover:bg-blue-700"
      : variant === "light"
        ? "bg-white text-slate-950 shadow-xl shadow-blue-950/20 hover:bg-blue-50"
      : "border border-slate-200 bg-white/80 text-slate-900 shadow-sm hover:border-blue-200 hover:bg-blue-50";

  return (
    <motion.button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition ${styles}`}
      type="button"
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
    >
      {children}
    </motion.button>
  );
}

function DashboardMockup({ compact = false }) {
  const messages = [
    {
      name: "Maya",
      color: "bg-blue-500",
      text: "The event plan is ready in #announcements."
    },
    {
      name: "Daniel",
      color: "bg-emerald-500",
      text: "Shared the onboarding file for the new cohort."
    },
    {
      name: "Aisha",
      color: "bg-violet-500",
      text: "Can we review the launch checklist today?"
    }
  ];

  return (
    <motion.div
      animate={{ y: [0, -10, 0] }}
      className={`relative mx-auto w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 shadow-2xl shadow-blue-950/15 backdrop-blur-xl ${
        compact ? "p-3" : "p-3 sm:p-4"
      }`}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="grid min-h-[440px] overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-950 text-white md:grid-cols-[230px_1fr_230px]">
        <aside className="hidden border-r border-white/10 bg-slate-900/90 p-4 md:block">
          <div className="mb-6 flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-500">
              <MessageSquare size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold">BuildLab</p>
              <p className="text-xs text-slate-400">32 members online</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            {["general", "announcements", "design", "support", "student-teams"].map(
              (channel, index) => (
                <div
                  className={`flex items-center justify-between rounded-xl px-3 py-2 ${
                    index === 0
                      ? "bg-white text-slate-950"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                  key={channel}
                >
                  <span># {channel}</span>
                  {index < 2 && (
                    <span className="rounded-full bg-blue-500 px-2 py-0.5 text-xs text-white">
                      {index + 2}
                    </span>
                  )}
                </div>
              )
            )}
          </div>
        </aside>

        <section className="flex min-w-0 flex-col bg-white text-slate-950">
          <header className="flex items-center justify-between border-b border-slate-200 px-4 py-4 sm:px-6">
            <div>
              <p className="font-semibold"># general</p>
              <p className="text-xs text-slate-500">
                Workspace updates and team discussion
              </p>
            </div>
            <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Live
            </div>
          </header>

          <div className="flex-1 space-y-4 p-4 sm:p-6">
            {messages.map((message, index) => (
              <motion.div
                className="flex gap-3"
                initial={{ opacity: 0, x: -20 }}
                key={message.name}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12 }}
              >
                <div
                  className={`h-10 w-10 shrink-0 rounded-2xl ${message.color}`}
                />
                <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-sm font-semibold">{message.name}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {message.text}
                  </p>
                </div>
              </motion.div>
            ))}

            <div className="rounded-2xl border border-dashed border-blue-200 bg-blue-50/70 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-700">
                <FileText size={16} />
                Q3_Project_Brief.pdf
              </div>
              <div className="h-2 w-full rounded-full bg-white">
                <div className="h-2 w-3/4 rounded-full bg-blue-500" />
              </div>
            </div>
          </div>

          <footer className="border-t border-slate-200 p-4">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-400 shadow-sm">
              <MessageCircle size={18} />
              Message #general
            </div>
          </footer>
        </section>

        <aside className="hidden border-l border-slate-200 bg-slate-50 p-4 text-slate-950 md:block">
          <p className="mb-4 text-sm font-semibold">Online now</p>
          <div className="space-y-3">
            {["Maya Chen", "Daniel Price", "Aisha Bello", "Leo Martins"].map(
              (name) => (
                <div className="flex items-center gap-3" key={name}>
                  <span className="relative h-9 w-9 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-400">
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                  </span>
                  <span className="text-sm font-medium">{name}</span>
                </div>
              )
            )}
          </div>
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-sm font-semibold">Unread summary</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">14</p>
            <p className="text-xs text-slate-500">across 4 active channels</p>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_left,#dbeafe_0,#ffffff_32rem)] text-slate-950">
      <header className="sticky top-0 z-50 border-b border-white/70 bg-white/75 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link className="flex items-center gap-3" to="/">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-blue-950/20">
              <MessageSquare size={20} />
            </span>
            <span className="text-lg font-bold">ConnectHub</span>
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <a
                className="text-sm font-medium text-slate-600 transition hover:text-slate-950"
                href={`#${link.toLowerCase()}`}
                key={link}
              >
                {link}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition hover:text-slate-950"
              to="/auth"
            >
              Sign in
            </Link>
            <Link
              className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-blue-700"
              to="/auth"
            >
              Get Started
            </Link>
          </div>

          <button
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white lg:hidden"
            onClick={() => setIsMenuOpen((value) => !value)}
            type="button"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              animate={{ opacity: 1, height: "auto" }}
              className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
              exit={{ opacity: 0, height: 0 }}
              initial={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="space-y-2 px-4 py-4">
                {navLinks.map((link) => (
                  <a
                    className="block rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    href={`#${link.toLowerCase()}`}
                    key={link}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link}
                  </a>
                ))}
                <Link
                  className="mt-3 flex min-h-11 items-center justify-center rounded-full bg-slate-950 px-5 text-sm font-semibold text-white"
                  to="/auth"
                >
                  Get Started
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        <section className="relative px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="absolute inset-x-0 top-0 -z-10 h-[620px] bg-[linear-gradient(135deg,rgba(37,99,235,0.14),rgba(16,185,129,0.08),rgba(124,58,237,0.10))]" />
          <div className="mx-auto max-w-7xl">
            <motion.div
              animate="visible"
              className="mx-auto max-w-4xl text-center"
              initial="hidden"
              variants={fadeUp}
              transition={{ duration: 0.7 }}
            >
              <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/70 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm backdrop-blur">
                <Sparkles size={16} />
                Real-time communication for focused teams
              </div>
              <h1 className="text-4xl font-black text-slate-950 sm:text-6xl lg:text-7xl">
                Team Communication, Built for Organized Work.
              </h1>
              <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
                ConnectHub helps schools, startups, and businesses move from
                scattered chats to structured workspaces, channels, and
                real-time collaboration.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link to="/auth">
                  <Button>
                    Start Free
                    <ArrowRight size={18} />
                  </Button>
                </Link>
                <a href="#product">
                  <Button variant="secondary">View Demo</Button>
                </a>
              </div>
            </motion.div>

            <motion.div
              className="mt-14"
              initial={{ opacity: 0, y: 32, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.15 }}
            >
              <DashboardMockup />
            </motion.div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <p className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 md:text-left">
              Trusted by growing teams
            </p>
            <div className="grid grid-cols-2 gap-3 text-center text-sm font-semibold text-slate-700 md:grid-cols-4 md:gap-8">
              {trustedNames.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionIntro
              eyebrow="The Problem"
              title="Work breaks down when every conversation lives in one noisy chat."
              text="Consumer messaging tools are great for quick updates, but teams need structure, ownership, and searchable context."
            />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {problems.map((problem, index) => (
                <motion.div
                  className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/10"
                  initial="hidden"
                  key={problem}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  variants={fadeUp}
                  viewport={{ once: true, amount: 0.3 }}
                  whileInView="visible"
                >
                  <div className="mb-5 grid h-11 w-11 place-items-center rounded-2xl bg-red-50 text-red-500">
                    <X size={20} />
                  </div>
                  <p className="text-base font-semibold leading-7 text-slate-800">
                    {problem}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section
          className="bg-slate-950 px-4 py-20 text-white sm:px-6 lg:px-8"
          id="features"
        >
          <div className="mx-auto max-w-7xl">
            <SectionIntro
              eyebrow="Features"
              title="Everything your team needs to stay aligned."
              text="ConnectHub brings the core communication system into one workspace: messages, channels, files, search, and control."
              inverse
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    className="group rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:border-blue-300/40 hover:bg-white/[0.1] hover:shadow-2xl hover:shadow-blue-500/10"
                    initial="hidden"
                    key={feature.title}
                    transition={{ duration: 0.5, delay: index * 0.04 }}
                    variants={fadeUp}
                    viewport={{ once: true, amount: 0.2 }}
                    whileInView="visible"
                  >
                    <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-white text-blue-600">
                      <Icon size={22} />
                    </div>
                    <h3 className="text-lg font-bold">{feature.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-300">
                      {feature.text}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8" id="product">
          <div className="mx-auto max-w-7xl">
            <SectionIntro
              eyebrow="Product Preview"
              title="A workspace command center for messages, members, and momentum."
              text="The interface is designed around the daily rhythm of teams: channels on the left, conversations in focus, and presence on the right."
            />
            <DashboardMockup compact />
          </div>
        </section>

        <section
          className="bg-gradient-to-b from-slate-50 to-white px-4 py-20 sm:px-6 lg:px-8"
          id="solutions"
        >
          <div className="mx-auto max-w-7xl">
            <SectionIntro
              eyebrow="Solutions"
              title="Built for teams that need clarity without enterprise complexity."
            />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {solutions.map((solution, index) => {
                const Icon = solution.icon;
                return (
                  <motion.div
                    className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/10"
                    initial="hidden"
                    key={solution.title}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                    variants={fadeUp}
                    viewport={{ once: true, amount: 0.3 }}
                    whileInView="visible"
                  >
                    <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
                      <Icon size={22} />
                    </div>
                    <h3 className="text-lg font-bold">{solution.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {solution.text}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionIntro
              eyebrow="How It Works"
              title="Go from scattered messages to organized teamwork in minutes."
            />
            <div className="grid gap-4 md:grid-cols-4">
              {steps.map((step, index) => (
                <motion.div
                  className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                  initial="hidden"
                  key={step}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  variants={fadeUp}
                  viewport={{ once: true, amount: 0.3 }}
                  whileInView="visible"
                >
                  <div className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-slate-950 text-white">
                    {index + 1}
                  </div>
                  <h3 className="text-lg font-bold">{step}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {[
                      "Set up a dedicated space for your organization or team.",
                      "Bring classmates, staff, volunteers, or coworkers together.",
                      "Separate announcements, projects, departments, and teams.",
                      "Send messages, share files, and keep decisions searchable."
                    ][index]}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section
          className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8"
          id="pricing"
        >
          <div className="mx-auto max-w-7xl">
            <SectionIntro
              eyebrow="Pricing"
              title="Simple plans for teams at every stage."
              text="Start small, then grow into stronger controls as your workspace becomes central to daily communication."
            />
            <div className="grid gap-5 lg:grid-cols-3">
              {pricing.map((plan, index) => (
                <motion.div
                  className={`rounded-[2rem] border p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-2xl ${
                    plan.highlighted
                      ? "border-blue-200 bg-slate-950 text-white shadow-blue-950/20"
                      : "border-slate-200 bg-white text-slate-950"
                  }`}
                  initial="hidden"
                  key={plan.name}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  variants={fadeUp}
                  viewport={{ once: true, amount: 0.3 }}
                  whileInView="visible"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="rounded-full bg-blue-500 px-3 py-1 text-xs font-bold">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-6 flex items-end gap-2">
                    <span className="text-5xl font-black">{plan.price}</span>
                    <span
                      className={`pb-2 text-sm ${
                        plan.highlighted ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      /mo
                    </span>
                  </div>
                  <p
                    className={`mt-4 text-sm leading-6 ${
                      plan.highlighted ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {plan.description}
                  </p>
                  <div className="mt-7 space-y-3">
                    {plan.features.map((item) => (
                      <div className="flex items-center gap-3" key={item}>
                        <span
                          className={`grid h-6 w-6 place-items-center rounded-full ${
                            plan.highlighted
                              ? "bg-emerald-400 text-slate-950"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          <Check size={15} />
                        </span>
                        <span className="text-sm font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                  <Link
                    className={`mt-8 flex min-h-11 items-center justify-center rounded-full text-sm font-bold transition hover:-translate-y-0.5 ${
                      plan.highlighted
                        ? "bg-white text-slate-950 hover:bg-blue-50"
                        : "bg-slate-950 text-white hover:bg-blue-700"
                    }`}
                    to="/auth"
                  >
                    Get Started
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8" id="faq">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
                FAQ
              </p>
              <h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">
                Questions before bringing your team together?
              </h2>
              <p className="mt-5 text-base leading-7 text-slate-600">
                These are the early product answers teams usually need before
                trying ConnectHub.
              </p>
            </div>
            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
                  key={faq.question}
                >
                  <button
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left font-semibold"
                    onClick={() =>
                      setOpenFaq((current) => (current === index ? -1 : index))
                    }
                    type="button"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`shrink-0 transition ${
                        openFaq === index ? "rotate-180" : ""
                      }`}
                      size={18}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {openFaq === index && (
                      <motion.div
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        initial={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <p className="px-5 pb-5 text-sm leading-6 text-slate-600">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-14 text-center text-white shadow-2xl shadow-blue-950/20 sm:px-10">
            <div className="mx-auto max-w-3xl">
              <h2 className="text-3xl font-black sm:text-5xl">
                Bring your team communication into one organized workspace.
              </h2>
              <p className="mt-5 text-base leading-7 text-slate-300">
                Replace scattered group chats with channels, real-time messages,
                search, files, and admin control.
              </p>
              <div className="mt-8 flex justify-center">
                <Link to="/auth">
                  <Button variant="light">
                    Start Free
                    <ArrowRight size={18} />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.2fr_2fr]">
          <div>
            <Link className="flex items-center gap-3" to="/">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-white">
                <MessageSquare size={20} />
              </span>
              <span className="text-lg font-bold">ConnectHub</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
              Real-time team communication built for organized workspaces,
              channels, direct messages, files, and admin control.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {[
              ["Product", "Features", "Pricing", "Demo"],
              ["Company", "About", "Careers", "Contact"],
              ["Legal", "Privacy", "Terms", "Security"],
              ["Social", "LinkedIn", "GitHub", "X"]
            ].map(([title, ...links]) => (
              <div key={title}>
                <p className="mb-4 text-sm font-bold">{title}</p>
                <div className="space-y-3">
                  {links.map((link) => (
                    <a
                      className="block text-sm text-slate-600 transition hover:text-slate-950"
                      href="#"
                      key={link}
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
