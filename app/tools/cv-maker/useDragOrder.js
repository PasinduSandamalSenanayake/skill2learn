import { useEffect, useRef } from 'react';

const START = 6; // how far the pointer moves before a press becomes a drag
const EDGE = 110; // how near the top or bottom of the screen the page starts to scroll
const clamp = (value, low, high) => Math.min(Math.max(value, low), high);

/**
 * Drag and drop for the cards in `box`, each marked with data-part.
 * A mouse can drag a card by its whole heading. Touch uses the .part-grip, so
 * that swiping over a heading still scrolls the page.
 * Returns an onPointerDown handler; calls onMove(from, to) when a card is dropped.
 */
export function useDragOrder(box, onMove) {
  const move = useRef(onMove);
  const stop = useRef(null);
  useEffect(() => { move.current = onMove; });
  useEffect(() => () => stop.current?.(), []);

  return function onPointerDown(down) {
    if (down.button !== 0 || !down.isPrimary) return;
    const grip = down.target.closest('.part-grip');
    const handle = grip || (down.pointerType === 'mouse' && down.target.closest('summary'));
    const card = handle && handle.closest('[data-part]');
    if (!card) return;

    const { pointerId, clientY: startY } = down;
    let y = startY;
    let drag = null;
    let frame = 0;

    function begin() {
      const grab = startY - card.getBoundingClientRect().top;
      box.current.dataset.sorting = ''; // folds every card down to its heading
      card.dataset.dragging = '';
      window.scrollBy(0, card.getBoundingClientRect().top + grab - startY); // stay under the pointer
      const cards = [...box.current.querySelectorAll('[data-part]')];
      const spots = cards.map((item) => {
        const { top, height } = item.getBoundingClientRect();
        return { top: top + window.scrollY, height };
      });
      const from = cards.indexOf(card);
      drag = { cards, spots, from, to: from, grab, gap: spots[1].top - spots[0].top - spots[0].height };
      frame = requestAnimationFrame(tick);
    }

    /** Put the card at the pointer and slide the others out of its way. */
    function place() {
      const { cards, spots, from, grab, gap } = drag;
      const own = spots[from];
      const last = spots[spots.length - 1];
      const top = clamp(y + window.scrollY - grab, spots[0].top, last.top + last.height - own.height);
      const middle = (spot) => spot.top + spot.height / 2;
      let to = from;
      while (to > 0 && top < middle(spots[to - 1])) to--;
      while (to < spots.length - 1 && top + own.height > middle(spots[to + 1])) to++;
      drag.to = to;
      cards.forEach((item, i) => {
        let shift = 0;
        if (i === from) shift = top - own.top;
        else if (i > from && i <= to) shift = -(own.height + gap);
        else if (i < from && i >= to) shift = own.height + gap;
        item.style.transform = shift ? `translateY(${shift}px)` : '';
      });
    }

    /** Scroll the page while the card is held near the top or bottom of the screen. */
    function tick() {
      const { spots } = drag;
      const last = spots[spots.length - 1];
      const above = EDGE - y;
      const below = y - (window.innerHeight - EDGE);
      if (above > 0 && spots[0].top - window.scrollY < EDGE) window.scrollBy(0, -clamp(above / 5, 2, 16));
      else if (below > 0 && last.top + last.height - window.scrollY > window.innerHeight - EDGE) window.scrollBy(0, clamp(below / 5, 2, 16));
      place();
      frame = requestAnimationFrame(tick);
    }

    function end(dropped) {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('keydown', onKeyDown, true);
      cancelAnimationFrame(frame);
      stop.current = null;
      if (!drag) return;
      const { cards, from, to } = drag;
      const seen = card.getBoundingClientRect().top;
      for (const item of cards) item.style.transform = '';
      delete card.dataset.dragging;
      delete box.current.dataset.sorting;
      if (dropped && to !== from) move.current(from, to);
      window.scrollBy(0, card.getBoundingClientRect().top - seen); // leave it where it was dropped
      if (grip) grip.focus({ preventScroll: true });
    }

    /** Letting go of the mouse also clicks the heading, which would open or close the card. */
    function skipClick() {
      const skip = (event) => { event.preventDefault(); event.stopPropagation(); };
      window.addEventListener('click', skip, true);
      setTimeout(() => window.removeEventListener('click', skip, true));
    }

    function onPointerMove(event) {
      if (event.pointerId !== pointerId) return;
      if (!event.buttons) { end(false); return; } // let go outside the window
      y = event.clientY;
      if (!drag && Math.abs(y - startY) >= START) begin();
      if (drag) place();
    }
    function onPointerUp(event) {
      if (event.pointerId !== pointerId) return;
      if (drag) skipClick();
      end(true);
    }
    function onCancel(event) {
      if (event.pointerId === pointerId) end(false);
    }
    function onKeyDown(event) {
      if (event.key !== 'Escape' || !drag) return;
      event.preventDefault();
      end(false);
      window.addEventListener('pointerup', skipClick, { once: true });
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('keydown', onKeyDown, true);
    stop.current = () => end(false);
  };
}
