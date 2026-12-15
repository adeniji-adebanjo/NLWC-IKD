"use client";

import React, { useState, useRef, useEffect } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { Radio, Users, Share2, Info, Send, Mail, X } from "lucide-react";
import {
  isServiceLive,
  getLiveTitle,
  loadScheduleFromApi,
} from "@/lib/liveSchedule";
import {
  subscribeToChatMessages,
  sendChatMessage,
  type ChatMessage,
} from "@/lib/liveChatService";

const TELEGRAM_URL = "https://bit.ly/nlwcikorodu_audio";
const PAGE_URL = "https://ikorodu.nlwc.church/live";
const PAGE_TITLE = "NLWC Ikorodu — Live Video Broadcast";

// Fallback embed URL from env if API fails
const FALLBACK_EMBED_URL = process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_ID
  ? `https://www.youtube.com/embed/live_stream?channel=${process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_ID}`
  : "";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function XTwitterIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function LivePlayer() {
  const [showShareMenu, setShowShareMenu] = useState(false);
  // Empty until /api/video-stream answers. Rendering the fallback first and
  // swapping to the sheet URL made the YouTube player (≈1 MB) load twice.
  const [streamEmbedUrl, setStreamEmbedUrl] = useState("");
  const [isLive, setIsLive] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState("Worship Experience");
  const shareRef = useRef<HTMLDivElement>(null);

  // Load dynamic schedule then check live status every 30 seconds
  useEffect(() => {
    const check = () => {
      setIsLive(isServiceLive());
      setMeetingTitle(getLiveTitle());
    };
    loadScheduleFromApi().then(check);
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Fetch the live stream URL from Google Sheets
  useEffect(() => {
    async function fetchStreamUrl() {
      let embedUrl = "";
      try {
        const res = await fetch("/api/video-stream");
        if (res.ok) {
          const data = await res.json();
          if (data.embedUrl) embedUrl = data.embedUrl;
        }
      } catch {
        // Fall back to the env-configured channel below
      }
      setStreamEmbedUrl(embedUrl || FALLBACK_EMBED_URL);
    }
    fetchStreamUrl();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShowShareMenu(false);
      }
    }
    if (showShareMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showShareMenu]);

  const shareOptions = [
    {
      label: "WhatsApp",
      icon: <WhatsAppIcon className="w-4 h-4" />,
      color: "text-ink/80 hover:bg-paper hover:text-primary",
      href: `https://wa.me/?text=${encodeURIComponent(`${PAGE_TITLE}\n${PAGE_URL}`)}`,
    },
    {
      label: "X (Twitter)",
      icon: <XTwitterIcon className="w-4 h-4" />,
      color: "text-ink/80 hover:bg-paper hover:text-primary",
      href: `https://x.com/intent/tweet?text=${encodeURIComponent(PAGE_TITLE)}&url=${encodeURIComponent(PAGE_URL)}`,
    },
    {
      label: "Facebook",
      icon: <FacebookIcon className="w-4 h-4" />,
      color: "text-ink/80 hover:bg-paper hover:text-primary",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(PAGE_URL)}`,
    },
    {
      label: "Email",
      icon: <Mail className="w-4 h-4" />,
      color: "text-ink/80 hover:bg-paper hover:text-primary",
      href: `mailto:?subject=${encodeURIComponent(PAGE_TITLE)}&body=${encodeURIComponent(`Watch the NLWC Ikorodu live service here:\n${PAGE_URL}`)}`,
    },
  ];

  return (
    <div className="grid lg:grid-cols-3 gap-8 lg:items-start">
      {/* Video Container */}
      <div className="lg:col-span-2 space-y-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative aspect-video rounded-sm overflow-hidden bg-ink ring-1 ring-ink/10 shadow-2xl shadow-ink/20"
        >
          {/* Pulsing Live indicator — only visible during service */}
          {isLive && (
            <div className="absolute top-5 left-5 z-10 flex items-center gap-2.5 px-3.5 py-1.5 bg-ink/85 rounded-sm text-white text-[11px] font-semibold uppercase tracking-[0.25em]">
              <span
                aria-hidden
                className="w-2 h-2 rounded-full bg-red-500 animate-pulse"
              />
              <Radio className="w-3.5 h-3.5 text-primary" strokeWidth={1.75} />
              Live Now
            </div>
          )}

          {/* YouTube Embed — only render if we have a valid URL */}
          {streamEmbedUrl ? (
            <iframe
              width="100%"
              height="100%"
              src={streamEmbedUrl}
              title="NLWC Ikorodu Live Stream"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full"
            ></iframe>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-ink text-white">
              <div className="text-center">
                <Radio
                  className="w-12 h-12 animate-pulse text-primary/70 mx-auto mb-4"
                  strokeWidth={1.25}
                />
                <p className="font-display italic text-lg text-white/60">
                  Loading stream...
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Title and buttons share the row when there's room. The title keeps
            at least ~18rem and wraps onto more lines; when the row is too
            narrow, the button group moves below it as a whole. So a long
            meeting name never squeezes the buttons, and their labels never
            break onto two lines, at any screen width. */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-2 pb-1 border-b border-ink/10">
          <div className="min-w-0 flex-[1_1_18rem]">
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/50 mb-2">
              <span aria-hidden className="h-px w-8 bg-primary" />
              Watching
            </p>
            <h2 className="font-display font-medium text-3xl sm:text-4xl leading-[1.08] tracking-[-0.01em] text-ink mb-4 break-words">
              {meetingTitle}
            </h2>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {/* Join Community → Telegram */}
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 sm:h-12 px-4 sm:px-6 rounded-full border border-ink/15 text-ink font-semibold uppercase tracking-[0.12em] flex items-center gap-2 hover:border-ink transition-colors text-[11px] sm:text-xs shrink-0 whitespace-nowrap"
            >
              <Users className="w-4 h-4 text-primary" strokeWidth={1.75} />
              Join Community
            </a>

            {/* Share Dropdown */}
            <div className="relative" ref={shareRef}>
              <button
                onClick={() => setShowShareMenu(!showShareMenu)}
                className="h-11 sm:h-12 px-4 sm:px-6 rounded-full bg-primary text-white font-semibold uppercase tracking-[0.12em] flex items-center gap-2 hover:bg-ink transition-colors text-[11px] sm:text-xs shrink-0 whitespace-nowrap"
              >
                {showShareMenu ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                Share
              </button>

              <AnimatePresence>
                {showShareMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-56 bg-white rounded-sm shadow-xl shadow-ink/10 border border-ink/10 overflow-hidden z-50"
                  >
                    <div className="py-1 divide-y divide-ink/5">
                      {shareOptions.map((option) => (
                        <a
                          key={option.label}
                          href={option.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShowShareMenu(false)}
                          className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${option.color}`}
                        >
                          {option.icon}
                          {option.label}
                        </a>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Chat / Sidebar — wrapped in a relative container so the chat
         can be absolutely positioned and never push the grid row taller */}
      <div className="relative h-[600px] lg:h-auto lg:self-stretch">
        <div className="h-full lg:absolute lg:inset-0">
          <LiveChat />
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// LIVE CHAT COMPONENT
// =============================================================================

function formatChatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function LiveChat() {
  const [userName, setUserName] = useState("");
  const [hasSetName, setHasSetName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const [isServiceHours, setIsServiceHours] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Load saved name from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("nlwc-chat-name");
    if (saved) {
      setUserName(saved);
      setHasSetName(true);
    }
  }, []);

  // Check if we're in service hours and update every minute
  useEffect(() => {
    const checkServiceHours = () => {
      setIsServiceHours(isServiceLive());
    };

    // Check as soon as the admin schedule has loaded
    loadScheduleFromApi().then(checkServiceHours);

    // Check every minute (60000ms)
    const interval = setInterval(checkServiceHours, 60_000);
    return () => clearInterval(interval);
  }, []);

  // Subscribe to real-time Firestore messages. The service window is fixed
  // when subscribing, so re-subscribe whenever a service starts or ends —
  // otherwise a page opened before the service never shows its messages.
  useEffect(() => {
    const unsubscribe = subscribeToChatMessages((messages) => {
      setChatMessages(messages);
    });

    return () => unsubscribe();
  }, [isServiceHours]);

  // Auto-scroll to bottom when new messages arrive. Scroll the container
  // itself rather than using scrollIntoView, which also scrolls the window
  // and yanks the whole page down for viewers.
  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;
    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      120;
    if (isNearBottom) {
      container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    }
  }, [chatMessages]);

  const handleSetName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setUserName(trimmed);
    setHasSetName(true);
    localStorage.setItem("nlwc-chat-name", trimmed);
  };

  const handleSend = async () => {
    if (!messageInput.trim() || isSending) return;

    setIsSending(true);
    setSendError("");
    try {
      const result = await sendChatMessage(userName, messageInput.trim());
      if (result.ok) {
        setMessageInput("");
      } else if (result.reason === "too-fast") {
        // Keep the text so they can send it in a moment.
        setSendError("Please wait a few seconds between messages.");
      } else if (result.reason === "unavailable") {
        setSendError("Chat is unavailable right now. Please try again later.");
      } else if (result.reason === "failed") {
        setSendError("Couldn't send. Check your connection and try again.");
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!hasSetName) {
        handleSetName();
      } else {
        handleSend();
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-sm border border-ink/10 overflow-hidden">
      {/* Header */}
      <div className="relative px-5 py-4 border-b border-ink/10 bg-ink text-white flex items-center justify-between">
        <span
          aria-hidden
          className="absolute bottom-0 left-0 h-0.5 w-16 bg-primary"
        />
        <div className="flex items-center gap-3">
          <h3 className="font-display text-xl">
            Live Community <em className="italic text-primary">Chat</em>
          </h3>
          <span className="text-[10px] font-semibold tabular-nums text-white/70 border border-white/15 px-2 py-0.5 rounded-full">
            {chatMessages.length}
          </span>
        </div>
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="text-white/60 hover:text-primary transition-colors"
        >
          <Info className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Info banner */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 py-3 bg-paper border-b border-ink/10 text-xs text-ink/60 leading-relaxed space-y-2">
              <p>
                💬 Messages are visible to all visitors during the current
                service. Chat history resets at the start of each meeting.
              </p>
              {!isServiceHours && (
                <p className="text-primary font-medium">
                  ⏰ Chat is active during service times: Sundays 8 AM,
                  Wednesdays 6 PM, and Fridays 6 PM (WAT)
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages Area */}
      <div
        ref={chatContainerRef}
        className="flex-1 min-h-0 px-5 py-2 overflow-y-auto overscroll-contain divide-y divide-ink/5 bg-paper/50"
      >
        {chatMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-14 h-14 rounded-full border border-ink/10 flex items-center justify-center mb-4">
              <Send className="w-6 h-6 text-primary/70" strokeWidth={1.5} />
            </div>
            <p className="font-display text-xl text-ink/70">No messages yet</p>
            <p className="text-xs text-ink/50 mt-1">
              Be the first to say something during the service!
            </p>
          </div>
        ) : (
          chatMessages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex gap-3 py-3"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                style={{ backgroundColor: msg.color }}
              >
                {msg.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-sm flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.12em] truncate"
                    style={{ color: msg.color }}
                  >
                    {msg.name}
                  </p>
                  <span className="text-[10px] text-ink/40 tabular-nums shrink-0">
                    {formatChatTime(msg.timestamp)}
                  </span>
                </div>
                <p className="text-ink/80 leading-relaxed wrap-break-word">
                  {msg.message}
                </p>
              </div>
            </motion.div>
          ))
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <div
        className={`p-4 bg-white border-t border-ink/10 transition-opacity ${!isServiceHours ? "opacity-60" : ""}`}
      >
        {!isServiceHours ? (
          /* Chat Disabled Outside Service Hours */
          <div className="space-y-3">
            <div className="px-4 py-3 border border-dashed border-ink/15 rounded-sm text-center">
              <p className="text-xs font-semibold text-ink/70 mb-1">
                💬 Chat is only active during service hours
              </p>
              <p className="text-[10px] text-ink/50">
                Join us on Sundays at 8 AM, Wednesdays at 6 PM, or Fridays at
                6PM (WAT)
              </p>
            </div>
            <div className="relative pointer-events-none">
              <input
                type="text"
                aria-label="Chat message"
                placeholder="Chat is inactive outside service hours..."
                value=""
                onChange={() => {}}
                disabled
                className="w-full h-11 pl-1 pr-12 border-0 border-b-2 border-ink/10 bg-transparent text-ink/40 text-sm disabled:cursor-not-allowed"
              />
              <button
                aria-label="Send message"
                disabled
                className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-ink/20 text-white flex items-center justify-center disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : !hasSetName ? (
          /* Name Entry */
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/50">
              Enter your name to join the chat
            </p>
            <div className="relative">
              <input
                type="text"
                aria-label="Your name for the chat"
                placeholder="Your name (e.g. Bro. John)"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={30}
                disabled={!isServiceHours}
                className="w-full h-11 pl-1 pr-28 border-0 border-b-2 border-ink/15 bg-transparent focus:border-primary outline-none text-sm text-ink placeholder:text-ink/40 disabled:text-ink/40 disabled:cursor-not-allowed"
              />
              <button
                onClick={handleSetName}
                disabled={!nameInput.trim() || !isServiceHours}
                className="absolute right-0 top-1/2 -translate-y-1/2 h-8 px-4 rounded-full bg-primary text-white text-[11px] font-semibold uppercase tracking-[0.12em] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-ink transition-colors"
              >
                Join Chat
              </button>
            </div>
          </div>
        ) : (
          /* Message Input */
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <p className="text-[10px] uppercase tracking-[0.15em] text-ink/45">
                Chatting as{" "}
                <span className="font-semibold text-ink">{userName}</span>
              </p>
              <button
                onClick={() => {
                  setHasSetName(false);
                  setNameInput(userName);
                  localStorage.removeItem("nlwc-chat-name");
                }}
                className="text-[10px] uppercase tracking-[0.15em] text-primary hover:text-ink font-semibold transition-colors"
              >
                Change name
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                aria-label="Chat message"
                placeholder="Say something..."
                value={messageInput}
                onChange={(e) => {
                  setMessageInput(e.target.value);
                  if (sendError) setSendError("");
                }}
                onKeyDown={handleKeyDown}
                maxLength={500}
                disabled={!isServiceHours}
                className="w-full h-11 pl-1 pr-12 border-0 border-b-2 border-ink/15 bg-transparent focus:border-primary outline-none text-sm text-ink placeholder:text-ink/40 disabled:text-ink/40 disabled:cursor-not-allowed"
              />
              <button
                aria-label="Send message"
                onClick={handleSend}
                disabled={!messageInput.trim() || isSending || !isServiceHours}
                className="absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-ink transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            {sendError && (
              <p role="status" className="mt-1.5 text-[11px] text-primary">
                {sendError}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
