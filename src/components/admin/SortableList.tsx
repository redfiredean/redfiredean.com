"use client";

/**
 * screenspace-admin's `ui/sortable-list.tsx`, ported: Motion's `Reorder` with
 * the rows on the board recipe (`riseIn`), the house spring, and the same
 * pointer rules — a mouse drags straight away, a finger long-presses (400ms,
 * 8px slop) so the page can still scroll, and arrow keys on the handle move a
 * row for keyboard users. The order is local while dragging and saved once on
 * drop; a failed save snaps the list back.
 *
 * One departure for Dean's iPad: a finger on the grip handle drags at once,
 * no long-press, because the handle has nothing else to do (`touch-action:
 * none` keeps the page from scrolling under it).
 */
import { AnimatePresence, Reorder, useDragControls, useReducedMotion, type Variants } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { riseIn, spring } from "@/lib/motion";
import { GripIcon } from "../icons";

export type SortableListProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  getLabel: (item: T) => string;
  onMove: (orderedKeys: string[], movedKey: string) => Promise<boolean>;
  renderItem: (item: T, handle: ReactNode) => ReactNode;
  label: string;
  className?: string;
};

/** The first paint cascades; anything after (a drop, a re-render) doesn't. */
function useCascade() {
  const [opening, setOpening] = useState(true);
  useEffect(() => {
    const done = setTimeout(() => setOpening(false), 800);
    return () => clearTimeout(done);
  }, []);
  return (index: number) => (opening ? Math.min(index, 12) * 0.04 : 0);
}

const LONG_PRESS = 400;
const LONG_PRESS_SLOP = 8;
const ROW: Variants = { ...riseIn, held: { ...riseIn.visible, scale: 1.02 } };

export function SortableList<T>({ items, getKey, getLabel, onMove, renderItem, label, className = "" }: SortableListProps<T>) {
  const incomingKeys = items.map(getKey);
  const [order, setOrder] = useState(incomingKeys);
  const [synced, setSynced] = useState(incomingKeys);
  const [announcement, setAnnouncement] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const holding = useRef(false);

  // While a row is held, a touchmove must not scroll the page out from under it.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const holdStill = (event: TouchEvent) => {
      if (holding.current && event.cancelable) event.preventDefault();
    };
    el.addEventListener("touchmove", holdStill, { passive: false });
    return () => el.removeEventListener("touchmove", holdStill);
  }, []);

  // The server's order wins whenever it changes (a save landed, a row synced in).
  if (incomingKeys.join("|") !== synced.join("|")) {
    setSynced(incomingKeys);
    setOrder(incomingKeys);
  }

  const cascade = useCascade();
  const byKey = new Map(items.map((item) => [getKey(item), item]));
  const visible = order.filter((key) => byKey.has(key));

  async function commit(next: string[], movedKey: string) {
    const item = byKey.get(movedKey);
    const name = item ? getLabel(item) : "item";
    setAnnouncement(`Moved ${name} to position ${next.indexOf(movedKey) + 1} of ${next.length}.`);
    if (await onMove(next, movedKey).catch(() => false)) return;
    setOrder((current) => (current.join("|") === next.join("|") ? incomingKeys : current));
    setAnnouncement(`Couldn't save the new order. ${name} is back where it was.`);
  }

  function moveBy(key: string, delta: -1 | 1) {
    const from = visible.indexOf(key);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= visible.length) return;
    const next = [...visible];
    [next[from], next[to]] = [next[to], next[from]];
    setOrder(next);
    void commit(next, key);
  }

  return (
    <>
      <Reorder.Group ref={list} as="ul" axis="y" values={visible} onReorder={setOrder} aria-label={label} className={`flex flex-col gap-3 ${className}`}>
        <AnimatePresence mode="popLayout">
          {visible.map((key, index) => (
            <SortableRow
              key={key}
              value={key}
              delay={cascade(index)}
              label={getLabel(byKey.get(key)!)}
              holdingRef={holding}
              onDrop={() => {
                if (order.join("|") !== incomingKeys.join("|")) void commit(order, key);
              }}
              onCancel={() => setOrder(incomingKeys)}
              onKeyMove={(delta) => moveBy(key, delta)}
            >
              {(handle) => renderItem(byKey.get(key)!, handle)}
            </SortableRow>
          ))}
        </AnimatePresence>
      </Reorder.Group>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
}

/* A press on a field or a button is that control's, not a drag. */
const NO_DRAG = "input, textarea, select, button:not([data-drag-handle]), [contenteditable='true'], [data-no-drag]";

