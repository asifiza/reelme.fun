import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Copy,
  ExternalLink,
  Lock,
  LogOut,
  Send,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { supabase } from "./lib/supabase";

const LOGO_PATH = "/reelme-logo.png";

function LogoImage({ className = "" }) {
  return (
    <img
      src={LOGO_PATH}
      alt="ReelMe Logo"
      className={`object-cover shadow-lg shadow-pink-500/25 ${className}`}
    />
  );
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/^@/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 32);
}

function randomId(length = 7) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function getRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const [page = "home", slug = ""] = hash.split("/");
  return { page, slug };
}

function baseUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

function roomUrl(slug) {
  return `${baseUrl()}#/r/${slug}`;
}

function formatDate(dateString) {
  if (!dateString) return "";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

function parseInstagramUrl(value) {
  try {
    const parsed = new URL(value.trim());
    const host = parsed.hostname.replace("www.", "");

    if (!host.includes("instagram.com")) return null;

    const parts = parsed.pathname.split("/").filter(Boolean);
    const type = parts[0];
    const code = parts[1];

    if (!["reel", "p", "tv"].includes(type) || !code) return null;

    return {
      type,
      code,
      cleanUrl: `https://www.instagram.com/${type}/${code}/`,
      embedUrl: `https://www.instagram.com/${type}/${code}/embed`,
    };
  } catch {
    return null;
  }
}

function copyText(text, setNotice) {
  navigator.clipboard
    ?.writeText(text)
    .then(() => setNotice("Copied"))
    .catch(() => setNotice("Copy failed"));
}

function Toast({ notice, setNotice }) {
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2200);
    return () => clearTimeout(timer);
  }, [notice, setNotice]);

  if (!notice) return null;

  return (
    <div className="fixed left-1/2 top-5 z-50 max-w-[90vw] -translate-x-1/2 rounded-full bg-white px-5 py-3 text-center text-sm font-bold text-[#18001f] shadow-2xl">
      {notice}
    </div>
  );
}

function NavButton({ children, href, active, primary = false }) {
  return (
    <button
      onClick={() => (window.location.hash = href)}
      className={
        primary
          ? "rounded-full bg-white px-4 py-2 text-sm font-black text-[#16001f] shadow-lg shadow-pink-500/20 transition hover:scale-[1.03]"
          : `rounded-full px-4 py-2 text-sm font-bold transition ${
              active ? "bg-white/15 text-white" : "text-white/65 hover:bg-white/10 hover:text-white"
            }`
      }
    >
      {children}
    </button>
  );
}

function Layout({ children, notice, setNotice, session }) {
  const route = getRoute();

  async function logout() {
    await supabase.auth.signOut();
    window.location.hash = "#/home";
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#0b0013] text-white">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-32 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="absolute top-24 -left-32 h-[360px] w-[360px] rounded-full bg-violet-600/25 blur-3xl" />
        <div className="absolute bottom-[-120px] right-[-80px] h-[420px] w-[420px] rounded-full bg-pink-500/20 blur-3xl" />
      </div>

      <Toast notice={notice} setNotice={setNotice} />

      <header className="relative z-10 border-b border-white/10 bg-white/[0.03] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <button onClick={() => (window.location.hash = "#/home")} className="flex items-center gap-3">
            <LogoImage className="h-11 w-11 rounded-2xl" />
            <div className="text-left">
              <div className="font-black tracking-tight">ReelMe</div>
              <div className="text-xs text-white/45">Anonymous reels inbox</div>
            </div>
          </button>

          <nav className="hidden items-center gap-2 sm:flex">
            <NavButton href="#/home" active={route.page === "home"}>
              Home
            </NavButton>

            {session ? (
              <button
                onClick={logout}
                className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-white/65 transition hover:bg-white/10 hover:text-white"
              >
                Logout <LogOut className="h-4 w-4" />
              </button>
            ) : (
              <NavButton href="#/login" active={route.page === "login"}>
                Login
              </NavButton>
            )}

            <NavButton href="#/create" active={route.page === "create"} primary>
              Create room
            </NavButton>
          </nav>

          <div className="flex items-center gap-2 sm:hidden">
            {session ? (
              <button onClick={logout} className="rounded-full px-4 py-2 text-sm font-bold text-white/70">
                Logout
              </button>
            ) : (
              <NavButton href="#/login" active={route.page === "login"}>
                Login
              </NavButton>
            )}
            <NavButton href="#/create" active={route.page === "create"} primary>
              Create
            </NavButton>
          </div>
        </div>
      </header>

      <div className="relative z-10">{children}</div>
    </div>
  );
}

