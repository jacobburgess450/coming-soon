/**
 * Browser checks for the listening room (Phase 2).
 *
 *   npm run build && npm run start   (in one terminal)
 *   node tests/room-check.mjs [base-url]
 *
 * Requires Playwright (`npm i -D playwright && npx playwright install chromium`).
 * Checks hotspot alignment and click targets at several screen sizes, which
 * screens show the room, keyboard access, zoom transitions, back navigation,
 * reduced motion and touch labels. Exits non-zero on any failure.
 */
import { createRequire } from "node:module";

// require() so a globally installed Playwright is found too.
const { chromium } = createRequire(import.meta.url)("playwright");

const BASE = process.argv[2] ?? "http://localhost:3100";
const failures = [];
const check = (ok, message) => {
  console.log(`${ok ? "  ✓" : "  ✗"} ${message}`);
  if (!ok) failures.push(message);
};

const viewports = [
  { name: "laptop 1440×900", width: 1440, height: 900, room: true },
  { name: "1080p 1920×1080", width: 1920, height: 1080, room: true },
  { name: "ultrawide 2560×1080", width: 2560, height: 1080, room: true },
  { name: "small laptop 1280×720", width: 1280, height: 720, room: true },
  { name: "iPad landscape 1024×768", width: 1024, height: 768, room: true },
  { name: "tall window 1100×1000", width: 1100, height: 1000, room: true },
  { name: "phone portrait 390×844", width: 390, height: 844, room: false },
  { name: "iPad portrait 768×1024", width: 768, height: 1024, room: false },
  { name: "phone landscape 844×390", width: 844, height: 390, room: false },
];

const browser = await chromium.launch();

async function openRoom(context, path = "/") {
  const page = await context.newPage();
  await page.goto(BASE + path);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  return page;
}