function SortableRow({
  value,
  label,
  delay,
  holdingRef,
  onDrop,
  onCancel,
  onKeyMove,
  children,
}: {
  value: string;
  label: string;
  delay: number;
  holdingRef: RefObject<boolean>;
  onDrop: () => void;
  onCancel: () => void;
  onKeyMove: (delta: -1 | 1) => void;
  children: (handle: ReactNode) => ReactNode;
}) {
  const controls = useDragControls();
  const reduce = useReducedMotion();
  const dragged = useRef(false);
  const press = useRef<(() => void) | null>(null);
  const cancelled = useRef(false);
  const [lifted, setLifted] = useState(false);

  useEffect(() => () => press.current?.(), []);

  // Touch: hold still for LONG_PRESS, then the row lifts and follows the finger.
  // Moving first means the finger is scrolling, and the hold is abandoned.
  const holdThenDrag = (down: PointerEvent) => {
    press.current?.();
    const pointerId = down.pointerId;
    const startX = down.clientX;
    const startY = down.clientY;
    let latest: globalThis.PointerEvent = down.nativeEvent;
    let up = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const touched = down.target instanceof Element ? down.target : null;
    const holdStill = (event: Event) => {
      if (up && event.cancelable) event.preventDefault();
    };
    const end = () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", finish, true);
      window.removeEventListener("pointercancel", cancel, true);
      touched?.removeEventListener("touchmove", holdStill);
      if (timer) clearTimeout(timer);
      holdingRef.current = false;
      press.current = null;
      setLifted(false);
    };
    const lift = () => {
      timer = null;
      up = true;
      holdingRef.current = true;
      dragged.current = true;
      window.getSelection()?.removeAllRanges();
      setLifted(true);
      navigator.vibrate?.(10);
      controls.start(latest);
    };
    const move = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      latest = event;
      if (!up && Math.hypot(event.clientX - startX, event.clientY - startY) > LONG_PRESS_SLOP) end();
    };
    const finish = (event: globalThis.PointerEvent) => {
      if (event.pointerId === pointerId) end();
    };
    const cancel = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      if (up) cancelled.current = true;
      end();
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", finish, true);
    window.addEventListener("pointercancel", cancel, true);
    touched?.addEventListener("touchmove", holdStill, { passive: false });
    timer = setTimeout(lift, LONG_PRESS);
    press.current = end;
  };

  const startDrag = (event: PointerEvent) => {
    dragged.current = false;
    cancelled.current = false;
    const target = event.target as Element;
    if (event.button !== 0 || target.closest(NO_DRAG)) return;
    const onHandle = !!target.closest("[data-drag-handle]");
    if (event.pointerType === "touch" && !onHandle) return holdThenDrag(event);
    if (event.pointerType === "touch") {
      holdingRef.current = true;
      setLifted(true);
    }
    controls.start(event);
  };

  const handle = (
    <button
      type="button"
      data-drag-handle=""
      aria-label={`Reorder ${label}. Use the up and down arrow keys to move it.`}
      title="Drag to reorder"
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault();
          onKeyMove(event.key === "ArrowUp" ? -1 : 1);
        }
      }}
      style={{ touchAction: "none" }}
      className="rf-btn rf-btn-ghost size-11 shrink-0 cursor-grab px-0 active:cursor-grabbing"
    >
      <GripIcon />
    </button>
  );

  return (
    <Reorder.Item
      as="li"
      value={value}
      variants={ROW}
      initial="hidden"
      animate={lifted ? "held" : "visible"}
      exit="leave"
      dragListener={false}
      dragControls={controls}
      onPointerDown={startDrag}
      onContextMenu={(event) => {
        if (press.current) event.preventDefault();
      }}
      onDragStart={() => (dragged.current = true)}
      onDragEnd={() => {
        holdingRef.current = false;
        setLifted(false);
        if (!cancelled.current) return onDrop();
        cancelled.current = false;
        onCancel();
      }}
      onClickCapture={(event) => {
        // A drop is not a click: don't open the row you just let go of.
        if (!dragged.current) return;
        dragged.current = false;
        event.stopPropagation();
        event.preventDefault();
      }}
      transition={reduce ? { duration: 0 } : { ...spring, delay }}
      whileDrag={{ scale: 1.02, zIndex: 10, boxShadow: "var(--shadow-card)" }}
      className="relative rounded-card select-none [-webkit-touch-callout:none] [&_:is(input,textarea)]:select-text"
    >
      {children(handle)}
    </Reorder.Item>
  );
}
