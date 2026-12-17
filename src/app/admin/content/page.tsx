"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { m as motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { scheduledPublishDateTime } from "@/utils/publishSchedule";
import { authFetch, getAuthorizationHeader } from "@/lib/authClient";
import {
  TABS,
  TRANSCRIPT_TYPE_TO_CATEGORY,
  type ContentItem,
  type ContentType,
  type SermonFormData,
  type TextFormData,
  type TranscriptType,
  type ViewMode,
} from "@/components/admin/content/types";

import {
  todayInputValue,
  toDateInputValue,
  withSpeakerLine,
  stripLeadingSpeakerLine,
} from "@/components/admin/content/contentHelpers";
import { useSermonTaxonomy } from "@/components/admin/content/useSermonTaxonomy";
import { useTranscriptCategories } from "@/components/admin/content/useTranscriptCategories";
import { useThumbnailUpload } from "@/components/admin/content/ThumbnailField";
import type { EditState } from "@/components/admin/content/editState";
import { ContentList } from "@/components/admin/content/ContentList";
import { SermonForm } from "@/components/admin/content/SermonForm";
import { TextForm } from "@/components/admin/content/TextForm";
import { EditContentModal } from "@/components/admin/content/EditContentModal";

/** Default transcript category for new posts (Sunday Message Transcripts). */
const DEFAULT_TRANSCRIPT_CATEGORY = String(
  TRANSCRIPT_TYPE_TO_CATEGORY["sunday-message"],
);

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminChurchContentPage() {
  const [activeTab, setActiveTab] = useState<ContentType>("sermon");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  // Manual list only: toggle the theme drag-and-drop grouping board.
  const [manualGroupMode, setManualGroupMode] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  /** Id of the newest list request; older responses are ignored. */
  const latestContentRequest = useRef(0);
  const [loadingContent, setLoadingContent] = useState(false);
  const [contentPage, setContentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Ministers & series — one loader and one "add new" path for every form.
  const taxonomy = useSermonTaxonomy();
  // Transcript categories (WordPress children of "Transcripts"), addable inline.
  const transcriptCategories = useTranscriptCategories();

  // Create-form thumbnail (sermons) and edit-modal thumbnail share one hook.
  const createThumb = useThumbnailUpload();
  const editThumb = useThumbnailUpload();

  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [edit, setEdit] = useState<EditState | null>(null);
  const [saving, setSaving] = useState(false);
  const patchEdit = (patch: Partial<EditState>) =>
    setEdit((prev) => (prev ? { ...prev, ...patch } : prev));

  const sermonForm = useForm<SermonFormData>({
    defaultValues: {
      title: "",
      status: "draft",
      speaker: "",
      seriesId: "",
      description: "",
      sermonDate: todayInputValue(),
      audioUrl: "",
    },
  });

  const textForm = useForm<TextFormData>({
    defaultValues: {
      title: "",
      content: "",
      status: "draft",
      speaker: "",
      categoryId: DEFAULT_TRANSCRIPT_CATEGORY,
      // Default to today so leaving it untouched publishes immediately;
      // choosing a later date schedules it.
      publishDate: todayInputValue(),
    },
  });

  const currentTab = TABS.find((t) => t.id === activeTab)!;

  // ── Fetch existing content ──────────────────────────────────────────────────
  // This route is read-only and doesn't require auth headers (it's public data
  // fetched from WP). The content is only rendered inside the auth-gated admin
  // layout so it is already protected at the page level.
  const fetchContent = useCallback(
    async (type: ContentType, page: number, search = "") => {
      // Only the newest request may update the list. The sermon list is slow
      // (Series Engine), so switching tabs while it was loading let its late
      // response overwrite the transcript/manual list — and Edit then opened
      // a sermon.
      const requestId = ++latestContentRequest.current;
      const isStale = () => requestId !== latestContentRequest.current;
      setLoadingContent(true);
      try {
        const searchParam = search
          ? `&search=${encodeURIComponent(search)}`
          : "";
        // The theme drag-and-drop board groups only the manuals on the current
        // page, so load a much larger page there (≈4+ themes visible) to make
        // dragging between themes actually useful. The normal list stays at 6.
        const perPage = type === "manual" && manualGroupMode ? 48 : 6;
        const res = await authFetch(
          `/api/wp/content?type=${type}&page=${page}&per_page=${perPage}${searchParam}`,
          // The edit modal prefills straight from these items, so a stale
          // response would silently reopen a post with out-of-date content or
          // category. Never serve this list from the browser cache.
          { cache: "no-store" },
        );
        const data = await res.json().catch(() => ({}));
        if (isStale()) return;
        if (res.ok && data.items) {
          setContentItems(data.items);
          setTotalPages(data.pagination?.totalPages || 1);
          // The list still loaded (published posts) but WordPress refused the
          // admin login — say so, or missing drafts look like data loss.
          if (data.warning) {
            toast.warning("Showing published posts only", {
              id: "wp-admin-login-warning",
              description: data.warning,
              duration: 10000,
            });
          }
        } else {
          // Don't leave the previous tab's items on screen.
          setContentItems([]);
          setTotalPages(1);
          toast.error(`Couldn't load ${type}s`, {
            description:
              res.status === 401
                ? data.error ||
                  "Your session has expired — please sign in again."
                : data.error || `Server returned ${res.status}`,
          });
        }
      } catch {
        if (isStale()) return;
        setContentItems([]);
        console.error("Failed to load content");
        toast.error(`Couldn't load ${type}s`, {
          description: "Could not reach the server.",
        });
      } finally {
        if (!isStale()) setLoadingContent(false);
      }
    },
    [manualGroupMode],
  );

  // Debounce the search box; a new query also resets to page 1.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setContentPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    fetchContent(activeTab, contentPage, debouncedSearch);
  }, [activeTab, contentPage, debouncedSearch, fetchContent]);

  // ── Handle tab switch ───────────────────────────────────────────────────────
  const handleTabSwitch = (tab: ContentType) => {
    if (tab !== activeTab) {
      // Clear right away so the previous tab's items never show under the
      // new tab while its list loads.
      setContentItems([]);
      setTotalPages(1);
    }
    setActiveTab(tab);
    setViewMode("list");
    setContentPage(1);
    setSearchQuery("");
    setDebouncedSearch("");
    sermonForm.reset();
    textForm.reset();
    createThumb.reset();
  };

  // ── Edit item ───────────────────────────────────────────────────────────────
  const handleEditItem = (item: ContentItem) => {
    // Never open an item from another tab in this tab's edit form (it would
    // be saved through the wrong backend).
    if (item.type !== activeTab) return;
    // Older list rows (or a post in no transcript category) carry no id; fall
    // back to the category its resolved type maps to.
    const currentCategory = item.transcriptCategoryId
      ? String(item.transcriptCategoryId)
      : String(
          TRANSCRIPT_TYPE_TO_CATEGORY[
            (item.transcriptType as TranscriptType) ?? "sunday-message"
          ] ?? DEFAULT_TRANSCRIPT_CATEGORY,
        );
    const matchedSeries = taxonomy.seriesList.find(
      (s) => s.title === item.series,
    );
    const rawContent = item.content || item.excerpt || "";
    setEditingItem(item);
    setEdit({
      title: item.title,
      // Sermons: drop any stray leading "Minister: …" line so the admin sees
      // the real description. Rows written before that injection was removed
      // still carry it; not re-adding it on save cleans them up.
      content:
        activeTab === "sermon"
          ? stripLeadingSpeakerLine(rawContent)
          : rawContent,
      // A scheduled post comes back as "future", which matches neither option
      // in the Status select (it rendered blank). Treat it as "publish" — the
      // future date below is what re-schedules it on save.
      status: item.status === "draft" ? "draft" : "publish",
      // Prefer the raw WP timestamp: it is the only source that still has the
      // time. `item.date` is a formatted label ("Jul 28, 2026") whose time the
      // save used to replace with a hardcoded noon, silently moving schedules.
      date: toDateInputValue(item.dateIso || item.date),
      speaker: item.speaker || "",
      seriesId: matchedSeries ? String(matchedSeries.id) : "",
      // Prefill with the existing MP3 URL (real audio_url when the message has one).
      audioUrl: item.audioUrl || "",
      categoryId: currentCategory,
      originalCategoryId: currentCategory,
    });
    editThumb.reset(item.thumbnail || null);
  };

  const closeEdit = () => {
    setEditingItem(null);
    setEdit(null);
  };

  // ── Save edit ───────────────────────────────────────────────────────────────
  const handleSaveEdit = async () => {
    if (!editingItem || !edit) return;
    setSaving(true);
    try {
      // Get Firebase ID token once and reuse for all requests in this handler
      const authHeader = await getAuthorizationHeader();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const payload: Record<string, any> = {
        id: editingItem.id,
        type: activeTab,
        title: edit.title,
        // The Minister line reflects the speaker dropdown: any existing leading
        // Minister/Speaker line is stripped (start-anchored & safe — never
        // touches the body) and re-prepended from the selected speaker.
        content: withSpeakerLine(edit.content, edit.speaker, activeTab),
        status: edit.status,
        speaker: edit.speaker,
      };
      // No time picker anywhere: a future date takes the 12:30 AM release slot,
      // while anything already published keeps the exact time it went out —
      // passing the post's own timestamp is what preserves it.
      const editPublishAt = scheduledPublishDateTime(
        edit.date,
        editingItem.dateIso,
      );
      if (editPublishAt) {
        payload.date = editPublishAt;
        // A future moment means "schedule it": WordPress stores the post as
        // "future" and publishes then. Leaving status "publish" with a future
        // date would otherwise depend on WP inferring the intent.
        if (
          edit.status === "publish" &&
          new Date(editPublishAt).getTime() > Date.now()
        ) {
          payload.status = "future";
        }
      }
      if (editThumb.state.mediaId) {
        payload.featuredMediaId = editThumb.state.mediaId;
      }
      if (activeTab === "sermon") {
        // Sermons are Series Engine messages: the MP3 and thumbnail are URLs,
        // and the series is reassigned via seriesId (mapped to series_id). The
        // thumbnail must be sent as a URL (message_thumbnail) — the media ID in
        // featuredMediaId is ignored by the Series Engine update.
        if (edit.audioUrl) payload.audioUrl = edit.audioUrl;
        if (editThumb.state.mediaUrl) {
          payload.thumbnailUrl = editThumb.state.mediaUrl;
        }
        if (edit.seriesId) payload.seriesId = Number(edit.seriesId);
        const speakerId = taxonomy.speakerIdFor(edit.speaker);
        if (speakerId) payload.speakerId = speakerId;
      } else if (
        activeTab === "transcript" &&
        edit.categoryId &&
        edit.categoryId !== edit.originalCategoryId
      ) {
        // Write the category back — but ONLY when the selector actually
        // changed. Sending it unconditionally re-filed every edited transcript
        // under whatever the selector happened to show. Omitting the key
        // entirely leaves the post's categories untouched.
        payload.categories = [Number(edit.categoryId)];
      }

      const res = await fetch("/api/wp/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Post updated successfully!", {
          description: `Post #${data.postId} saved.`,
        });
        closeEdit();
        // Refresh the admin list so the updated post is immediately visible
        fetchContent(activeTab, contentPage, debouncedSearch);
      } else {
        toast.error("Failed to update", {
          description: data.error || "Unknown error",
        });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not reach the server.";
      toast.error("Save failed", { description: message });
    } finally {
      setSaving(false);
    }
  };

  // ── Sermon submit ───────────────────────────────────────────────────────────
  const onSermonSubmit = async (data: SermonFormData) => {
    setPublishing(true);
    try {
      const authHeader = await getAuthorizationHeader();

      // Audio sermons are Series Engine messages, not WordPress posts. The MP3
      // is referenced by URL (S3), and the thumbnail is sent as a URL too.
      const res = await fetch("/api/wp/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          type: "sermon",
          title: data.title,
          audioUrl: data.audioUrl,
          speaker: data.speaker || undefined,
          speakerId: taxonomy.speakerIdFor(data.speaker),
          description: data.description || undefined,
          seriesId: data.seriesId || undefined,
          date: data.sermonDate || undefined,
          thumbnailUrl: createThumb.state.mediaUrl || undefined,
        }),
      });

      const result = await res.json();
      if (result.success) {
        toast.success("Sermon published successfully!", {
          description: `Message ID: ${result.postId}`,
          action: result.postUrl
            ? {
                label: "View Post",
                onClick: () => window.open(result.postUrl, "_blank"),
              }
            : undefined,
        });
        sermonForm.reset();
        createThumb.reset();
        setViewMode("list");
        fetchContent(activeTab, 1, debouncedSearch);
      } else {
        toast.error("Failed to publish", {
          description: result.error || "Unknown error",
        });
      }
    } catch {
      toast.error("Network error", {
        description: "Could not reach the server. Please try again.",
      });
    } finally {
      setPublishing(false);
    }
  };

  // ── Text content submit (transcripts & manuals) ─────────────────────────────
  const onTextSubmit = async (data: TextFormData) => {
    setPublishing(true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: Record<string, any> = {
      type: activeTab,
      title: data.title,
      content: data.content,
      status: data.status,
    };

    if (activeTab === "transcript") {
      if (data.speaker) payload.speaker = data.speaker;
      // Any transcript category, including one just added from this form.
      payload.categoryId = Number(
        data.categoryId || DEFAULT_TRANSCRIPT_CATEGORY,
      );
    }

    // Date-only scheduling. A future date means the user wants the post
    // scheduled, so force status "publish" — WordPress then stores it as
    // "future" and auto-publishes at the 12:30 AM release slot. (Otherwise a
    // future date left on the default "Draft" toggle just saves a draft, which
    // is surprising for something explicitly given a later publish date.)
    const publishAt = scheduledPublishDateTime(data.publishDate);
    const isScheduled =
      !!publishAt && new Date(publishAt).getTime() > Date.now();
    if (publishAt) payload.date = publishAt;
    if (isScheduled) payload.status = "publish";

    try {
      const authHeader = await getAuthorizationHeader();

      const res = await fetch("/api/wp/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (result.success) {
        const scheduled = result.status === "future";
        toast.success(
          scheduled ? "Scheduled successfully!" : "Published successfully!",
          {
            description:
              scheduled && publishAt
                ? `Auto-publishes on ${new Date(publishAt).toLocaleString(
                    undefined,
                    { dateStyle: "medium", timeStyle: "short" },
                  )}`
                : `Post ID: ${result.postId}`,
            action: result.postUrl
              ? {
                  label: "View Post",
                  onClick: () => window.open(result.postUrl, "_blank"),
                }
              : undefined,
          },
        );
        textForm.reset();
        setViewMode("list");
        fetchContent(activeTab, 1, debouncedSearch);
      } else {
        toast.error("Failed to publish", {
          description: result.error || "Unknown error",
        });
      }
    } catch {
      toast.error("Network error", {
        description: "Could not reach the server. Please try again.",
      });
    } finally {
      setPublishing(false);
    }
  };

  // Shared select props — every form and the modal render the same lists.
  const ministerProps = {
    speakers: taxonomy.speakers,
    loading: taxonomy.loadingSpeakers,
    onAdd: taxonomy.addSpeaker,
  };
  const seriesProps = {
    series: taxonomy.seriesList,
    loading: taxonomy.loadingSeries,
    onAdd: taxonomy.addSeries,
  };
  const categoryProps = {
    categories: transcriptCategories.categories,
    loading: transcriptCategories.loading,
    onAdd: transcriptCategories.addCategory,
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="mb-3 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">
            <span aria-hidden className="h-px w-6 bg-primary" />
            Content Manager
          </div>
          <h1 className="font-display text-4xl text-gray-900 leading-tight">
            Church <em className="italic text-primary">Content</em>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage sermons, transcripts, and manuals
          </p>
        </div>
        {viewMode === "list" ? (
          <Button
            variant="brand"
            size="none"
            onClick={() => setViewMode("create")}
            className="w-full sm:w-auto px-6 py-3 rounded-full shadow-none hover:scale-100 active:scale-100 hover:bg-primary/90 text-xs font-semibold uppercase tracking-[0.15em]"
          >
            <Plus className="w-4 h-4" />
            New {currentTab.label.slice(0, -1)}
          </Button>
        ) : (
          <Button
            variant="soft"
            size="none"
            onClick={() => setViewMode("list")}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-transparent border border-gray-300 text-gray-700 hover:bg-transparent hover:border-primary hover:text-primary text-xs font-semibold uppercase tracking-[0.15em]"
          >
            <Eye className="w-4 h-4" />
            View Published
          </Button>
        )}
      </div>

      {/* ── Tab Bar ── */}
      <div className="flex gap-1 sm:gap-4 mb-8 overflow-x-auto border-b border-gray-200">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabSwitch(tab.id)}
              className={`relative flex items-center gap-2 px-3 sm:px-4 py-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] transition-colors whitespace-nowrap cursor-pointer ${
                active ? "text-gray-900" : "text-gray-500 hover:text-primary"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {active && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-primary"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "list" ? (
          /* ══════════════ LIST VIEW ══════════════ */
          <motion.div
            key={`list-${activeTab}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <ContentList
              currentTab={currentTab}
              activeTab={activeTab}
              setManualGroupMode={setManualGroupMode}
              setContentPage={setContentPage}
              manualGroupMode={manualGroupMode}
              fetchContent={fetchContent}
              contentPage={contentPage}
              debouncedSearch={debouncedSearch}
              loadingContent={loadingContent}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              contentItems={contentItems}
              handleEditItem={handleEditItem}
              totalPages={totalPages}
            />
          </motion.div>
        ) : (
          /* ══════════════ CREATE VIEW ══════════════ */
          <motion.div
            key={`create-${activeTab}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="relative bg-white rounded-sm border border-gray-200 overflow-hidden">
              <span
                aria-hidden
                className="absolute left-0 top-0 h-0.5 w-24 bg-primary"
              />
              <div className="p-6 sm:p-8 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center">
                    <currentTab.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl text-gray-900 leading-tight">
                      New {currentTab.label.slice(0, -1)}
                    </h2>
                    <p className="text-xs text-gray-500">
                      {currentTab.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* ─────── SERMON FORM ─────── */}
              {activeTab === "sermon" && (
                <SermonForm
                  sermonForm={sermonForm}
                  onSermonSubmit={onSermonSubmit}
                  ministerProps={ministerProps}
                  seriesProps={seriesProps}
                  createThumb={createThumb}
                  publishing={publishing}
                />
              )}

              {/* ─────── TRANSCRIPT & MANUAL FORMS ─────── */}
              {activeTab !== "sermon" && (
                <TextForm
                  textForm={textForm}
                  onTextSubmit={onTextSubmit}
                  activeTab={activeTab}
                  categoryProps={categoryProps}
                  ministerProps={ministerProps}
                  publishing={publishing}
                  currentTab={currentTab}
                />
              )}

              <div className="px-6 sm:px-8 py-4 border-t border-dashed border-gray-200">
                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Content will be published to the WordPress database at
                  ikdadmin.nlwc.church
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════ EDIT MODAL ══════════════ */}
      <EditContentModal
        editingItem={editingItem}
        edit={edit}
        closeEdit={closeEdit}
        currentTab={currentTab}
        patchEdit={patchEdit}
        activeTab={activeTab}
        ministerProps={ministerProps}
        categoryProps={categoryProps}
        seriesProps={seriesProps}
        editThumb={editThumb}
        handleSaveEdit={handleSaveEdit}
        saving={saving}
      />
    </div>
  );
}