// ---------------------------------------------------------------------------
console.log("\nAlignment, click targets and visibility");
for (const vp of viewports) {
  console.log(`- ${vp.name}`);
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await openRoom(context);
  const result = await page.evaluate(() => {
    const section = document.querySelector('[data-room-layout="desktop"]');
    const visible = !!section && section.getClientRects().length > 0 && getComputedStyle(section.parentElement).display !== "none";
    const indexVisible = [...document.querySelectorAll("h1")].some((h) => h.getClientRects().length > 0 && !section?.contains(h));
    const horizontalScroll = document.documentElement.scrollWidth > window.innerWidth;
    if (!visible) return { visible, indexVisible, horizontalScroll };
    const stage = section.querySelector(".will-change-transform").getBoundingClientRect();
    const links = [...section.querySelectorAll("a[data-object]")].map((a) => {
      const r = a.getBoundingClientRect();
      const style = a.style;
      return {
        id: a.dataset.object,
        rect: { x: r.x, y: r.y, w: r.width, h: r.height },
        declared: { x: parseFloat(style.left), y: parseFloat(style.top), w: parseFloat(style.width), h: parseFloat(style.height) },
      };
    });
    return { visible, indexVisible, horizontalScroll, stage: { x: stage.x, y: stage.y, w: stage.width, h: stage.height }, links };
  });

  check(result.visible === vp.room, `room ${vp.room ? "shown" : "hidden"}`);
  check(result.indexVisible === !vp.room, `section index ${vp.room ? "hidden" : "shown"}`);
  check(!result.horizontalScroll, "no horizontal scrolling");

  if (result.visible) {
    const { stage } = result;
    check(Math.abs(stage.w / stage.h - 3840 / 2160) < 0.01, `stage keeps the image's proportions (${(stage.w / stage.h).toFixed(3)})`);
    // Safe area: x 5–95%, y 10–90% of the image must be on screen.
    const safe = { left: stage.x + 0.05 * stage.w, right: stage.x + 0.95 * stage.w, top: stage.y + 0.1 * stage.h, bottom: stage.y + 0.9 * stage.h };
    check(safe.left >= -1 && safe.right <= vp.width + 1 && safe.top >= -1 && safe.bottom <= vp.height + 1, "safe area fully visible");
    check(stage.x <= 0.5 && stage.y <= 0.5 && stage.x + stage.w >= vp.width - 0.5 || stage.w < vp.width || stage.h < vp.height, "room fills the screen or is letterboxed evenly");

    for (const link of result.links) {
      const expected = {
        x: stage.x + (link.declared.x / 100) * stage.w,
        y: stage.y + (link.declared.y / 100) * stage.h,
        w: (link.declared.w / 100) * stage.w,
        h: (link.declared.h / 100) * stage.h,
      };
      const off = Math.max(
        Math.abs(expected.x - link.rect.x),
        Math.abs(expected.y - link.rect.y),
        Math.abs(expected.w - link.rect.w),
        Math.abs(expected.h - link.rect.h),
      );
      check(off < 1.5, `${link.id} aligned (off by ${off.toFixed(2)}px)`);
    }

    // Click targets: a point well inside each object must hit that object's link.
    const samples = {
      "performance-photo": [0.5, 0.5],
      "vinyl-collection": [0.5, 0.6],
      "record-player": [0.5, 0.75],
    };
    for (const link of result.links) {
      const [fx, fy] = samples[link.id];
      const x = link.rect.x + link.rect.w * fx;
      const y = link.rect.y + link.rect.h * fy;
      const hit = await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.closest("a[data-object]")?.dataset.object ?? null, [x, y]);
      check(hit === link.id, `clicking inside ${link.id} hits it (got ${hit})`);
    }
    // Empty wall between objects must not be clickable.
    const wall = { x: stage.x + 0.18 * stage.w, y: stage.y + 0.2 * stage.h }; // left of the band photo, above the shelf plant
    const wallHit = await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.closest("a[data-object]")?.dataset.object ?? null, [wall.x, wall.y]);
    check(wallHit === null, `empty wall is not clickable (got ${wallHit})`);
    // The guitar and speakers are decorative (canvas %: guitar body, speaker cones).
    for (const [name, px, py] of [["guitar", 78.5, 77], ["left speaker", 43.3, 58], ["right speaker", 65.2, 58]]) {
      const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("a")?.getAttribute("href") ?? null, [stage.x + (px / 100) * stage.w, stage.y + (py / 100) * stage.h]);
      check(hit === null, `${name} is decorative, not clickable (got ${hit})`);
    }
  }
  await context.close();
}

// ---------------------------------------------------------------------------
console.log("\nLabels");
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await openRoom(context);
  const labels = await page.evaluate(() =>
    [...document.querySelectorAll('[data-room-layout="desktop"] [data-label]')].map((label) => {
      const id = label.dataset.label;
      const link = document.querySelector(`[data-room-layout="desktop"] a[data-object="${id}"]`).getBoundingClientRect();
      const box = label.getBoundingClientRect();
      return {
        id,
        opacity: Number(getComputedStyle(label).opacity),
        dx: Math.abs(box.x + box.width / 2 - (link.x + link.width / 2)),
        dy: Math.abs(box.y + box.height / 2 - (link.y + link.height / 2)),
      };
    }),
  );
  check(labels.length === 3, `one label per interactive object (${labels.map((l) => l.id).join(", ")})`);
  for (const label of labels) {
    check(label.opacity > 0.5, `${label.id} label visible without hovering (opacity ${label.opacity})`);
    check(label.dx < 1.5 && label.dy < 1.5, `${label.id} label centred on the object (off by ${Math.max(label.dx, label.dy).toFixed(1)}px)`);
  }
  await context.close();
}