function Home() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-82px)] max-w-6xl items-center px-5 py-12">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mx-auto max-w-4xl text-center"
      >
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-bold text-white/75 backdrop-blur-xl">
          <Sparkles className="h-4 w-4 text-pink-200" />
          Instagram reels only. No messages. No sender login.
        </div>

        <div className="mx-auto mb-7 flex justify-center">
          <LogoImage className="h-24 w-24 rounded-[2rem] sm:h-28 sm:w-28" />
        </div>

        <h1 className="text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
          Your anonymous reels inbox.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/62 sm:text-xl">
          Create a room, share your link on Instagram, and let people anonymously paste reels for you.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={() => (window.location.hash = "#/create")}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 font-black text-[#16001f] shadow-2xl shadow-pink-500/20 transition hover:scale-[1.02]"
          >
            Create a room
            <ArrowRight className="h-5 w-5" />
          </button>
          <button
            onClick={() => (window.location.hash = "#/login")}
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/8 px-7 py-4 font-black text-white transition hover:bg-white/12"
          >
            Login to dashboard
            <Lock className="h-5 w-5" />
          </button>
        </div>
      </motion.section>
    </main>
  );
}

function CreateRoom({ setNotice, session }) {
  const [email, setEmail] = useState(session?.user?.email || "");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const slug = useMemo(() => slugify(username), [username]);

  async function createRoom(e) {
    e.preventDefault();
    setLoading(true);

    try {
      if (!slug) throw new Error("Enter a username");
      if (!email.includes("@")) throw new Error("Enter a valid email");
      if (!session && password.length < 6) throw new Error("Password must be at least 6 characters");

      let currentUser = session?.user || null;

      if (!currentUser) {
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) throw signUpError;

        currentUser = signUpData.user;

        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (!signInError) currentUser = signInData.user;

        if (!currentUser) {
          throw new Error("Account created. Please confirm your email, then login and create your room.");
        }
      }

      const { data: existingRoom } = await supabase
        .from("rooms")
        .select("id, slug")
        .eq("slug", slug)
        .maybeSingle();

      if (existingRoom) throw new Error("This username is already taken");

      const { data: myExistingRoom } = await supabase
        .from("rooms")
        .select("slug")
        .eq("owner_id", currentUser.id)
        .maybeSingle();

      if (myExistingRoom) {
        window.location.hash = `#/d/${myExistingRoom.slug}`;
        return;
      }

      const { error: roomError } = await supabase.from("rooms").insert({
        owner_id: currentUser.id,
        username: username.replace(/^@/, "").trim(),
        slug,
      });

      if (roomError) throw roomError;

      setNotice("Room created");
      window.location.hash = `#/d/${slug}`;
    } catch (error) {
      setNotice(error.message || "Could not create room");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-82px)] max-w-5xl items-center px-5 py-12">
      <div className="grid w-full gap-8 lg:grid-cols-[1fr_430px] lg:items-center">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="mb-5 inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-bold text-white/65 backdrop-blur-xl">
            Create your room link in seconds
          </div>
          <h1 className="max-w-2xl text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl">
            Setup your anonymous room.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-white/60">
            Create your account and choose a username. Followers can send reels without login.
          </p>
        </motion.div>

        <motion.form
          onSubmit={createRoom}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-2xl shadow-pink-500/10 backdrop-blur-xl sm:p-7"
        >
          <div className="mb-5 flex items-center gap-3">
            <LogoImage className="h-14 w-14 rounded-3xl" />
            <div>
              <h2 className="text-2xl font-black">Create a room</h2>
              <p className="text-sm text-white/45">Use email/password for your dashboard.</p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-bold text-white/70">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="you@email.com"
            disabled={Boolean(session)}
            className="mb-4 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-white outline-none placeholder:text-white/25 focus:border-pink-300/60 disabled:opacity-60"
          />

          {!session ? (
            <>
              <label className="mb-2 block text-sm font-bold text-white/70">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="Create password"
                className="mb-4 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-white outline-none placeholder:text-white/25 focus:border-pink-300/60"
              />
            </>
          ) : null}

          <label className="mb-2 block text-sm font-bold text-white/70">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="@yourname"
            className="mb-4 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-white outline-none placeholder:text-white/25 focus:border-pink-300/60"
          />

          <div className="mb-5 rounded-2xl border border-white/10 bg-black/25 p-4">
            <div className="mb-1 text-xs font-bold text-white/40">Your room link</div>
            <div className="break-all text-sm font-bold text-white/75">{roomUrl(slug || "yourname")}</div>
          </div>

          <button
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 font-black text-[#16001f] shadow-lg shadow-pink-500/20 transition hover:scale-[1.01] disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create room"}
            <ArrowRight className="h-5 w-5" />
          </button>
        </motion.form>
      </div>
    </main>
  );
}

