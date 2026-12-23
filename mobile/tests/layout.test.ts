import { test } from "node:test";
import assert from "node:assert/strict";
import { boardColumns, BOARD_ROWS } from "../src/game/grid";
import { arc, collectionSources } from "../src/ui/flightPath";
import {
  centeredHitRect,
  cityNavigationHeight,
  pageMetrics,
  cellCenter,
  ticketSlot,
  orderStrip,
  orderSlot,
  producerSlot,
  requirementSlot,
  fitReferenceBoard,
  fitSquareBoard,
  routeSections,
} from "../src/ui/layout";
test("Board layouts keep every cell, order, producer and navigation button inside the safe viewport", () => {
  const devices = [
    [320, 568, 20, 0, 2],
    [375, 667, 20, 0, 2],
    [375, 812, 44, 34, 3],
    [390, 844, 59, 34, 3],
    [402, 874, 62, 34, 3],
    [430, 932, 62, 34, 3],
    [440, 956, 62, 34, 3],
  ] as const;
  for (const [width, height, top, bottom, scale] of devices) {
    const page = pageMetrics(width, height, top, bottom, true);
    assert.ok(page.panelTop > top && page.footerBottom >= bottom);
    assert.ok(page.panelBottom > page.footerBottom + cityNavigationHeight);
    assert.ok(height - page.panelTop - page.panelBottom - 69 > 300);
    assert.ok(page.contentWidth <= width - 2 * 38 * page.scale);
    assert.ok(pageMetrics(width, height, top, bottom, false).panelBottom < page.panelBottom);
    for (const id of [
      "city1",
      "city2",
      "city3",
      "city4",
      "city5",
      "city6",
      "city7",
      "city8",
      "city9",
      "city17",
    ]) {
      const layout = fitReferenceBoard(width, height, top, bottom, scale, id);
      assert.deepEqual(layout, fitReferenceBoard(width, height, top, bottom, scale, "city6"), id);
      const { rail, boardLeft, boardWidth, boardTop, cellHeight, cellWidth, columns } = layout;
      assert.equal(columns, boardColumns(id));
      assert.equal(columns * BOARD_ROWS, 48);
      assert.ok(boardWidth > width * (layout.workbench ? 0.86 : 0.88));
      assert.ok(Math.abs(boardLeft * 2 + boardWidth - width) < 1);
      assert.equal(Math.round(cellHeight * scale), cellHeight * scale);
      assert.equal(Math.round(cellWidth * scale), cellWidth * scale);
      assert.ok(layout.titleTop > top + width * (layout.workbench ? 0.08 : 0.135));
      assert.ok(layout.titleTop + layout.titleHeight <= rail.top);
      assert.ok(rail.top + rail.height < boardTop);
      assert.ok(boardTop + BOARD_ROWS * cellHeight < layout.shelfTop);
      assert.ok(layout.shelfTop + layout.shelfHeight < layout.masteryTop);
      if (layout.workbench) assert.equal(layout.masteryTop, layout.navTop);
      else assert.ok(layout.masteryTop + layout.masteryHeight < layout.navTop);
      assert.ok(layout.navTop + layout.navHeight <= height - bottom);
      for (const count of [1, 2, 3]) {
        const start = orderSlot(layout, 0, count);
        const end = orderSlot(layout, count - 1, count);
        assert.ok(Math.abs(start.left + end.left + end.width - rail.width) < 0.01);
      }
      for (const count of [1, 2, 3, 4]) {
        const { width } = orderSlot(layout, 0, 3);
        const slots = Array.from({ length: count }, (_, index) =>
          requirementSlot(width, rail.height, index, count),
        );
        for (const [i, slot] of slots.entries()) {
          assert.ok(slot.icon > 0 && slot.left + slot.width <= width * 0.61);
          assert.ok(slot.top + slot.height < rail.height * 0.7);
          for (const other of slots.slice(i + 1)) {
            assert.ok(
              slot.left + slot.width <= other.left + 0.001 || slot.top + slot.height <= other.top + 0.001,
            );
          }
        }
      }
      for (let i = 0; i < 5; i++) {
        const p = producerSlot(layout, i, 5);
        if (layout.workbench) {
          const inset = Math.round(width * 0.015) - 1 - Math.round(5 * width / 1206 * scale) / scale;
          const unit = (width - 2 * inset) / 5;
          assert.equal(p.left, inset + i * unit);
          assert.equal(p.width, unit);
          assert.equal(p.top, layout.shelfTop);
        }
        assert.ok(p.width >= 44 && p.height >= 44 && p.left >= 0 && p.left + p.width <= width);
      }
    }
  }
});
test("all ten towns use the approved Karbasan board, rail and producer geometry", () => {
  const base = fitReferenceBoard(402, 874, 62, 34, 3, "city6");
  assert.deepEqual([base.boardLeft, base.boardTop, base.cellWidth * 3, base.cellHeight * 3], [17, 700 / 3, 184, 170]);
  for (const city of ["city1", "city2", "city3", "city4", "city5", "city17", "city7", "city8", "city9"]) {
    const layout = fitReferenceBoard(402, 874, 62, 34, 3, city);
    assert.deepEqual(layout, base, city);
    assert.equal(layout.workbench, true);
  }
});
test("only consumed tiles fly, even with spare copies or inactive saved rows", () => {
  const layout = fitReferenceBoard(402, 874, 62, 34, 3, "city6");
  const before = Array.from({ length: 54 }, (_, i) => ({ id: String(i), item: "item1" }));
  const after = before.map((tile, i) => ([2, 47, 51].includes(i) ? null : tile));
  const sources = collectionSources(before, after, layout);
  assert.deepEqual(
    sources.map((s) => s.tile.id),
    ["2", "47"],
  );
  for (const { x, y, tile } of sources) assert.deepEqual({ x, y }, cellCenter(layout, Number(tile.id)));
  assert.equal(collectionSources(before, before, layout).length, 0);
  for (const dx of [-137, 0, 140]) {
    assert.equal(Math.abs(arc(dx, -360, 0).x), 0);
    assert.deepEqual(arc(dx, -360, 1), { x: dx, y: -360 });
    assert.ok(arc(dx, -360, 0.5).y < -180);
  }
});
test("touch targets expand without moving the painted center at supported widths", () => {
  for (const width of [320, 402, 430]) {
    const scale = width / 1206;
    const face = [100, 200, 72, 72] as const;
    const hit = centeredHitRect(face, scale);
    assert.ok(hit[2] * scale >= 44);
    assert.ok(hit[3] * scale >= 44);
    assert.equal(hit[0] + hit[2] / 2, face[0] + face[2] / 2);
    assert.equal(hit[1] + hit[3] / 2, face[1] + face[3] / 2);
    const large = [90, 200, 1026, 220] as const;
    assert.deepEqual(centeredHitRect(large, scale), large);
  }
});
test("square board uses one physical-pixel pitch and leaves controls outside all 54 cells", () => {
  for (const [width, height, top, bottom] of [
    [402, 874, 62, 34],
    [390, 844, 59, 34],
    [375, 812, 59, 34],
    [430, 932, 62, 34],
  ]) {
    const l = fitSquareBoard(width!, height!, top!, bottom!, 3);
    assert.ok(l.cell >= 44);
    assert.equal(Math.round(l.cell * 3), l.cell * 3);
    assert.ok(l.boardWidth <= width! - 16);
    assert.ok(l.boardTop >= top! + (176 * width!) / 390 - 0.5);
    assert.ok(l.boardTop + l.cell * 9 + 2 * l.frameInset < l.navTop);
  }
});

