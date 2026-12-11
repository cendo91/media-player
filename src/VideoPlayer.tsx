"use client";

import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type SyntheticEvent,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export interface VideoPlayerProps extends Pick<
  ComponentPropsWithRef<"video">,
  "ref" | "poster" | "muted" | "autoPlay" | "preload" | "controls" | "onPlay" | "onPause" | "onEnded" | "onError"
> {
  src: string;
  label?: string;
  className?: string;
  controlsClassName?: string;
  progressColor?: string;
  glassEffect?: boolean;
  controlsType?: "default" | "custom";
  onUserPause?: () => void;
}

type WebKitVideo = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
};

const controlsHideDelay = 1500;

function formatTime(time: number) {
  const seconds = Math.floor(time);
  const minutes = Math.floor(seconds / 60);
  const remainder = String(seconds % 60).padStart(2, "0");
  return minutes < 60
    ? `${minutes}:${remainder}`
    : `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}:${remainder}`;
}

export function VideoPlayer({
  src,
  poster,
  label = "视频",
  muted = false,
  autoPlay = false,
  preload = "metadata",
  className,
  controlsClassName,
  progressColor,
  glassEffect = false,
  controls = true,
  controlsType = "default",
  ref,
  onPlay,
  onPause,
  onUserPause,
  onEnded,
  onError,
}: VideoPlayerProps) {
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<WebKitVideo>(null);
  const controlsTimer = useRef<number | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [seeking, setSeeking] = useState(false);
  const [isMuted, setIsMuted] = useState(muted);
  const [fullscreen, setFullscreen] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [feedback, setFeedback] = useState("");
  const showCustomControls = controls && controlsType === "custom";

  // Removing the controls can unmount the slider before it releases pointer capture.
  if (!showCustomControls && seeking) setSeeking(false);

  // The caller can pause or resume this same element without losing its position.
  useImperativeHandle(ref, () => videoRef.current!, []);

  useEffect(() => {
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      window.clearTimeout(controlsTimer.current);
    };
  }, []);

  function revealControls() {
    setControlsOpen(true);
    window.clearTimeout(controlsTimer.current);
    controlsTimer.current = window.setTimeout(() => setControlsOpen(false), controlsHideDelay);
  }

  function hideControls() {
    window.clearTimeout(controlsTimer.current);
    setControlsOpen(false);
  }

  function updateTimeline({ currentTarget: video }: SyntheticEvent<HTMLVideoElement>) {
    setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    setCurrentTime(video.currentTime);
  }

  async function handleVideoTap() {
    const video = videoRef.current;
    if (!video) return;

    revealControls();
    setFeedback("");
    if (!video.paused && !video.ended) {
      if (controlsOpen || seeking) {
        video.pause();
        onUserPause?.();
      }
      return;
    }

    if (video.error) video.load();
    try {
      await video.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setFeedback(video.error ? "视频加载失败，点击播放重试" : "暂时无法播放，请重试");
    }
  }

  async function toggleFullscreen() {
    const player = playerRef.current;
    const video = videoRef.current;
    if (!player || !video) return;

    revealControls();
    setFeedback("");
    try {
      if (document.fullscreenElement === player) {
        await document.exitFullscreen();
      } else if (document.fullscreenEnabled && player.requestFullscreen) {
        await player.requestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      } else {
        setFeedback("当前环境无法全屏播放");
      }
    } catch {
      setFeedback("暂时无法全屏播放");
    }
  }

  const progress = Math.min(currentTime, duration);
  const timeLabel = formatTime(currentTime);
  const durationLabel = duration > 0 ? formatTime(duration) : "–:––";
  const controlsVisible = showCustomControls && (controlsOpen || seeking);
  const playbackLabel = playing ? (controlsVisible ? "暂停" : "显示视频控件") : "播放";

  return (
    <div
      ref={playerRef}
      className={className ? `cendo-video-player ${className}` : "cendo-video-player"}
      data-controls-visible={controlsVisible || undefined}
      data-playing={playing || undefined}
      style={{
        "--video-progress-color": progressColor,
        "--video-progress": duration > 0 ? `${(progress / duration) * 100}%` : "0%",
      } as CSSProperties}
    >
      <video
        ref={videoRef}
        className="cendo-video-player__video"
        src={src}
        poster={poster}
        aria-label={label}
        muted={muted}
        autoPlay={autoPlay}
        preload={preload}
        controls={controls && controlsType === "default"}
        playsInline
        onClick={showCustomControls ? handleVideoTap : undefined}
        onLoadedMetadata={updateTimeline}
        onDurationChange={updateTimeline}
        onTimeUpdate={updateTimeline}
        onEmptied={event => {
          updateTimeline(event);
          setPlaying(false);
          hideControls();
          setFeedback("");
        }}
        onPlay={event => {
          setPlaying(!event.currentTarget.paused);
          if (showCustomControls) revealControls();
          setFeedback("");
          onPlay?.(event);
        }}
        onPause={event => {
          setPlaying(!event.currentTarget.paused);
          onPause?.(event);
        }}
        onEnded={event => {
          setPlaying(false);
          hideControls();
          onEnded?.(event);
        }}
        onVolumeChange={event => setIsMuted(event.currentTarget.muted)}
        onError={event => {
          setPlaying(false);
          hideControls();
          setFeedback("视频加载失败，点击播放重试");
          onError?.(event);
        }}
      />
      {showCustomControls && (
        <>
          <button
            type="button"
            className="cendo-video-player__center-action"
            data-glass={glassEffect || undefined}
            aria-label={playbackLabel}
            onClick={handleVideoTap}
          >
            <span className={playing ? "cendo-video-player__pause-icon" : "cendo-video-player__play-icon"} aria-hidden="true" />
          </button>
          <div className="cendo-video-player__progress" aria-hidden="true" />
          <div
            className={controlsClassName ? `cendo-video-player__controls ${controlsClassName}` : "cendo-video-player__controls"}
            role="group"
            aria-label="视频控件"
          >
            <button
              type="button"
              aria-label={isMuted ? "取消静音" : "静音"}
              onClick={() => {
                const video = videoRef.current;
                if (video) video.muted = !video.muted;
                revealControls();
              }}
            >
              <span className="cendo-video-player__mute-icon" data-muted={isMuted || undefined} aria-hidden="true" />
            </button>
            <span className="cendo-video-player__time" aria-hidden="true">{timeLabel}</span>
            <input
              type="range"
              className="cendo-video-player__seek"
              aria-label="播放进度"
              aria-valuetext={`${timeLabel} / ${durationLabel}`}
              min={0}
              max={duration}
              step="any"
              value={progress}
              disabled={duration <= 0}
              onPointerDown={event => {
                event.currentTarget.setPointerCapture(event.pointerId);
                setSeeking(true);
              }}
              onLostPointerCapture={() => {
                setSeeking(false);
                revealControls();
              }}
              onChange={event => {
                const video = videoRef.current;
                if (!video) return;
                video.currentTime = event.currentTarget.valueAsNumber;
                setCurrentTime(video.currentTime);
                revealControls();
              }}
            />
            <span className="cendo-video-player__time" aria-hidden="true">{durationLabel}</span>
            <button type="button" aria-label={fullscreen ? "退出全屏" : "全屏"} onClick={toggleFullscreen}>
              <span className="cendo-video-player__fullscreen-icon" data-fullscreen={fullscreen || undefined} aria-hidden="true" />
            </button>
          </div>
          <div className="cendo-video-player__feedback" role="status">{feedback}</div>
        </>
      )}
    </div>
  );
}
