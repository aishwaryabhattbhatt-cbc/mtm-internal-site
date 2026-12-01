const storageKey = "mtm-support-1-v1"

const initialState = {
  records: [
    { id: "IDEA-101", kind: "improvement", area: "reports", description: { en: "Show publication dates in report search results", fr: "Afficher les dates de publication dans les résultats de recherche de rapports" }, status: "review", createdAt: "2026-10-12T12:00:00Z", votes: 24, voted: false, comments: [{ author: "member", text: { en: "This would make recent research easier to find.", fr: "Cela faciliterait la recherche de publications récentes." } }], visibility: "published", mine: false },
    { id: "IDEA-102", kind: "feature", area: "forecasting", description: { en: "Export a selected chart as an image", fr: "Exporter un graphique sélectionné en image" }, status: "progress", createdAt: "2026-11-02T12:00:00Z", votes: 17, voted: false, comments: [], visibility: "published", mine: false },
    { id: "IDEA-103", kind: "improvement", area: "yourdata", description: { en: "Find saved data using tags", fr: "Trouver les données enregistrées à l'aide de mots-clés" }, status: "released", createdAt: "2026-11-15T12:00:00Z", votes: 12, voted: false, comments: [], visibility: "published", mine: false },
  ],
}

export function loadState() {
  const saved = localStorage.getItem(storageKey)
  if (!saved) return structuredClone(initialState)
  const state = JSON.parse(saved)
  if (!state || !Array.isArray(state.records)) throw new Error("Invalid saved feedback data")
  return state
}

export function saveState(state) {
  localStorage.setItem(storageKey, JSON.stringify(state))
}

export function newId() {
  return `FB-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function localText(value, language) {
  return typeof value === "string" ? value : value[language]
}

export function approveDue(state, now) {
  state.records.filter((record) => record.visibility === "pending" && record.reviewAt <= now).forEach((record) => {
    record.visibility = "published"
    record.status = "review"
    record.updatedAt = new Date(now).toISOString()
  })
}

export function selectIdeas(records, { query, area, status, sort, language }) {
  const search = query.trim().toLocaleLowerCase()
  return records.filter((record) => record.visibility === "published" &&
    localText(record.description, language).toLocaleLowerCase().includes(search) &&
    (area === "allAreas" || record.area === area) && (status === "allStatuses" || record.status === status))
    .sort((a, b) => sort === "popular" ? b.votes - a.votes || Date.parse(b.createdAt) - Date.parse(a.createdAt) : Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

export function findSimilar(records, description, language) {
  const words = description.toLocaleLowerCase().match(/[\p{L}\p{N}]{4,}/gu) || []
  return records.filter((record) => record.visibility === "published" &&
    words.some((word) => localText(record.description, language).toLocaleLowerCase().includes(word))).slice(0, 3)
}