test("200 achievements extend one city route without shrinking or losing any nodes", () => {
  const nodes = Array.from({ length: 200 }, (_, i) => ({
    id: "a" + i,
    city_id: "city1",
  }));
  const sections = routeSections([{ city_id: "city1" }, { city_id: "city2" }], nodes);
  assert.equal(sections.length, 51);
  assert.ok(sections.every((s) => s.nodes.length <= 4));
  assert.deepEqual(
    sections.flatMap((s) => s.nodes).map((a) => a.id),
    nodes.map((a) => a.id),
  );
  assert.equal(sections.filter((s) => s.first).length, 2);
  assert.equal(sections.at(-1)!.region, 1);
});

test("approved iPhone 16 Pro workbench maps every center and ticket flight to physical pixels", () => {
  const l = fitReferenceBoard(402, 874, 62, 34, 3, "city6");
  const px = (p: number) => Math.round(p * 3);
  assert.deepEqual([l.boardLeft, l.boardTop, l.cellWidth, l.cellHeight].map(px), [51, 700, 184, 170]);
  for (let i = 0; i < 48; i++) {
    const center = cellCenter(l, i);
    assert.deepEqual([px(center.x), px(center.y)], [143 + 184 * (i % 6), 785 + 170 * Math.floor(i / 6)]);
  }
  assert.equal(l.rail.width, l.width);
  const counts = [2, 1, 3, 4, 1];
  const { slots, offsets } = orderStrip(l, counts);
  const visibleLeft = l.boardLeft - l.cellWidth * 35 / 176;
  const producer = producerSlot(l, 0, 5);
  const paintedLeft = producer.left + producer.width * (39 * 1.28 / 308 - 0.14);
  assert.ok(Math.abs(visibleLeft - slots[0]!.left) < 0.5);
  assert.ok(Math.abs(paintedLeft - slots[0]!.left) < 0.5);
  assert.ok(l.cellHeight / l.cellWidth > 0.92);
  assert.deepEqual(slots.map((s) => Math.round(s.width * 3)), [380, 304, 456, 532, 304]);
  assert.equal(offsets.length, 3);
  for (const [i, offset] of offsets.entries()) {
    const slot = slots[i + 2]!;
    assert.ok(Math.abs(slot.left - offset + slot.width + slots[0]!.left - l.width) < 0.01);
  }
  for (const [index, count] of counts.entries()) {
    const width = slots[index]!.width;
    for (let i = 0; i < count; i++) {
      const p = ticketSlot(width, l.rail.height, i, count);
      assert.ok(p.x - p.width / 2 >= 2 && p.x + p.width / 2 <= width - 2);
      assert.ok(p.y - p.height / 2 > 0 && p.y + p.height / 2 < l.rail.height);
    }
  }
});

test("short order strips center their contents and every additional ticket scrolls fully into reach", () => {
  for (const screen of [320, 375, 402, 430]) {
    const layout = fitReferenceBoard(screen, 812, 44, 34, 3, "city6");
    for (const counts of [[], [1], [1, 3], [1, 1, 1], [3, 3, 2, 4, 1, 2], [1, 1, 1, 4, 1]]) {
      const { slots, offsets } = orderStrip(layout, counts);
      assert.equal(offsets.length, Math.max(1, counts.length - 2));
      if (!slots.length) continue;
      const last = slots[slots.length - 1]!;
      assert.ok(Math.abs(slots[0]!.left + last.left + last.width - offsets[offsets.length - 1]! - screen) < 0.01);
      for (const [i, slot] of slots.entries()) {
        const left = slot.left - offsets[Math.max(0, i - 2)]!;
        assert.ok(left >= 0 && left + slot.width <= screen);
        assert.equal(slot.width, slots[counts.indexOf(counts[i]!)]!.width);
        if (i > 0) assert.ok(slots[i - 1]!.left + slots[i - 1]!.width < slot.left);
      }
    }
  }
});