console.log("\nHover");
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await openRoom(context);
  await page.hover('[data-object="record-player"]');
  await page.waitForTimeout(350);
  const state = await page.evaluate(() => ({
    label: getComputedStyle(document.querySelector('[data-label="record-player"]')).opacity,
    active: document.querySelector('[data-label="record-player"]').dataset.active,
    highlight: [...document.querySelectorAll('img[aria-hidden="true"]')].find((i) => i.getAttribute("src")?.includes("record-player"))?.style.opacity,
    cursor: getComputedStyle(document.querySelector('[data-object="record-player"]')).cursor,
    highlights: document.querySelectorAll('[data-room-layout="desktop"] img[aria-hidden="true"]').length,
  }));
  check(state.label === "1" && state.active === "true", "hover brings the record player label to full strength");
  check(state.highlight === "1", "hover highlights the record player");
  check(state.cursor === "pointer", "hover shows a pointer cursor");
  check(state.highlights === 3, `only interactive objects have highlights (${state.highlights})`);
  await context.close();
}

// ---------------------------------------------------------------------------
console.log("\nKeyboard");
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await openRoom(context);
  const order = [];
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    const id = await page.evaluate(() => document.activeElement?.dataset?.object ?? null);
    if (id && order.includes(id)) break; // wrapped around the page
    if (id) order.push(id);
  }
  check(
    JSON.stringify(order) === JSON.stringify(["performance-photo", "vinyl-collection", "record-player"]),
    `Tab reaches each object once, in order (${order.join(", ")})`,
  );
  await page.focus('[data-object="vinyl-collection"]');
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(300);
  const focusState = await page.evaluate(() => ({
    outline: document.querySelector('[data-outline="vinyl-collection"]')?.getAttribute("opacity"),
    label: getComputedStyle(document.querySelector('[data-label="vinyl-collection"]')).opacity,
    name: document.activeElement?.getAttribute("aria-label"),
  }));
  check(focusState.outline === "1", "keyboard focus shows an outline");
  check(focusState.label === "1", "keyboard focus shows the label");
  check(!!focusState.name, `focused object has an accessible name ("${focusState.name}")`);
  await page.keyboard.press("Enter");
  await page.waitForURL("**/projects", { timeout: 4000 }).catch(() => {});
  check(page.url().endsWith("/projects"), "Enter on the record collection opens Projects");
  await context.close();
}

// ---------------------------------------------------------------------------
console.log("\nZoom transitions and back navigation");
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await openRoom(context);
  const started = Date.now();
  await page.click('[data-object="performance-photo"]');
  await page.waitForTimeout(300);
  // Read the on-screen scale (the zoom runs as a browser animation, not an inline style).
  const midZoom = await page.evaluate(() => {
    const stage = document.querySelector('[data-room-layout="desktop"] .will-change-transform');
    return stage ? new DOMMatrix(getComputedStyle(stage).transform).a : 1;
  });
  check(midZoom > 1.1, `camera zooms toward the frame (scale ${midZoom.toFixed(2)} at 300ms)`);
  await page.waitForURL("**/about", { timeout: 4000 }).catch(() => {});
  const elapsed = Date.now() - started;
  check(page.url().endsWith("/about"), `frame opens About (${elapsed}ms)`);
  check(elapsed < 1500, "transition completes promptly");

  await page.goBack();
  await page.waitForURL(BASE + "/", { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(150);
  const returning = await page.evaluate(() => document.querySelector('[data-room-layout="desktop"] .will-change-transform')?.style.transform ?? "");
  await page.waitForTimeout(900);
  const settled = await page.evaluate(() => ({
    transform: document.querySelector('[data-room-layout="desktop"] .will-change-transform')?.style.transform ?? "",
    opacity: document.querySelector('[data-room-layout="desktop"] .room-fade')?.style.opacity,
  }));
  check(page.url() === BASE + "/", "back button returns to the room");
  check(/scale\((1\.[0-9]*[1-9]|[2-9])/.test(returning), `room zooms back out from the frame (${returning || "no transform"})`);
  check(/scale\(1\)|^none$|^$/.test(settled.transform) && settled.opacity === "1", `room settles fully visible (${settled.transform}, opacity ${settled.opacity})`);

  await page.click('[data-object="record-player"]');
  await page.waitForURL("**/projects/**", { timeout: 5000 }).catch(() => {});
  check(/\/projects\/[a-z0-9-]+$/.test(page.url()), `record player opens the featured project (${page.url().replace(BASE, "")})`);

  // Modifier-click keeps normal browser behaviour (no zoom, no navigation in this tab).
  await page.goto(BASE + "/");
  await page.waitForTimeout(800);
  const [popup] = await Promise.all([
    context.waitForEvent("page", { timeout: 3000 }).catch(() => null),
    page.click('[data-object="vinyl-collection"]', { modifiers: ["ControlOrMeta"] }),
  ]);
  await page.waitForTimeout(300);
  check(page.url() === BASE + "/", "Ctrl/Cmd-click leaves the room in place");
  check(!!popup, "Ctrl/Cmd-click opens the section in a new tab");
  await context.close();
}

// ---------------------------------------------------------------------------
console.log("\nReduced motion");
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await openRoom(context);
  await page.click('[data-object="vinyl-collection"]');
  await page.waitForTimeout(80);
  const transform = await page.evaluate(() => document.querySelector('[data-room-layout="desktop"] .will-change-transform')?.style.transform ?? "");
  check(!/scale\((?!1\))/.test(transform), `no zoom with reduced motion (${transform || "none"})`);
  await page.waitForURL("**/projects", { timeout: 3000 }).catch(() => {});
  check(page.url().endsWith("/projects"), "record collection opens Projects");
  await context.close();
}

// ---------------------------------------------------------------------------
console.log("\nTouch screens");
{
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
  const page = await openRoom(context);
  const opacities = await page.evaluate(() => [...document.querySelectorAll('[data-room-layout="desktop"] [data-label]')].map((l) => getComputedStyle(l).opacity));
  check(opacities.length === 3 && opacities.every((o) => Number(o) > 0.5), `labels visible without hover (${opacities.join(", ")})`);
  await context.close();
}

// ---------------------------------------------------------------------------
console.log("\nWithout JavaScript");
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(BASE + "/");
  const links = await page.evaluate(() => [...document.querySelectorAll('[data-room-layout="desktop"] a[data-object]')].map((a) => a.getAttribute("href")));
  check(links.includes("/about") && links.includes("/projects") && links.includes("/featured"), `room objects are plain links (${links.join(", ")})`);
  await context.close();
}

