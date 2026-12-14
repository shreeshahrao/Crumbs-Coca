# SketchXFlow pages — links and layout fixed locally

The 14 main pages of SketchXFlow project `a59e2357` (Crumb & Cocoa), downloaded with the SketchXFlow
MCP `get_code` tool and fixed here, because SketchXFlow's own edit tool refuses pages this large.

- `original/` — the pages exactly as SketchXFlow returned them (8 customer + 6 admin).
- `fixed/` — the same pages with links and layout fixed.
- `fix.cjs` — the script that turns `original/` into `fixed/`. Re-run with `node fix.cjs`
  (uses the Playwright Chromium already installed on this machine).

## What the fix does

1. **Links.** Nav items, logo, cart and chat icons, "Order Now", "Add to Cart", "Proceed to payment",
   "Pay", WhatsApp buttons, the admin sidebars and step trackers become real `<a href>` links to the
   project's page slugs (`02-menu`, `04-cart`, `02-admin-dashboard`, …) or to sections on the same page.
   Option chips (size, egg/eggless, filters, slots) are left as designed. "Settings" has no page, so it
   stays unlinked; the order-progress steps on Order Details are a status display, not navigation.
2. **768–1439 px layout.** Sections were drawn at fixed widths (up to 1440 px) and got cut off on
   tablets and laptops. Below 1440 px elements now shrink to fit, rows wrap, fixed heights become
   minimums, and SketchXFlow's own phone rules are reused for tablets. Wide admin tables scroll sideways.
3. **Desktop (1440 px) is unchanged.** 12 of 14 pages are pixel-identical to the original; the other
   two differ only in anti-aliasing.
4. **Two misplaced forms** (order-inquiry forms the AI placed off-screen on Home and Menu) stay hidden at
   every width, as they were at desktop.

## Not changed

Content (prices, photos, US data on admin screens, sample phone numbers) — see the audit PDFs.
These files are not uploaded back to SketchXFlow: its MCP tools have no way to replace a page's HTML.
The live website is the rebuilt site in the repo root.
