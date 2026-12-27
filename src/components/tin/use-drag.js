"use client";
import { useRef } from "react";

// Mouse and pen only: on touch screens a drag has to stay a scroll.
export function useDrag() {
  const drag = useRef(null);
  const offset = useRef({ x: 0, y: 0 });
  const moved = useRef(false);

  const end = (e) => {
    if (!drag.current) return;
    drag.current = null;
    e.currentTarget.removeAttribute("data-dragging");
  };

  return {
    moved,
    handlers: {
      onPointerDown(e) {
        moved.current = false;
        if (e.pointerType === "touch" || e.button !== 0) return;
        drag.current = { x: e.clientX - offset.current.x, y: e.clientY - offset.current.y, sx: e.clientX, sy: e.clientY };
      },
      onPointerMove(e) {
        const d = drag.current;
        if (!d) return;
        if (!moved.current) {
          if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5) return;
          moved.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.dataset.dragging = "true";
        }
        offset.current = { x: e.clientX - d.x, y: e.clientY - d.y };
        e.currentTarget.style.setProperty("--dx", `${offset.current.x}px`);
        e.currentTarget.style.setProperty("--dy", `${offset.current.y}px`);
      },
      onPointerUp: end,
      onPointerCancel: end,
      onPointerLeave: (e) => !moved.current && end(e),
      onDragStart: (e) => e.preventDefault(),
    },
  };
}