// ---------------------------------------------------------------------------
console.log("\nMerged sections");
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  for (const [from, to] of [["/experience", "/about#experience"], ["/contact", "/about#contact"]]) {
    const response = await page.goto(BASE + from);
    check(page.url() === BASE + to, `${from} redirects to ${to} (now ${page.url().replace(BASE, "")})`);
    check(response?.ok() ?? false, `${to} loads`);
  }
  const anchors = await page.evaluate(() => ({
    experience: !!document.getElementById("experience"),
    contact: !!document.getElementById("contact"),
    email: !!document.querySelector('#contact a[href^="mailto:"]'),
    copy: !![...document.querySelectorAll("#contact button")].find((b) => /copy/i.test(b.textContent)),
    education: !!document.querySelector("#experience #education"),
  }));
  check(anchors.experience && anchors.education, "About has the experience part, with education");
  check(anchors.contact && anchors.email && anchors.copy, "About has the contact part, with email and copy button");
  await page.goto(BASE + "/about");
  const nav = await page.evaluate(() => [...document.querySelectorAll('nav[aria-label="Main"] ul.md\\:flex a')].map((a) => `${a.textContent.trim()}=${a.getAttribute("href")}`));
  check(
    JSON.stringify(nav) === JSON.stringify(["Home=/", "About=/about", "Projects=/projects", "Contact=/about#contact", "Résumé=/resume"]),
    `navigation is Home · About · Projects · Contact · Résumé (${nav.join(", ")})`,
  );
  const current = await page.evaluate(() => [...document.querySelectorAll('nav[aria-label="Main"] ul.md\\:flex a[aria-current="page"]')].map((a) => a.textContent.trim()));
  check(JSON.stringify(current) === JSON.stringify(["About"]), `only About is marked current on /about (${current.join(", ")})`);
  await context.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} check(s) failed.` : "\nAll checks passed.");
process.exit(failures.length ? 1 : 0);
