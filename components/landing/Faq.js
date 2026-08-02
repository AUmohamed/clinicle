'use client';

import { useId, useRef, useState } from 'react';

import { FAQS } from './data';

/**
 * The mockup used a div with an onClick and a max-height transition. This is
 * a real disclosure: a <button> with aria-expanded and aria-controls, so it
 * is reachable by keyboard and announced correctly.
 *
 * Height is animated with a grid-rows trick rather than a guessed max-height
 * — the mockup's fixed 220px would clip the longer answers on a narrow
 * screen, and animating to a wrong number is how accordions end up jumping.
 */
export default function Faq() {
  const [open, setOpen] = useState(0);
  const baseId = useId();
  const itemsRef = useRef([]);

  // Roving arrow-key navigation between the questions, which is what a
  // keyboard user expects from a stack of disclosures.
  function onKeyDown(event, index) {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + FAQS.length) % FAQS.length;
    itemsRef.current[next]?.focus();
  }

  return (
    <div className="flex flex-col gap-2.5">
      {FAQS.map((faq, index) => {
        const isOpen = open === index;
        const panelId = `${baseId}-panel-${index}`;
        const buttonId = `${baseId}-button-${index}`;

        return (
          <div
            key={faq.q}
            data-lp-rise
            className="overflow-hidden rounded-[18px] border border-line-soft bg-surface transition-colors duration-200 hover:border-lp-line"
          >
            <h3>
              <button
                type="button"
                id={buttonId}
                ref={(node) => {
                  itemsRef.current[index] = node;
                }}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : index)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className="flex w-full items-center gap-4 px-5 py-4 text-start transition-colors duration-200 hover:bg-lp-surface-soft sm:px-6"
              >
                <span className="flex-1 text-[14.5px] font-medium text-ink">
                  {faq.q}
                </span>
                <span
                  aria-hidden="true"
                  className={`flex size-6 shrink-0 items-center justify-center rounded-lg bg-lp-tint text-[15px] leading-none text-brand transition-transform duration-[280ms] ease-[var(--ease-out-quart)] ${
                    isOpen ? 'rotate-45' : ''
                  }`}
                >
                  +
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              // grid-template-rows 0fr → 1fr animates to the content's real
              // height, whatever that turns out to be at this width.
              className={`grid transition-[grid-template-rows] duration-[280ms] ease-[var(--ease-out-quart)] ${
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 pe-14 text-[13.5px] leading-[1.68] text-lp-body sm:px-6 sm:pe-16">
                  {faq.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
