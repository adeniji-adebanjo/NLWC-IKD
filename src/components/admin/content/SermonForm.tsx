"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import {
  TitleField,
  MinisterField,
  SeriesField,
  ContentField,
  PublishDateField,
  AUDIO_URL_PATTERN,
  AudioUrlField,
  StatusField,
} from "@/components/admin/content/fields";
import {
  ThumbnailField,
  type useThumbnailUpload,
} from "@/components/admin/content/ThumbnailField";
import { SubmitBar } from "@/components/admin/content/SubmitBar";
import type { SermonFormData } from "@/components/admin/content/types";
import type {
  MinisterProps,
  SeriesProps,
} from "@/components/admin/content/formProps";

/** Publish a new audio sermon. */
export function SermonForm({
  sermonForm,
  onSermonSubmit,
  ministerProps,
  seriesProps,
  createThumb,
  publishing,
}: {
  sermonForm: UseFormReturn<SermonFormData>;
  onSermonSubmit: (data: SermonFormData) => Promise<void>;
  ministerProps: MinisterProps;
  seriesProps: SeriesProps;
  createThumb: ReturnType<typeof useThumbnailUpload>;
  publishing: boolean;
}) {
  return (
    <form
      onSubmit={sermonForm.handleSubmit(onSermonSubmit)}
      className="p-6 sm:p-8 space-y-6"
    >
      <Controller
        name="title"
        control={sermonForm.control}
        rules={{ required: "Title is required" }}
        render={({ field, fieldState }) => (
          <TitleField
            label="Sermon Title"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            placeholder="Enter sermon title…"
          />
        )}
      />

      <Controller
        name="speaker"
        control={sermonForm.control}
        render={({ field }) => (
          <MinisterField
            value={field.value}
            onChange={field.onChange}
            {...ministerProps}
          />
        )}
      />

      <Controller
        name="seriesId"
        control={sermonForm.control}
        render={({ field }) => (
          <SeriesField
            value={field.value}
            onChange={field.onChange}
            {...seriesProps}
          />
        )}
      />

      <Controller
        name="description"
        control={sermonForm.control}
        render={({ field }) => (
          <ContentField
            type="sermon"
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <Controller
        name="sermonDate"
        control={sermonForm.control}
        render={({ field }) => (
          <PublishDateField
            type="sermon"
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <ThumbnailField upload={createThumb} />

      <Controller
        name="audioUrl"
        control={sermonForm.control}
        rules={{
          required: "Audio MP3 URL is required",
          pattern: {
            value: AUDIO_URL_PATTERN,
            message: "Enter a valid URL starting with http(s)://",
          },
        }}
        render={({ field, fieldState }) => (
          <AudioUrlField
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />

      <SubmitBar
        publishing={publishing}
        label="Publish Sermon"
        statusField={
          <Controller
            name="status"
            control={sermonForm.control}
            render={({ field }) => (
              <StatusField value={field.value} onChange={field.onChange} />
            )}
          />
        }
      />
    </form>
  );
}
