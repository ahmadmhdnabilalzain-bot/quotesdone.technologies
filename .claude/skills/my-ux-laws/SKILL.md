---
name: "my-ux-laws"
description: "Owner's UX laws and UI guidelines: 19 laws (Hick, Fitts, Jakob, Gestalt and others), Nielsen's heuristics, state coverage, forms, responsive and input rules, platform guidelines and the evidence required before a UI counts as done. Use whenever designing, building or reviewing any user interface, page, form, flow, dashboard, email or app screen."
---

# UX laws and UI guidelines: apply silently whenever you design, build or review a user interface (not a lesson; mention only what changes a decision)

How to use: before and after any UI work (pages, forms, flows, navigation, dashboards, emails, app screens), check the design against the laws and guidelines below and fix violations. Each law is a heuristic, not a command: accessibility, the project's existing design system and my explicit direction win over a law; when two laws conflict, say which you chose and why. Verify on the rendered result (screenshot at phone and desktop widths), not only in code.

## Choices, effort and speed
1. **Hick's law** - decision time grows with the number and complexity of choices. Cap visible options, group them, reveal advanced ones progressively, and highlight a recommended default.
2. **Fitts's law** - time to hit a target depends on its distance and size. Make primary targets large (touch targets at least 44x44 px, 24x24 CSS px at the very minimum), keep them away from tiny neighbours, and put frequent actions within easy reach (screen edges and corners, thumb zone on phones).
3. **Minimize target distance** - keep a control close to the thing it acts on and to where the user's attention or pointer already is (inline actions, contextual menus, confirm buttons beside the input). Do not make people travel across the screen between a step and its action.
4. **Doherty threshold** - respond within about 400 ms or show progress. Use instant feedback, skeleton screens and optimistic updates; never leave a click without a visible reaction.
5. **Parkinson's law** - a task expands to fill the time given. Shorten forms, pre-fill and auto-detect what you can, and set sensible defaults and deadlines so tasks finish fast.
6. **Pareto principle** - roughly 80 percent of use comes from 20 percent of features. Put the few most-used actions first and prominent; demote the rest.

## Familiarity and simplicity
7. **Jakob's law** - people expect your product to work like the ones they already use. Follow platform and web conventions (logo top-left links home, cart top-right, standard icons and gestures); innovate only where it pays.
8. **Tesler's law** - complexity cannot be removed, only moved. Absorb it in the system (smart defaults, inference, auto-formatting) instead of pushing it onto the user.
9. **Postel's law** - be liberal in what you accept, conservative in what you send. Accept messy input (spaces, dashes, case, date and phone formats), normalize it, give precise error messages, and output clean consistent data.
10. **Occam's razor** - among equal solutions pick the one with the fewest elements and assumptions. Remove any element, field or step that does not earn its place.
11. **Law of Pragnanz** - people read the simplest form they can. Use simple shapes, clear hierarchy and plain layouts; avoid ambiguous visuals.

## Memory and attention
12. **Miller's law** - working memory holds only a handful of items (the "7 plus or minus 2" is a rough guide, not a rule). Chunk long content, do not make users remember across screens, show information where it is needed.
13. **Serial position effect** - people remember the first and last items best. Put the most important items at the start and end of lists, menus and tab bars.
14. **Von Restorff effect** - the item that differs is remembered. Make one thing per view visually distinct (the primary action); if everything is emphasized, nothing is.
15. **Peak-end rule** - experiences are judged by their most intense moment and their ending. Invest polish in the key moment and in the completion, confirmation and error screens.
16. **Zeigarnik effect** - unfinished tasks stay in mind. Use progress indicators, saved drafts, "resume where you left off" and clear next steps.

## Grouping and perception (Gestalt)
17. **Law of proximity** - things placed close are seen as related. Group related items with spacing first; use consistent gaps so spacing alone communicates the structure.
18. **Law of similarity** - things that look alike are seen as related. Same function, same styling; different function, visibly different.
19. **Law of uniform connectedness** - items joined by lines, borders, shared backgrounds or containers are seen as one group. Use cards, dividers and connectors deliberately, not decoratively.

# --- UI guidelines (apply with the laws above) ---

## Nielsen's 10 usability heuristics (review checks)
1. **Visible system status** - always show what is happening (loading, saving, progress, success) in time.
2. **Match the real world** - use the user's words and familiar concepts, not internal jargon or database terms.
3. **User control and freedom** - clear undo, cancel, back and exit; never trap people in a flow.
4. **Consistency and standards** - same thing, same label, same place; follow platform conventions.
5. **Error prevention** - prevent the mistake (constraints, sensible defaults, confirmation for destructive actions) before writing an error message.
6. **Recognition over recall** - show options, recent items and hints instead of making people remember.
7. **Flexibility and efficiency** - shortcuts, search and bulk actions for experts without hiding the basics from novices.
8. **Minimalist design** - every extra element competes with the important ones; remove what does not help the task.
9. **Help with errors** - say what went wrong in plain language, why, and the exact fix; keep the user's work.
10. **Help and documentation** - contextual hints and short searchable help, only where the interface cannot explain itself.

## State coverage (every screen and component, before it counts as done)
Loading (skeleton or spinner with a timeout path), empty (first use and no results are different: say what to do next), error (specific, with retry), partial data, success confirmation, disabled (say why), offline or slow connection, long or missing content (overflow, truncation, very long names, no image), permission denied, and expired session.

## Forms
Visible labels (a placeholder is not a label); the error next to its field, in plain words with the fix, and keep everything the user typed; validate after the user leaves a field, not on every keystroke; correct input types, `inputmode` and `autocomplete` values; one column; mark the exception (optional or required), not both; buttons named for the action ("Create account"), disabled while submitting to prevent double-submit; allow paste and show/hide password; never wipe a form on error.

## Responsive, input and motion
Check at about 320, 375, 768, 1024 and 1440 px: no horizontal scroll (content reflows at 320 CSS px and at 400 percent zoom), text resizes to 200 percent without loss. Everything works by keyboard with a visible focus indicator that is not hidden behind sticky bars; touch has no hover-only controls; respect safe areas and `prefers-reduced-motion`; check light and dark themes.

## Platform guidelines (check the current official page before quoting a number)
Web: WCAG 2.2 AA (w3.org/TR/WCAG22; target size minimum 24 by 24 CSS px, stricter 44 by 44 at AAA). iOS: Apple Human Interface Guidelines (developer.apple.com/design/human-interface-guidelines; a button needs a hit region of at least 44 by 44 pt). Android: Material Design 3 (m3.material.io) and Android's accessibility guidance (touch targets of at least 48 dp). Use native components and conventions of the platform before custom ones.

## Evidence before saying a UI is done
Screenshots at phone, tablet and desktop widths in light and dark; an automated accessibility run (`npx @axe-core/cli <url>`, plus Lighthouse); a keyboard-only walk through the main flow; 200 percent zoom; reduced motion on. Say what you checked and what you could not.

Note: the source list had 20 items; item 17 was unreadable and appeared as a second "Postel's law". Add it here when known.
