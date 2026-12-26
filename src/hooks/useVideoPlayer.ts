"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useGlobalAudio } from "@/components/providers/GlobalAudioProvider";
import {
  saveMediaProgress,
  getMediaProgress,
  clearMediaProgress,
  type MediaProgress,
} from "@/lib/mediaProgress";
import { loadYouTubeIframeAPI } from "@/lib/youtubePlayer";
import type { VideoMessage } from "@/lib/videoMessagesClient";

/**
 * The pop-up YouTube player used on the home page, /live and /video-messages.
 *
 * Remembers where each video was left (every 5 seconds while playing, and on
 * pause, close or leaving the page) and asks whether to resume next time.
 * Render it with <VideoPlayerDialogs player={...} />.
 */
export function useVideoPlayer() {
  const audio = useGlobalAudio();
  const [selectedVideo, setSelectedVideo] = useState<VideoMessage | null>(null);
  const [resumeStartTime, setResumeStartTime] = useState(0);
  const [resumePrompt, setResumePrompt] = useState<{
    video: VideoMessage;
    savedProgress: MediaProgress;
  } | null>(null);

  const playerRef = useRef<YT.Player | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const destroyPlayer = useCallback(() => {
    if (!playerRef.current) return;
    try {
      playerRef.current.destroy();
    } catch {
      // Already gone
    }
    playerRef.current = null;
  }, []);

  const saveProgress = useCallback(() => {
    if (!playerRef.current || !selectedVideo) return;
    try {
      const time = playerRef.current.getCurrentTime();
      const duration = playerRef.current.getDuration();
      if (time > 0 && duration > 0) {
        saveMediaProgress(
          selectedVideo.id,
          time,
          duration,
          selectedVideo.title || "Video Message",
          "video",
        );
      }
    } catch {
      // Player may have been destroyed
    }
  }, [selectedVideo]);

  const stopSaving = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startSaving = useCallback(() => {
    stopSaving();
    intervalRef.current = setInterval(saveProgress, 5000);
  }, [saveProgress, stopSaving]);

  // Create the YouTube player when a video is chosen
  useEffect(() => {
    if (!selectedVideo || !containerRef.current) return;

    let cancelled = false;

    async function initPlayer(video: VideoMessage) {
      await loadYouTubeIframeAPI();
      if (cancelled || !containerRef.current) return;

      destroyPlayer();
      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId: video.id,
        playerVars: {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          start: Math.floor(resumeStartTime),
        },
        events: {
          onStateChange: (event: YT.OnStateChangeEvent) => {
            const { PLAYING, PAUSED, BUFFERING, ENDED } = window.YT.PlayerState;
            if (event.data === PLAYING) {
              // The global audio player pauses itself when another <audio> or
              // <video> starts, but YouTube runs in an iframe whose `play`
              // event never reaches this page. Without this, a sermon and the
              // video would play over each other.
              audio.pause();
              startSaving();
            } else if (event.data === PAUSED || event.data === BUFFERING) {
              stopSaving();
              saveProgress();
            } else if (event.data === ENDED) {
              stopSaving();
              clearMediaProgress(video.id);
            }
          },
        },
      });
    }

    initPlayer(selectedVideo);

    return () => {
      cancelled = true;
      stopSaving();
    };
    // Only a new video may rebuild the player.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVideo]);

  useEffect(
    () => () => {
      stopSaving();
      destroyPlayer();
    },
    [stopSaving, destroyPlayer],
  );

  useEffect(() => {
    window.addEventListener("beforeunload", saveProgress);
    return () => window.removeEventListener("beforeunload", saveProgress);
  }, [saveProgress]);

  const open = useCallback((video: VideoMessage, startTime: number) => {
    setResumeStartTime(startTime);
    setSelectedVideo(video);
    setResumePrompt(null);
  }, []);

  /** Open a video, first asking whether to resume if it was left part-way. */
  const play = useCallback(
    (video: VideoMessage) => {
      const saved = getMediaProgress(video.id);
      if (saved && saved.currentTime > 0) {
        setResumePrompt({ video, savedProgress: saved });
      } else {
        open(video, 0);
      }
    },
    [open],
  );

  const resume = useCallback(() => {
    if (!resumePrompt) return;
    open(resumePrompt.video, resumePrompt.savedProgress.currentTime);
  }, [resumePrompt, open]);

  const startOver = useCallback(() => {
    if (!resumePrompt) return;
    clearMediaProgress(resumePrompt.video.id);
    open(resumePrompt.video, 0);
  }, [resumePrompt, open]);

  const dismissResume = useCallback(() => setResumePrompt(null), []);

  const close = useCallback(() => {
    saveProgress();
    stopSaving();
    destroyPlayer();
    setSelectedVideo(null);
    setResumeStartTime(0);
  }, [saveProgress, stopSaving, destroyPlayer]);

  return {
    selectedVideo,
    resumePrompt,
    containerRef,
    play,
    resume,
    startOver,
    dismissResume,
    close,
  };
}

export type VideoPlayer = ReturnType<typeof useVideoPlayer>;
