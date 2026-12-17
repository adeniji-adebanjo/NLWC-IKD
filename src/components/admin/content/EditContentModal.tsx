"use client";

import { AnimatePresence, m as motion } from "framer-motion";
import { Pencil, X, Loader2, Save } from "lucide-react";
import {
  TitleField,
  MinisterField,
  TranscriptCategoryField,
  SeriesField,
  ContentField,
  PublishDateField,
  AudioUrlField,
  StatusField,
} from "@/components/admin/content/fields";
import { DocxImportButton } from "@/components/admin/content/DocxImportButton";
import { hasText, type EditState } from "@/components/admin/content/editState";
import {
  ThumbnailField,
  type useThumbnailUpload,
} from "@/components/admin/content/ThumbnailField";
import { Button } from "@/components/ui/button";
import type {
  ContentItem,
  ContentType,
} from "@/components/admin/content/types";
import type {
  ContentTab,
  MinisterProps,
  SeriesProps,
  CategoryProps,
} from "@/components/admin/content/formProps";

/** Edit an existing post of any kind. */
export function EditContentModal({
  editingItem,
  edit,
  closeEdit,
  currentTab,
  patchEdit,
  activeTab,
  ministerProps,
  categoryProps,
  seriesProps,
  editThumb,
  handleSaveEdit,
  saving,
}: {
  editingItem: ContentItem | null;
  edit: EditState | null;
  closeEdit: () => void;
  currentTab: ContentTab;
  patchEdit: (patch: Partial<EditState>) => void;
  activeTab: ContentType;
  ministerProps: MinisterProps;
  categoryProps: CategoryProps;
  seriesProps: SeriesProps;
  editThumb: ReturnType<typeof useThumbnailUpload>;
  handleSaveEdit: () => Promise<void>;
  saving: boolean;
}) {
  return (
    <AnimatePresence>
      {editingItem && edit && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-50"
            onClick={closeEdit}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-2xl sm:max-h-[85vh] bg-white rounded-sm border border-gray-200 shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="relative flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <span
                aria-hidden
                className="absolute left-0 top-0 h-0.5 w-20 bg-primary"
              />
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center">
                  <Pencil className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-xl text-gray-900 leading-tight">
                    Edit {currentTab.label.slice(0, -1)}
                  </h3>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-500 tabular-nums">
                    Post #{editingItem.id}
                  </p>
                </div>
              </div>
              <button
                onClick={closeEdit}
                className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 hover:border-primary hover:text-primary text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <TitleField
                required={false}
                value={edit.title}
                onChange={(title) => patchEdit({ title })}
              />

              {activeTab !== "manual" && (
                <MinisterField
                  value={edit.speaker}
                  onChange={(speaker) => patchEdit({ speaker })}
                  {...ministerProps}
                />
              )}

              {activeTab === "transcript" && (
                <TranscriptCategoryField
                  value={edit.categoryId}
                  onChange={(categoryId) => patchEdit({ categoryId })}
                  {...categoryProps}
                />
              )}

              {activeTab === "sermon" && (
                <SeriesField
                  value={edit.seriesId}
                  onChange={(seriesId) => patchEdit({ seriesId })}
                  {...seriesProps}
                />
              )}

              {(activeTab === "manual" || activeTab === "transcript") && (
                <div className="flex justify-end -mb-2">
                  <DocxImportButton
                    titleFrom={activeTab === "transcript" ? "heading" : "topic"}
                    hasContent={hasText(edit.content)}
                    onImport={({ html, title }) =>
                      patchEdit({
                        content: html,
                        ...(title && !edit.title.trim() ? { title } : {}),
                      })
                    }
                  />
                </div>
              )}

              <ContentField
                type={activeTab}
                value={edit.content}
                onChange={(content) => patchEdit({ content })}
                placeholder={
                  activeTab === "sermon"
                    ? "Description / notes…"
                    : "Edit content…"
                }
              />

              <PublishDateField
                type={activeTab}
                value={edit.date}
                onChange={(date) => patchEdit({ date })}
                originalIso={editingItem.dateIso}
              />

              {activeTab === "sermon" && (
                <>
                  <ThumbnailField upload={editThumb} compact />
                  <AudioUrlField
                    value={edit.audioUrl}
                    onChange={(audioUrl) => patchEdit({ audioUrl })}
                    hint="Link to the hosted MP3 (e.g. AWS S3). Leave unchanged to keep the current audio."
                  />
                </>
              )}

              <StatusField
                variant="block"
                value={edit.status}
                onChange={(status) => patchEdit({ status })}
              />
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <Button
                variant="ghost"
                size="none"
                onClick={closeEdit}
                className="px-5 h-10 rounded-full bg-transparent border border-gray-300 text-gray-700 hover:bg-transparent hover:border-primary hover:text-primary text-xs font-semibold uppercase tracking-[0.15em]"
              >
                Cancel
              </Button>
              <Button
                variant="brand"
                size="none"
                onClick={handleSaveEdit}
                disabled={saving}
                className="px-6 h-10 rounded-full shadow-none hover:scale-100 active:scale-100 hover:bg-primary/90 text-xs font-semibold uppercase tracking-[0.15em]"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
