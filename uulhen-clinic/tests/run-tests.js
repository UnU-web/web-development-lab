// Ажиллуулах: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import * as al from "../js/algorithms.js";
import * as v from "../js/validators.js";
import * as u from "../js/utils.js";
import * as pt from "../js/photoTools.js";
import * as ot from "../js/objectTools.js";
import { Album, FeaturedAlbum } from "../js/album.js";
import { createCounter, toggleInSet } from "../js/likes.js";
import { wrapIndex, tabIndexFromKey, filterByTab } from "../js/tabs.js";
import { stepIndex, captionText } from "../js/lightbox.js";
import { escapeHtml, debounce } from "../js/echo.js";
import * as as from "../js/async.js";
import { createMockApi } from "../js/mockApi.js";
import * as r from "../js/rules.js";

const photos = [
  { id: 1, title: "Хүлээн авах", place: "1 давхар", date: "2026-01-02", likes: 2, tags: ["lobby"] },
  { id: 2, title: "Лаборатори", place: "2 давхар", date: "2026-02-02", likes: 5, tags: ["lab"] },
];

test("Лаб 9: algorithms", () => {
  assert.equal(al.sumTo(10), 55);
  assert.equal(al.factorial(5), 120);
  assert.deepEqual([1, 2, 9, 11].map(al.isPrime), [false, true, false, true]);
  assert.deepEqual([3, 5, 15, 7].map((n) => al.fizzBuzz(n)), ["Fizz", "Buzz", "FizzBuzz", "7"]);
  assert.equal(al.countVowels("Эмнэлэг"), 3);
  assert.equal(al.isPalindrome("Level"), true);
  assert.equal(al.isPalindrome("эмч"), false);
  assert.equal(al.maxOf([-5, -2, -9]), -2);
  assert.equal(al.digitSum(1234), 10);
});

test("Лаб 9: validators", () => {
  assert.equal(v.validateName("  Бат  "), "");
  assert.ok(v.validateName("Б1"));
  assert.ok(v.validateName(" "));
  assert.equal(v.validateEmail("a@b.mn"), "");
  assert.ok(v.validateEmail("a b@c.mn"));
  assert.equal(v.validatePassword("нууцүг12"), "");
  assert.ok(v.validatePassword("12345678"));
  assert.ok(v.validateMessage("богино"));
  assert.equal(v.validatePhone("99112233"), "");
});

test("Лаб 10: utils", () => {
  assert.equal(u.clamp(15, 0, 10), 10);
  assert.equal(u.average(2, 4), 3);
  assert.equal(u.greet(), "Сайн байна уу, Зочин!");
  const c = u.makeCounter(5);
  c();
  assert.equal(c(), 7);
  assert.equal(u.applyN((x) => x * 2, 3, 1), 8);
  assert.equal(u.compose((x) => x + 1, (x) => x * 10)(2), 21);
});

test("Лаб 10: массив, объект (оролт өөрчлөгдөхгүй)", () => {
  const copy = structuredClone(photos);
  assert.equal(pt.sortByLikes(photos)[0].id, 2);
  assert.equal(pt.totalLikes(photos), 7);
  assert.equal(pt.search(photos, "  лаб ").length, 1);
  assert.equal(pt.byPlace(photos, "1 давхар").length, 1);
  assert.deepEqual(pt.allTags(photos), ["lobby", "lab"]);
  assert.equal(ot.withLike(photos[0]).likes, 3);
  assert.ok(!("id" in ot.withoutKey(photos[0], "id")));
  assert.deepEqual(Object.keys(ot.groupByPlace(photos)), ["1 давхар", "2 давхар"]);
  assert.deepEqual(photos, copy);
});

test("Лаб 10: Album", () => {
  const album = new Album(photos);
  album.photos[0].likes = 999;
  assert.equal(album.find(1).likes, 2);
  assert.equal(album.add({ title: "Шинэ" }).id, 3);
  assert.equal(album.like(3), true);
  assert.equal(album.remove(3), true);
  assert.equal(Album.from(JSON.stringify(album)).size, 2);
  assert.equal(new FeaturedAlbum(photos).featured[0], 2);
});

test("Лаб 11", () => {
  assert.equal(createCounter(1).increment(), 2);
  const set = new Set([1]);
  assert.equal(toggleInSet(set, 1).size, 0);
  assert.equal(set.size, 1);
  assert.equal(wrapIndex(-1, 3), 2);
  assert.equal(tabIndexFromKey("ArrowRight", 2, 3), 0);
  assert.equal(filterByTab(photos, "all").length, 2);
  assert.equal(stepIndex(0, -1, 5), 4);
  assert.equal(captionText(photos[0], 0, 2), "Хүлээн авах — 1 давхар (1/2)");
  assert.equal(escapeHtml("<img onerror='x'>"), "&lt;img onerror=&#39;x&#39;&gt;");
});

test("Лаб 11: debounce", async () => {
  let calls = 0;
  const f = debounce(() => calls++, 20);
  f();
  f();
  f();
  await as.sleep(50);
  assert.equal(calls, 1);
});

test("Лаб 12", async () => {
  await assert.rejects(as.withTimeout(as.sleep(50), 5), { name: "TimeoutError" });
  let tries = 0;
  assert.equal(await as.retry(async () => { if (++tries < 3) throw new Error(); return "ok"; }, 3, 1), "ok");
  const api = createMockApi((code) => ({ code }), 10);
  assert.equal((await as.checkOne("abc", { api })).status, "invalid");
  assert.equal((await as.checkOne("UH-1234", { api })).status, "ok");
  assert.equal((await as.checkOne("UH-0000", { api })).status, "error");
  assert.equal((await as.checkOne("UH-9999", { api, timeout: 20 })).status, "timeout");
  const controller = new AbortController();
  controller.abort();
  assert.equal((await as.checkOne("UH-1234", { api, signal: controller.signal })).status, "aborted");
  let active = 0;
  let peak = 0;
  const out = await as.mapLimit([1, 2, 3, 4, 5], 2, async (n) => {
    peak = Math.max(peak, ++active);
    await as.sleep(5);
    active--;
    return n * 2;
  });
  assert.deepEqual(out, [2, 4, 6, 8, 10]);
  assert.equal(peak, 2);
});

test("Эмнэлгийн дүрэм", () => {
  const now = new Date("2026-12-10T10:00:00");
  assert.equal(r.depositFor(45000), 4500);
  assert.equal(r.isRefundable("2026-12-11", "10:00", now), true);
  assert.equal(r.isRefundable("2026-12-11", "09:00", now), false);
  const doctor = { id: 1, days: [4] };
  const slots = r.slotsFor(doctor, "2026-12-10", [{ doctorId: 1, date: "2026-12-10", time: "14:00", status: "booked" }], [], now);
  assert.equal(slots.find((s) => s.time === "09:00").status, "past");
  assert.equal(slots.find((s) => s.time === "14:00").status, "taken");
  assert.equal(slots.find((s) => s.time === "15:00").status, "free");
});
