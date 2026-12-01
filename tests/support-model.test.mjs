import { test } from "node:test"
import { strict as assert } from "node:assert"
import { approveDue, findSimilar, selectIdeas } from "../variants/support-1/data.js"

const idea = (id, visibility, area, status, votes, createdAt, description) => ({
  id, visibility, area, status, votes, createdAt, description,
})

test("board shows only published ideas and combines filters and sorting", () => {
  const records = [
    idea("a", "published", "reports", "review", 8, "2026-01-01", { en: "Report export", fr: "Exporter le rapport" }),
    idea("b", "published", "reports", "review", 5, "2026-02-01", "Report filter"),
    idea("c", "pending", "reports", "review", 100, "2026-03-01", "Report pending"),
    idea("d", "published", "yourdata", "released", 20, "2026-04-01", "Report export"),
  ]
  const filter = { query: "report", area: "reports", status: "review", sort: "popular", language: "en" }
  assert.deepEqual(selectIdeas(records, filter).map((record) => record.id), ["a", "b"])
  assert.deepEqual(selectIdeas(records, { ...filter, query: "exporter", language: "fr" }).map((record) => record.id), ["a"])
  assert.deepEqual(selectIdeas(records, { ...filter, sort: "newest" }).map((record) => record.id), ["b", "a"])
  assert.deepEqual(selectIdeas(records, { ...filter, status: "released" }), [])
})

test("similar ideas exclude pending and private records and respect the display language", () => {
  const records = [
    idea("a", "published", "reports", "review", 1, "2026-01-01", { en: "Export chart", fr: "Exporter graphique" }),
    idea("b", "pending", "reports", "review", 1, "2026-01-01", "Export chart"),
    idea("c", "private", "reports", "review", 1, "2026-01-01", "Export chart"),
  ]
  assert.deepEqual(findSimilar(records, "Exporter un graphique", "fr").map((record) => record.id), ["a"])
  assert.deepEqual(findSimilar(records, "un", "fr"), [])
})

test("simulated approval updates only pending ideas whose review is due", () => {
  const state = { records: [
    { id: "due", visibility: "pending", status: "received", reviewAt: 100 },
    { id: "later", visibility: "pending", status: "received", reviewAt: 101 },
    { id: "private", visibility: "private", status: "received", reviewAt: 0 },
  ] }
  approveDue(state, 100)
  assert.equal(state.records[0].visibility, "published")
  assert.equal(state.records[0].status, "review")
  assert.equal(state.records[0].updatedAt, new Date(100).toISOString())
  assert.equal(state.records[1].visibility, "pending")
  assert.equal(state.records[2].visibility, "private")
})
