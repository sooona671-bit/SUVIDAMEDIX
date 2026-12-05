"use client";

import {
  AlertCircle,
  Check,
  Info,
  LoaderCircle,
  TriangleAlert,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

export type NotifyAction = {
  label: string;
  onClick: () => void;
};

export type NotifyOptions = {
  description?: ReactNode;
  action?: NotifyAction;
  duration?: number;
};

export type NotifyKind = "success" | "error" | "warning" | "info" | "loading";

const durationByKind: Record<Exclude<NotifyKind, "loading">, number> = {
  success: 3500,
  error: 6000,
  warning: 6000,
  info: 3500,
};

function createToastId(kind: NotifyKind, title: string, description?: ReactNode) {
  return `${kind}:${title}:${typeof description === "string" ? description : ""}`;
}

function show(kind: NotifyKind, title: string, options: NotifyOptions = {}) {
  const id = createToastId(kind, title, options.description);
  return toast.custom(
    (toastId) => (
      <NotifyToast
        id={toastId}
        kind={kind}
        title={title}
        description={options.description}
        action={options.action}
        duration={options.duration}
      />
    ),
    {
      id,
      duration: Infinity,
      position: "top-center",
      dismissible: true,
    },
  );
}

export const notify = {
  success(title: string, options?: NotifyOptions) {
    return show("success", title, options);
  },
  error(title: string, options?: NotifyOptions) {
    return show("error", title, options);
  },
  warning(title: string, options?: NotifyOptions) {
    return show("warning", title, options);
  },
  info(title: string, options?: NotifyOptions) {
    return show("info", title, options);
  },
  loading(title: string, options?: NotifyOptions) {
    return show("loading", title, options);
  },
  promise<T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((value: T) => string);
      error: string | ((error: unknown) => string);
    },
  ) {
    const id = show("loading", messages.loading);
    return promise.then(
      (value) => {
        notify.success(
          typeof messages.success === "function"
            ? messages.success(value)
            : messages.success,
        );
        toast.dismiss(id);
        return value;
      },
      (error: unknown) => {
        notify.error(
          typeof messages.error === "function"
            ? messages.error(error)
            : messages.error,
        );
        toast.dismiss(id);
        throw error;
      },
    );
  },
  dismiss(id?: string | number) {
    toast.dismiss(id);
  },
};

function NotifyToast({
  id,
  kind,
  title,
  description,
  action,
  duration: durationOverride,
}: {
  id: string | number;
  kind: NotifyKind;
  title: string;
  description?: ReactNode;
  action?: NotifyAction;
  duration?: number;
}) {
  const duration =
    durationOverride ?? (kind === "loading" ? 0 : durationByKind[kind]);
  const [remaining, setRemaining] = useState(duration);
  const [paused, setPaused] = useState(false);
  const lastTick = useRef(Date.now());

  useEffect(() => {
    if (kind === "loading" || paused) return;
    lastTick.current = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTick.current;
      lastTick.current = now;
      setRemaining((current) => {
        const next = Math.max(0, current - elapsed);
        if (next === 0) window.setTimeout(() => toast.dismiss(id), 0);
        return next;
      });
    }, 40);
    return () => window.clearInterval(timer);
  }, [duration, id, kind, paused]);

  const icon =
    kind === "success" ? (
      <Check className="h-4 w-4" />
    ) : kind === "error" ? (
      <AlertCircle className="h-4 w-4" />
    ) : kind === "warning" ? (
      <TriangleAlert className="h-4 w-4" />
    ) : kind === "loading" ? (
      <LoaderCircle className="h-4 w-4 animate-spin" />
    ) : (
      <Info className="h-4 w-4" />
    );

  return (
    <div
      role="status"
      aria-live={kind === "error" ? "assertive" : "polite"}
      className={`notify-toast notify-toast-${kind}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onPointerDown={() => setPaused(true)}
      onPointerUp={() => setPaused(false)}
    >
      <span className="notify-toast-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="notify-toast-content">
        <strong className="notify-toast-title">{title}</strong>
        {description && (
          <span className="notify-toast-description">{description}</span>
        )}
        {action && (
          <button
            type="button"
            className="notify-toast-action"
            onClick={() => {
              action.onClick();
              toast.dismiss(id);
            }}
          >
            {action.label}
          </button>
        )}
      </span>
      <button
        type="button"
        aria-label="Dismiss notification"
        className="notify-toast-close"
        onClick={() => toast.dismiss(id)}
      >
        <X className="h-4 w-4" />
      </button>
      {kind !== "loading" && (
        <span className="notify-toast-progress-track" aria-hidden="true">
          <span
            className="notify-toast-progress"
            style={{
              transform: `scaleX(${remaining / duration})`,
              transition: paused ? "none" : "transform 40ms linear",
              transformOrigin: "left",
            }}
          />
        </span>
      )}
    </div>
  );
}