function LoginPage({ setNotice }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;

      const { data: room, error: roomError } = await supabase
        .from("rooms")
        .select("slug")
        .eq("owner_id", userData.user.id)
        .maybeSingle();

      if (roomError) throw roomError;

      setNotice("Logged in");
      window.location.hash = room ? `#/d/${room.slug}` : "#/create";
    } catch (error) {
      setNotice(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-82px)] max-w-md items-center px-5 py-10">
      <motion.form
        onSubmit={login}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 shadow-2xl shadow-pink-500/10 backdrop-blur-xl"
      >
        <LogoImage className="mb-5 h-16 w-16 rounded-3xl" />
        <h1 className="text-3xl font-black">Login</h1>
        <p className="mt-2 text-sm text-white/45">Access your creator dashboard.</p>

        <label className="mb-2 mt-6 block text-sm font-bold text-white/70">Email</label>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="you@email.com"
          className="w-full rounded-2xl border border-white/10 bg-black/35 px-4 py-4 text-white outline-none placeholder:text-white/25 focus:border-pink-300/60"
        />

        <label className="mb-2 mt-4 block text-sm font-bold text-white/70">Password</label>
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          placeholder="Password"
          className="w-full rounded-2xl border border-white/10 bg-black/35 px-4 py-4 text-white outline-none placeholder:text-white/25 focus:border-pink-300/60"
        />

        <button
          disabled={loading}
          className="mt-5 w-full rounded-2xl bg-white px-5 py-4 font-black text-[#16001f] shadow-lg shadow-pink-500/20 disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Open dashboard"}
        </button>

        <button
          type="button"
          onClick={() => (window.location.hash = "#/create")}
          className="mt-3 w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 font-bold text-white/75 transition hover:bg-white/10"
        >
          Create a new room
        </button>
      </motion.form>
    </main>
  );
}

