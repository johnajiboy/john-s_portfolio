"use client";

import { MotionConfig, Reorder, useDragControls } from "motion/react";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type Item = { key: string; name: string };
type Props<T extends Item> = {
  items: T[];
  onChange: (items: T[]) => void;
  /** Called when a move is finished: a drop, or an arrow key. */
  onMoved?: (items: T[]) => void;
  label: string;
  children: (item: T, handle: ReactNode) => ReactNode;
};

/** A ruled list whose rows can be dragged by their handle, or moved with the arrow keys while the handle has focus. */
export function Sortable<T extends Item>({ items, onChange, onMoved, label, children }: Props<T>) {
  const [said, setSaid] = useState("");
  const latest = useRef(items);
  const change = (next: T[]) => {
    latest.current = next;
    onChange(next);
  };

  const step = (item: T, by: 1 | -1) => {
    const from = items.findIndex((i) => i.key === item.key);
    const to = from + by;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
    onMoved?.(next);
    setSaid(`${item.name || "Row"} moved to ${to + 1} of ${items.length}`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Reorder.Group
        as="ul"
        axis="y"
        aria-label={label}
        values={items.map((i) => i.key)}
        onReorder={(keys: string[]) => change(keys.map((k) => items.find((i) => i.key === k)!))}
        className="ad-list"
      >
        {items.map((item) => (
          <SortableRow key={item.key} item={item} onStep={(by) => step(item, by)} onDrop={() => onMoved?.(latest.current)}>
            {(handle) => children(item, handle)}
          </SortableRow>
        ))}
      </Reorder.Group>
      <p role="status" className="sr-only">
        {said}
      </p>
    </MotionConfig>
  );
}

type RowProps = { item: Item; onStep: (by: 1 | -1) => void; onDrop: () => void; children: (handle: ReactNode) => ReactNode };

function SortableRow({ item, onStep, onDrop, children }: RowProps) {
  const controls = useDragControls();
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    onStep(e.key === "ArrowUp" ? -1 : 1);
  };
  return (
    <Reorder.Item
      as="li"
      value={item.key}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      transition={{ type: "spring", stiffness: 500, damping: 44 }}
      className="ad-item"
    >
      {children(
        <button
          type="button"
          aria-label={`Move ${item.name || "row"}. Drag, or use the up and down arrow keys.`}
          onPointerDown={(e) => controls.start(e)}
          onKeyDown={onKeyDown}
          className="ad-handle"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path d="M2.5 6h11M2.5 10h11" />
          </svg>
        </button>,
      )}
    </Reorder.Item>
  );
}
