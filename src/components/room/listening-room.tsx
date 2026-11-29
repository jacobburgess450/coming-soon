"use client";

/**
 * The interactive listening room (SPEC.md Sections 4, 13 and 14).
 *
 * Layers, bottom to top:
 *   1. Environment  — the single room image
 *   2. Highlights   — each object's cut-out, shown brightened on hover/focus
 *   3. Content      — the uploaded performance photo inside the frame
 *   4. Objects      — invisible links shaped to each object's outline
 *   5. Interaction  — labels, focus outlines, zoom transitions, debug view
 *
 * Every position comes from src/config/scene.ts. Each object is a real link,
 * so it works with a keyboard, without JavaScript, and in a new tab.
 */
import { animate, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { animation } from "@/config/animation";
import { roomLabelColors } from "@/config/theme";
import type { InteractiveObjectId, SceneLayout, SceneObject } from "@/config/scene";

import { boxStyle, centreOf, clipPathFor, roomImageSizes, stageStyle } from "./room-stage";

const RETURN_KEY = "listening-room:return-from";

export type ListeningRoomProps = {
  layoutName: "desktop" | "mobile";
  layout: SceneLayout;
  name: string;
  tagline: string | null;
  photo: { url: string; alt: string } | null;
};

export function ListeningRoom({ layoutName, layout, name, tagline, photo }: ListeningRoomProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const roomRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  // The object focused by keyboard (not mouse), which gets a visible outline.
  const [keyboardFocus, setKeyboardFocus] = useState<InteractiveObjectId | null>(null);
  const showDebug = useDebugFlag();

  const groupOf = (object: SceneObject) => object.group ?? object.id;

  // ---- Entering the room: gentle fade in, or zoom back out from an object ----
  useEffect(() => {
    const room = roomRef.current;
    const stage = stageRef.current;
    if (!room || !stage) return;

    // Next.js may keep this page in memory and show it again on Back, re-running
    // this effect. Reset anything left over from leaving the room last time.
    leavingRef.current = false;
    stage.getAnimations().forEach((running) => running.cancel());
    stage.style.transform = "";
    if (curtainRef.current) {
      curtainRef.current.getAnimations().forEach((running) => running.cancel());
      curtainRef.current.style.opacity = "0";
    }

    let returnFrom: InteractiveObjectId | null = null;
    try {
      returnFrom = sessionStorage.getItem(RETURN_KEY) as InteractiveObjectId | null;
      sessionStorage.removeItem(RETURN_KEY);
    } catch {
      // Storage unavailable (private mode etc.): just fade in.
    }
    const origin = layout.objects.find((object) => object.id === returnFrom);

    if (origin && !reduceMotion) {
      const { x, y } = centreOf(origin.hotspotBox);
      stage.style.transformOrigin = `${x}% ${y}%`;
      stage.style.transform = `scale(${animation.intensity.objectZoomScale})`;
      room.style.opacity = "1";
      const zoom = animate(
        stage,
        { transform: ["scale(" + animation.intensity.objectZoomScale + ")", "scale(1)"] },
        { duration: animation.durations.returnToRoom, ease: animation.easing.settle },
      );
      const fade = curtainRef.current
        ? animate(curtainRef.current, { opacity: [1, 0] }, { duration: animation.durations.returnToRoom * 0.8, ease: animation.easing.fade })
        : null;
      return () => {
        zoom.stop();
        fade?.stop();
      };
    }

    // Fade in once the room image has loaded (or after a short wait, so a slow
    // connection never leaves the screen blank).
    let fade: ReturnType<typeof animate> | null = null;
    const image = stage.querySelector<HTMLImageElement>("img[data-room-image]");
    const reveal = () => {
      if (fade) return;
      fade = animate(
        room,
        { opacity: [0, 1] },
        {
          duration: reduceMotion ? animation.reducedMotion.fadeDuration : animation.durations.pageEnter,
          ease: animation.easing.fade,
        },
      );
    };
    if (!image || (image.complete && image.naturalWidth > 0)) {
      reveal();
      return () => fade?.stop();
    }
    image.addEventListener("load", reveal, { once: true });
    image.addEventListener("error", reveal, { once: true });
    const fallback = window.setTimeout(reveal, 2500);
    return () => {
      image.removeEventListener("load", reveal);
      image.removeEventListener("error", reveal);
      window.clearTimeout(fallback);
      fade?.stop();
    };
    // Run once per visit to the room.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Leaving the room: zoom toward the chosen object, then open its section ----
  const handleSelect = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, object: SceneObject) => {
      // Let the browser handle new-tab / new-window clicks normally.
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      if (leavingRef.current) return;
      leavingRef.current = true;

      try {
        sessionStorage.setItem(RETURN_KEY, object.id);
      } catch {
        // Storage unavailable: the return trip simply fades in.
      }

      const stage = stageRef.current;
      const curtain = curtainRef.current;
      const go = () => router.push(object.destination);

      if (!stage || !curtain || reduceMotion) {
        if (curtain) {
          animate(curtain, { opacity: [0, 1] }, { duration: animation.reducedMotion.fadeDuration }).then(go, go);
        } else {
          go();
        }
        return;
      }

      const { x, y } = centreOf(object.hotspotBox);
      stage.style.transformOrigin = `${x}% ${y}%`;
      const duration = animation.durations.objectZoom;
      animate(stage, { transform: ["scale(1)", `scale(${animation.intensity.objectZoomScale})`] }, { duration, ease: animation.easing.zoomIn });
      animate(curtain, { opacity: [0, 1] }, { duration: duration * 0.5, delay: duration * 0.5, ease: animation.easing.fade }).then(go, go);
    },
    [reduceMotion, router],
  );

  // If the visitor comes back via the browser's back button after the zoom,
  // make sure the room isn't left zoomed in or covered.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      leavingRef.current = false;
      if (stageRef.current) stageRef.current.style.transform = "";
      if (curtainRef.current) curtainRef.current.style.opacity = "0";
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  return (
    <section
      data-room-layout={layoutName}
      aria-label="The listening room"
      className="relative h-svh w-full overflow-hidden"
      style={
        {
          backgroundColor: layout.backdropColor,
          "--label-rest-opacity": animation.intensity.labelRestOpacity,
        } as React.CSSProperties
      }
    >
      <div ref={roomRef} className="room-fade absolute inset-0" style={{ opacity: 0 }}>
        <div ref={stageRef} style={stageStyle(layout)} className="will-change-transform">
          {/* 1. Environment */}
          <Image
            src={layout.room.src}
            alt={layout.alt}
            fill
            sizes={roomImageSizes(layout)}
            loading="lazy"
            fetchPriority="high"
            quality={85}
            data-room-image
            className="pointer-events-none select-none object-cover"
            draggable={false}
          />

          {/* 2. Highlights */}
          {layout.objects.map((object) => (
            <Image
              key={`highlight-${object.id}`}
              src={object.asset}
              alt=""
              aria-hidden
              width={Math.round((object.assetBox.width / 100) * layout.room.width)}
              height={Math.round((object.assetBox.height / 100) * layout.room.height)}
              sizes={`${Math.ceil(object.assetBox.width * 1.8)}vw`}
              loading="lazy"
              className="pointer-events-none select-none"
              draggable={false}
              style={{
                ...boxStyle(object.assetBox),
                opacity: activeGroup === groupOf(object) ? 1 : 0,
                filter: `brightness(${animation.intensity.hoverBrightness}) drop-shadow(0 0 0.35vw rgb(255 226 170 / 0.25))`,
                transition: `opacity ${animation.durations.hover}s ease-out`,
              }}
            />
          ))}

          {/* 3. Content: the uploaded performance photo. Until one is uploaded, the grey in the artwork shows. */}
          {photo && layout.photoOpening ? (
            <div
              className="pointer-events-none overflow-hidden"
              style={{
                ...boxStyle(layout.photoOpening),
                filter: activeGroup === "performance-photo" ? `brightness(${animation.intensity.hoverBrightness})` : undefined,
                transition: `filter ${animation.durations.hover}s ease-out`,
              }}
            >
              <Image
                src={photo.url}
                alt={photo.alt}
                fill
                sizes={`${Math.ceil(layout.photoOpening.width * 1.8)}vw`}
                loading="lazy"
                className="object-cover"
              />
            </div>
          ) : null}

          {/* 4. Objects */}
          <nav aria-label="Room objects">
            <ul>
              {layout.objects.map((object) => {
                const primary = object.primaryInGroup !== false;
                return (
                  <li key={object.id}>
                    <Link
                      href={object.destination}
                      aria-label={object.accessibilityLabel}
                      aria-hidden={primary ? undefined : true}
                      tabIndex={primary ? undefined : -1}
                      data-object={object.id}
                      onClick={(event) => handleSelect(event, object)}
                      onPointerEnter={() => setActiveGroup(groupOf(object))}
                      onPointerLeave={() => setActiveGroup((current) => (current === groupOf(object) ? null : current))}
                      onFocus={(event) => {
                        setActiveGroup(groupOf(object));
                        if (event.currentTarget.matches(":focus-visible")) setKeyboardFocus(object.id);
                      }}
                      onBlur={() => {
                        setActiveGroup((current) => (current === groupOf(object) ? null : current));
                        setKeyboardFocus((current) => (current === object.id ? null : current));
                      }}
                      className="room-object block cursor-pointer outline-none"
                      style={{ ...boxStyle(object.hotspotBox), clipPath: clipPathFor(object.polygon, object.hotspotBox) }}
                    />
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* 5. Interaction: focus outline and labels */}
          <svg
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {layout.objects.map((object) => (
              <polygon
                key={`outline-${object.id}`}
                data-outline={object.id}
                points={object.polygon.map(([x, y]) => `${x},${y}`).join(" ")}
                fill="none"
                stroke="var(--color-amber)"
                strokeWidth={2}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                opacity={keyboardFocus === object.id ? 1 : 0}
              />
            ))}
            {showDebug ? <DebugOverlay layout={layout} /> : null}
          </svg>

          {layout.objects.map((object) => (
            <ObjectLabel key={`label-${object.id}`} object={object} active={activeGroup === groupOf(object)} />
          ))}
        </div>

        {/* Name and tagline, in the bottom-left safe zone */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgb(24_15_10/0.72)] via-[rgb(24_15_10/0.3)] to-transparent px-6 pb-7 pt-24 sm:px-10 sm:pb-9">
          <h1 className="font-heading text-3xl leading-tight text-cream drop-shadow-[0_1px_2px_rgb(0_0_0/0.5)] sm:text-4xl">
            {name}
          </h1>
          {tagline ? (
            <p className="mt-1.5 max-w-xl font-heading text-base italic text-cream/85 drop-shadow-[0_1px_2px_rgb(0_0_0/0.5)] sm:text-lg">
              {tagline}
            </p>
          ) : null}
        </div>

        {/* Fades the screen to the page colour as the camera arrives / departs. */}
        <div ref={curtainRef} aria-hidden className="pointer-events-none absolute inset-0 bg-background" style={{ opacity: 0 }} />
      </div>

      {/* Without JavaScript the room can't fade in, so show it straight away. */}
      <noscript>
        <style>{`.room-fade{opacity:1 !important}`}</style>
      </noscript>
    </section>
  );
}

/**
 * The object's label. Always shown, so visitors can see what's clickable;
 * brighter while the object is hovered or focused.
 */
function ObjectLabel({ object, active }: { object: SceneObject; active: boolean }) {
  const centre = centreOf(object.hotspotBox);
  const placement = object.labelPlacement;
  const y =
    placement === "above"
      ? object.hotspotBox.y
      : placement === "below"
        ? object.hotspotBox.y + object.hotspotBox.height
        : centre.y;
  const offsetY = placement === "above" ? "calc(-100% - 0.6rem)" : placement === "below" ? "0.6rem" : "-50%";
  return (
    <div
      aria-hidden
      data-label={object.id}
      data-active={active}
      className="room-label pointer-events-none absolute z-10"
      style={{
        left: `${centre.x}%`,
        top: `${y}%`,
        transform: `translate(-50%, ${offsetY})`,
        transition: `opacity ${animation.durations.hoverLabel}s ease-out`,
      }}
    >
      <span
        className="block whitespace-nowrap px-3 py-1.5 text-xs font-medium uppercase tracking-[0.14em] shadow-[0_2px_8px_rgb(0_0_0/0.18)] backdrop-blur-[3px]"
        style={{
          backgroundColor: active ? roomLabelColors.backgroundActive : roomLabelColors.background,
          color: roomLabelColors.text,
          transition: `background-color ${animation.durations.hoverLabel}s ease-out`,
        }}
      >
        {object.label}
      </span>
    </div>
  );
}

/** Outlines every hotspot and the safe area. Open the homepage with ?hotspots to see it. */
function DebugOverlay({ layout }: { layout: SceneLayout }) {
  const { safeArea } = layout;
  return (
    <g>
      <rect
        x={safeArea.left}
        y={safeArea.top}
        width={safeArea.right - safeArea.left}
        height={safeArea.bottom - safeArea.top}
        fill="none"
        stroke="#00e0ff"
        strokeDasharray="6 4"
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
      {layout.photoOpening ? (
        <rect
          x={layout.photoOpening.x}
          y={layout.photoOpening.y}
          width={layout.photoOpening.width}
          height={layout.photoOpening.height}
          fill="rgb(255 255 255 / 0.12)"
          stroke="#fff"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      {layout.objects.map((object) => (
        <polygon
          key={`debug-${object.id}`}
          points={object.polygon.map(([x, y]) => `${x},${y}`).join(" ")}
          fill="rgb(255 0 128 / 0.18)"
          stroke="#ff0080"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  );
}

/** True when the page URL contains ?hotspots. Read on the client so pages stay static. */
function useDebugFlag(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).has("hotspots"),
    () => false,
  );
}
