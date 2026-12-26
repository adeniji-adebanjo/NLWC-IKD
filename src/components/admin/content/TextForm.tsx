"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import {
  TitleField,
  TranscriptCategoryField,
  MinisterField,
  ContentField,
  PublishDateField,
  StatusField,
} from "@/components/admin/content/fields";
import { DocxImportButton } from "@/components/admin/content/DocxImportButton";
import { hasText } from "@/components/admin/content/editState";
import { SubmitBar } from "@/components/admin/content/SubmitBar";
import type {
  ContentType,
  TextFormData,
} from "@/components/admin/content/types";
import type {
  ContentTab,
  MinisterProps,
  CategoryProps,
} from "@/components/admin/content/formProps";

/** Publish a new transcript or Sunday School manual. */
export function TextForm({
  textForm,
  onTextSubmit,
  activeTab,
  categoryProps,
  ministerProps,
  publishing,
  currentTab,
}: {
  textForm: UseFormReturn<TextFormData>;
  onTextSubmit: (data: TextFormData) => Promise<void>;
  activeTab: ContentType;
  categoryProps: CategoryProps;
  ministerProps: MinisterProps;
  publishing: boolean;
  currentTab: ContentTab;
}) {
  return (
    <form
      onSubmit={textForm.handleSubmit(onTextSubmit)}
      className="p-6 sm:p-8 space-y-6"
    >
      <Controller
        name="title"
        control={textForm.control}
        rules={{ required: "Title is required" }}
        render={({ field, fieldState }) => (
          <TitleField
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            placeholder={`Enter ${activeTab} title…`}
          />
        )}
      />

      {activeTab === "transcript" && (
        <>
          <Controller
            name="categoryId"
            control={textForm.control}
            render={({ field }) => (
              <TranscriptCategoryField
                value={field.value}
                onChange={field.onChange}
                {...categoryProps}
              />
            )}
          />
          <Controller
            name="speaker"
            control={textForm.control}
            render={({ field }) => (
              <MinisterField
                value={field.value}
                onChange={field.onChange}
                {...ministerProps}
              />
            )}
          />
        </>
      )}

      {(activeTab === "manual" || activeTab === "transcript") && (
        <div className="flex items-center justify-between gap-3 -mb-2">
          <p className="text-xs text-gray-400">
            Have the {activeTab} in Word? Import it instead of retyping.
          </p>
          <DocxImportButton
            titleFrom={activeTab === "transcript" ? "heading" : "topic"}
            hasContent={hasText(textForm.watch("content"))}
            onImport={({ html, title }) => {
              textForm.setValue("content", html, {
                shouldDirty: true,
                shouldValidate: true,
              });
              // Only fill an empty title — never overwrite one
              // the admin has typed.
              if (title && !textForm.getValues("title").trim()) {
                textForm.setValue("title", title, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }
            }}
          />
        </div>
      )}

      <Controller
        name="content"
        control={textForm.control}
        rules={{ required: "Content is required" }}
        render={({ field, fieldState }) => (
          <ContentField
            required
            type={activeTab}
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="publishDate"
        control={textForm.control}
        render={({ field }) => (
          <PublishDateField
            type={activeTab}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <SubmitBar
        publishing={publishing}
        label={`Publish ${currentTab.label.slice(0, -1)}`}
        statusField={
          <Controller
            name="status"
            control={textForm.control}
            render={({ field }) => (
              <StatusField value={field.value} onChange={field.onChange} />
            )}
          />
        }
      />
    </form>
  );
}
