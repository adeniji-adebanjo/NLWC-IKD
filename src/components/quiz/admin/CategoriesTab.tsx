"use client";

import { Plus, Loader2, Tags, Trash2 } from "lucide-react";
import { authFetch } from "@/lib/authClient";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { showConfirm } from "@/components/shared/CustomDialog";
import type React from "react";

/** Quiz admin: add and remove question categories. */
export function CategoriesTab({
  newCategoryName,
  setCreatingCategory,
  setNewCategoryName,
  fetchCategories,
  creatingCategory,
  dbCategories,
  loadingCategories,
  categoryCounts,
  deletingCategoryId,
  setDeletingCategoryId,
}: {
  newCategoryName: string;
  setCreatingCategory: React.Dispatch<React.SetStateAction<boolean>>;
  setNewCategoryName: React.Dispatch<React.SetStateAction<string>>;
  fetchCategories: () => Promise<void>;
  creatingCategory: boolean;
  dbCategories: { id: string; name: string; created_at: string }[];
  loadingCategories: boolean;
  categoryCounts: Record<string, number>;
  deletingCategoryId: string | null;
  setDeletingCategoryId: React.Dispatch<React.SetStateAction<string | null>>;
}) {
  return (
    <div className="space-y-6">
      {/* Create new category */}
      <div className="bg-white rounded-sm border border-gray-200 p-5 sm:p-6">
        <h3 className="font-display text-xl text-gray-900 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-primary" />
          Create New Category
        </h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const name = newCategoryName.trim();
            if (!name) return;
            setCreatingCategory(true);
            try {
              const res = await authFetch("/api/quiz/admin/categories", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
              });
              if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || "Failed to create category");
              }
              toast.success(`Category "${name}" created!`);
              setNewCategoryName("");
              fetchCategories();
            } catch (err) {
              toast.error(
                err instanceof Error
                  ? err.message
                  : "Failed to create category",
              );
            } finally {
              setCreatingCategory(false);
            }
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            className="w-full sm:flex-1 h-11 rounded-sm border border-gray-200 bg-gray-50 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            placeholder="Enter category name..."
            maxLength={60}
            required
          />
          <Button
            type="submit"
            variant="brand"
            size="pill"
            disabled={creatingCategory || !newCategoryName.trim()}
            className="w-full sm:w-auto"
          >
            {creatingCategory ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {creatingCategory ? "Creating…" : "Create"}
          </Button>
        </form>
      </div>

      {/* Existing categories */}
      <div className="bg-white rounded-sm border border-gray-200 p-5 sm:p-6">
        <h3 className="font-display text-xl text-gray-900 mb-4 flex items-center gap-2">
          <Tags className="w-4 h-4 text-primary" />
          Existing Categories ({dbCategories.length})
        </h3>
        {loadingCategories ? (
          <div className="flex items-center justify-center py-10 gap-3 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm font-medium">Loading categories…</span>
          </div>
        ) : dbCategories.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-10">
            No categories found. Create one above.
          </p>
        ) : (
          <div className="space-y-2">
            {dbCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-sm bg-gray-50 border border-gray-200"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="px-2.5 py-1 rounded-full border border-primary/30 text-primary text-[10px] font-semibold uppercase tracking-[0.2em] shrink-0">
                    {cat.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {categoryCounts[cat.name] || 0} question
                    {(categoryCounts[cat.name] || 0) !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-muted-foreground hidden sm:inline">
                    Added{" "}
                    {new Date(cat.created_at).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <button
                    disabled={deletingCategoryId === cat.id}
                    onClick={async () => {
                      const qCount = categoryCounts[cat.name] || 0;
                      const msg =
                        qCount > 0
                          ? `Delete category "${cat.name}"? There are ${qCount} question(s) using this category. The questions will remain but may need to be recategorized.`
                          : `Delete category "${cat.name}"? This cannot be undone.`;
                      const confirmed = await showConfirm(msg, {
                        title: "Delete Category",
                        variant: "warning",
                        confirmLabel: "Delete",
                        cancelLabel: "Cancel",
                      });
                      if (!confirmed) return;
                      setDeletingCategoryId(cat.id);
                      try {
                        const res = await authFetch(
                          `/api/quiz/admin/categories?id=${encodeURIComponent(cat.id)}`,
                          { method: "DELETE" },
                        );
                        if (!res.ok) throw new Error("Failed to delete");
                        toast.success(`Category "${cat.name}" deleted`);
                        fetchCategories();
                      } catch {
                        toast.error("Failed to delete category");
                      } finally {
                        setDeletingCategoryId(null);
                      }
                    }}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50 cursor-pointer"
                    title={`Delete ${cat.name}`}
                  >
                    {deletingCategoryId === cat.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
