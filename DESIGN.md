# Design

## Theme

Light, single theme. Clinic reception desks sit under bright fluorescent light during daylight hours; a dark UI would be wrong for the room and wrong for the register. No dark mode for the MVP.

## Color

Strategy: **Restrained** in content, **Committed** in the sidebar. The teal carries identity through one saturated navigation rail; the working surface stays near-white so appointment state colours are the only chroma competing for attention.

```
brand            #0F7C74   primary actions, current selection
brand-strong     #0B5F59   hover
brand-deep       #0B4A46   sidebar base
brand-lift       #35AC9D   sidebar gradient end
canvas           #E9F5F2   app background
surface          #FFFFFF   cards, panels
surface-sunk     #F6FBFA   inset rows, read-only fields
ink              #123F3A   body text
muted            #4E706B   secondary text (4.5:1 on white)
faint            #6E8C88   labels only, never body copy
line             #E3F0ED   borders
line-soft        #EAF4F2   internal dividers
```

State vocabulary — every one carries a text label as well as colour:

```
booked      #0F7C74 on #E7F1EF
completed   #6E8C88 on #EAF4F2
cancelled   #9E3E34 on #FAEBE8
free slot   #B4791A on #FAF3E4
```

## Typography

One family per script. **Poppins** for Latin (inherited from the mockup — geometric, slightly warm, holds up at 11px). **IBM Plex Sans Arabic** for Arabic, swapped by locale rather than stacked, because Poppins has no Arabic coverage and would fall back silently.

Fixed rem scale, ratio ~1.15. No fluid clamp — staff view at consistent DPI.

```
11px  labels, table headers
12px  secondary text
13px  body, form fields
15px  card titles
20px  page title
27px  metric values
```

All numerals `font-variant-numeric: tabular-nums`. Times, counts, and dates must not jitter between rows.

## Layout

App shell: fixed navigation rail (232px), sticky topbar (68px), scrolling content. Rail collapses to icons under 1100px, drawer under 780px.

Radii: 22px cards, 12px controls, 11px chips. Shadow is a single token — `0 3px 14px rgba(15,124,116,.06)`. Cards never nest.

**Every directional utility is logical.** `ps-*`/`pe-*`, `ms-*`/`me-*`, `start-*`/`end-*`, `border-s`/`border-e`. No `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right` anywhere in the codebase — Arabic mirrors the entire shell.

## Motion

150–220ms, `ease-out-quart`. Motion marks state change only: drawer slide, toast rise, row hover. No page-load choreography. Every transition has a `prefers-reduced-motion` crossfade.

## Components

Buttons: one shape (12px radius), three ranks — solid brand, outline, ghost. Every interactive element ships default / hover / focus-visible / active / disabled.

Empty states teach: an empty day says which day and offers the date picker, not "no data".