function SenderPage({ setNotice }) {
  const { slug } = getRoute();
  const [room, setRoom] = useState(null);
  const [url, setUrl] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchRoom() {
      setLoading(true);
      const { data, error } = await supabase
        .from("rooms")
        .select("id, username, slug")
        .eq("slug", slug)
        .maybeSingle();

      if (error) setNotice(error.message);
      setRoom(data || null);
      setLoading(false);
    }

    fetchRoom();
  }, [slug, setNotice]);

  async function submitReel(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const parsed = parseInstagramUrl(url);
      if (!parsed) throw new Error("Paste a valid Instagram reel link");
      if (!room) throw new Error("Room not found");

      const { error } = await supabase.from("reels").insert({
        room_id: room.id,
        reel_url: parsed.cleanUrl,
        embed_url: parsed.embedUrl,
        anonymous_code: randomId(4),
      });

      if (error) throw error;

      setUrl("");
      setSent(true);
      setNotice("Reel sent anonymously");
    } catch (error) {
      setNotice(error.message || "Could not send reel");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingScreen text="Opening room..." />;
  if (!room) return <NotFound title="Room not found" text="This anonymous reels room does not exist." />;

  return (
    <main className="mx-auto flex min-h-[calc(100vh-82px)] max-w-xl items-center px-5 py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 text-center shadow-2xl shadow-pink-500/10 backdrop-blur-xl sm:p-7"
      >
        <LogoImage className="mx-auto mb-5 h-16 w-16 rounded-3xl" />

        {sent ? (
          <>
            <h1 className="text-3xl font-black">Reel sent</h1>
            <p className="mt-3 text-white/55">Your identity was not shown.</p>
            <button
              onClick={() => setSent(false)}
              className="mt-6 w-full rounded-2xl bg-white px-5 py-4 font-black text-[#16001f]"
            >
              Send another reel
            </button>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-black">Send a reel to @{room.username}</h1>
            <p className="mt-3 text-white/55">Paste the Instagram reel link below. No login needed.</p>

            <form onSubmit={submitReel} className="mt-7 space-y-4 text-left">
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste Instagram reel link here"
                className="w-full rounded-2xl border border-white/10 bg-black/35 px-4 py-4 text-white outline-none placeholder:text-white/25 focus:border-pink-300/60"
              />
              <button
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 font-black text-[#16001f] transition hover:scale-[1.01] disabled:opacity-60"
              >
                {submitting ? "Sending..." : "Send anonymously"}
                <Send className="h-5 w-5" />
              </button>
            </form>
          </>
        )}

        <div className="mt-6 border-t border-white/10 pt-5">
          <button
            onClick={() => (window.location.hash = "#/create")}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 font-bold text-white/75 transition hover:bg-white/10"
          >
            Make your own anonymous reels room
          </button>
        </div>
      </motion.div>
    </main>
  );
}

function Dashboard({ setNotice, session }) {
  const { slug } = getRoute();
  const [room, setRoom] = useState(null);
  const [reels, setReels] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      if (!session) {
        window.location.hash = "#/login";
        return;
      }

      setLoading(true);

      try {
        const { data: roomData, error: roomError } = await supabase
          .from("rooms")
          .select("id, owner_id, username, slug, created_at")
          .eq("slug", slug)
          .maybeSingle();

        if (roomError) throw roomError;
        if (!roomData) throw new Error("Dashboard not found");
        if (roomData.owner_id !== session.user.id) throw new Error("You do not own this room");

        const { data: reelData, error: reelError } = await supabase
          .from("reels")
          .select("id, reel_url, embed_url, anonymous_code, reviewed, dismissed, shared_at, created_at")
          .eq("room_id", roomData.id)
          .eq("dismissed", false)
          .order("created_at", { ascending: false });

        if (reelError) throw reelError;

        setRoom(roomData);
        setReels(reelData || []);
      } catch (error) {
        setNotice(error.message || "Could not load dashboard");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [slug, session, setNotice]);

  async function refreshReels() {
    if (!room) return;

    const { data, error } = await supabase
      .from("reels")
      .select("id, reel_url, embed_url, anonymous_code, reviewed, dismissed, shared_at, created_at")
      .eq("room_id", room.id)
      .eq("dismissed", false)
      .order("created_at", { ascending: false });

    if (error) {
      setNotice(error.message);
      return;
    }

    setReels(data || []);
  }

  async function dismissSubmission(id) {
    const { error } = await supabase
      .from("reels")
      .update({ dismissed: true, reviewed: true })
      .eq("id", id);

    if (error) {
      setNotice(error.message);
      return;
    }

    setSelected(null);
    setNotice("Dismissed");
    refreshReels();
  }

  async function markShared(id) {
    const { error } = await supabase
      .from("reels")
      .update({ reviewed: true, shared_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      setNotice(error.message);
      return false;
    }

    await refreshReels();
    return true;
  }

  async function openInInstagram(submission) {
    const marked = await markShared(submission.id);
    if (!marked) return;

    window.open(submission.reel_url, "_blank", "noopener,noreferrer");
    setNotice("Opening Instagram reel");
  }

  if (loading) return <LoadingScreen text="Loading dashboard..." />;
  if (!room) return <NotFound title="Dashboard not found" text="This dashboard does not exist or you do not have access." />;

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <section className="mb-6 rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-2xl shadow-pink-500/10 backdrop-blur-xl sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <LogoImage className="h-16 w-16 rounded-3xl" />
            <div>
              <h1 className="text-3xl font-black">@{room.username}</h1>
              <p className="mt-1 text-white/45">{reels.length} reels received</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => copyText(roomUrl(room.slug), setNotice)}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 font-black text-[#16001f]"
            >
              <Copy className="h-4 w-4" />
              Copy room link
            </button>
            <button
              onClick={() => copyText(`Send me anonymous reels 👀\n${roomUrl(room.slug)}`, setNotice)}
              className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-bold text-white/75"
            >
              <Share2 className="h-4 w-4" />
              Copy story text
            </button>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-white/10 bg-black/25 p-4">
          <div className="mb-1 text-xs font-bold text-white/35">Share this link on Instagram</div>
          <div className="break-all text-sm font-bold text-white/75">{roomUrl(room.slug)}</div>
        </div>
      </section>

      {selected ? (
        <section className="mb-6 rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-2xl shadow-pink-500/10 backdrop-blur-xl sm:p-7">
          <div className="mb-4">
            <h2 className="text-2xl font-black">Review reel</h2>
            <p className="text-sm text-white/45">
              Anonymous #{selected.anonymous_code} • {formatDate(selected.created_at)}
            </p>
          </div>

          <ReelEmbed embedUrl={selected.embed_url} />

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => dismissSubmission(selected.id)}
              className="flex items-center justify-center gap-2 rounded-2xl border border-red-300/20 bg-red-400/10 px-5 py-4 font-black text-red-100"
            >
              <Trash2 className="h-5 w-5" />
              Dismiss
            </button>
            <button
              onClick={() => openInInstagram(selected)}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 font-black text-[#16001f]"
            >
              <ExternalLink className="h-5 w-5" />
              Open in Instagram to share on story
            </button>
          </div>
        </section>
      ) : null}

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-2xl shadow-pink-500/10 backdrop-blur-xl sm:p-7">
        <h2 className="mb-5 text-2xl font-black">Reels received</h2>

        {reels.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-black/25 p-8 text-center">
            <LogoImage className="mx-auto mb-4 h-14 w-14 rounded-2xl opacity-70" />
            <h3 className="text-xl font-black">No reels yet</h3>
            <p className="mt-2 text-white/45">Share your link on Instagram Story to start receiving reels.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reels.map((item, index) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/25 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="font-black">Reel #{reels.length - index}</div>
                  <div className="text-sm text-white/45">
                    Anonymous #{item.anonymous_code} • {formatDate(item.created_at)}{" "}
                    {item.shared_at ? "• Shared" : item.reviewed ? "• Reviewed" : ""}
                  </div>
                </div>
                <button
                  onClick={() => setSelected(item)}
                  className="rounded-2xl bg-white px-5 py-3 font-black text-[#16001f]"
                >
                  Review
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function ReelEmbed({ embedUrl }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
      <iframe
        title={embedUrl}
        src={embedUrl}
        className="h-[520px] w-full bg-white"
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        loading="lazy"
      />
      <div className="border-t border-white/10 bg-black px-4 py-3 text-xs text-white/35">
        If the preview does not load here, open the reel directly in Instagram.
      </div>
    </div>
  );
}

function LoadingScreen({ text }) {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-82px)] max-w-md items-center px-5 py-10 text-center">
      <div className="w-full rounded-[2rem] border border-white/10 bg-white/[0.08] p-7 shadow-2xl shadow-pink-500/10 backdrop-blur-xl">
        <LogoImage className="mx-auto mb-5 h-16 w-16 animate-pulse rounded-3xl" />
        <p className="font-bold text-white/70">{text}</p>
      </div>
    </main>
  );
}

function NotFound({ title, text }) {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-82px)] max-w-md items-center px-5 py-10 text-center">
      <div className="w-full rounded-[2rem] border border-white/10 bg-white/[0.08] p-7 shadow-2xl shadow-pink-500/10 backdrop-blur-xl">
        <LogoImage className="mx-auto mb-5 h-16 w-16 rounded-3xl" />
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="mt-3 text-white/45">{text}</p>
        <button
          onClick={() => (window.location.hash = "#/create")}
          className="mt-6 w-full rounded-2xl bg-white px-5 py-4 font-black text-[#16001f]"
        >
          Create your own room
        </button>
      </div>
    </main>
  );
}

export default function ReelMeApp() {
  const [route, setRoute] = useState(getRoute());
  const [notice, setNotice] = useState("");
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const onHashChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", onHashChange);
    if (!window.location.hash) window.location.hash = "#/home";
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session || null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession || null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  let page;

  if (authLoading) {
    page = <LoadingScreen text="Starting app..." />;
  } else if (route.page === "r") {
    page = <SenderPage setNotice={setNotice} />;
  } else if (route.page === "d") {
    page = <Dashboard setNotice={setNotice} session={session} />;
  } else if (route.page === "create") {
    page = <CreateRoom setNotice={setNotice} session={session} />;
  } else if (route.page === "login") {
    page = <LoginPage setNotice={setNotice} />;
  } else {
    page = <Home />;
  }

  return (
    <Layout notice={notice} setNotice={setNotice} session={session}>
      {page}
    </Layout>
  );
}
