import { loadState, saveState, newId, localText, approveDue, selectIdeas, findSimilar } from "./variants/support-1/data.js"
import { messages } from "./variants/support-1/translations.js"

const communityUrl = new URL("./variants/support-1/?view=community", import.meta.url)

async function loadSupport() {
  const response = await fetch(new URL("./support.html", import.meta.url), { cache: "no-store" })
  if (!response.ok) throw new Error(`Could not load support UI: ${response.status}`)
  const markup = new DOMParser().parseFromString(await response.text(), "text/html")
  const actions = markup.querySelector("#support-actions")
  if (!window.location.pathname.includes("/variants/")) actions.content.querySelector("#support-open")?.remove()
  const pageSupportOpen = document.querySelector("#support-open")
  if (pageSupportOpen) {
    actions.content.querySelector("#support-open")?.remove()
  }
  document.querySelector(".topbar-actions").append(actions.content)
  if (pageSupportOpen) {
    document.querySelectorAll("#support-open").forEach((link) => {
      if (link !== pageSupportOpen) link.remove()
    })
  }
  document.querySelector("#feedback-open")?.insertAdjacentHTML("beforeend", "<span>Feedback</span>")
  actions.remove()
  document.body.append(...markup.body.childNodes)
  document.querySelector(".topbar").classList.add("global-support-header")
  const supportOpen = document.querySelector("#support-open")
  if (supportOpen) supportOpen.href = communityUrl.href
}

await loadSupport().catch((error) => {
  console.error("Could not initialize support", error)
  const notice = document.createElement("p")
  notice.className = "support-error"
  notice.setAttribute("role", "alert")
  notice.textContent = "Feedback is unavailable. Reload the page to try again."
  document.querySelector("main").prepend(notice)
  throw error
})

const $ = (selector) => document.querySelector(selector)
const $$ = (selector) => [...document.querySelectorAll(selector)]
const supportView = $("#support-view")
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char])
const areas = ["dashboard", "reports", "forecasting", "yourdata", "overall", "other"]
const kinds = ["problem", "improvement", "feature", "general"]
const eligible = (kind) => kind === "improvement" || kind === "feature"
const text = (value) => localText(value, language)
let language = "en"
let state = null
let source = "header"
let hasDraft = false
let image = ""
let lastFocus = null
let supportFocus = null
let pageScroll = 0
let navigatingHistory = false
let reviewTimer
let toastTimer
const t = (key) => messages[language][key]

function options(element, keys, fallback) {
  const previous = element.value || fallback
  element.innerHTML = keys.map((key) => `<option value="${key}">${escapeHtml(t(key))}</option>`).join("")
  element.value = keys.includes(previous) ? previous : fallback
}

function radioValue(id) {
  return $(`#${id} input:checked`)?.value
}

function radioOptions(id, keys, fallback) {
  const selected = radioValue(id) || fallback
  $(`#${id}`).innerHTML = keys.map((key) => `<label><input type="radio" name="${id}" value="${key}"${key === selected ? " checked" : ""}><span>${escapeHtml(t(key))}</span></label>`).join("")
  if (!radioValue(id)) setRadio(id, fallback)
}

function setRadio(id, value) {
  const input = $(`#${id} input[value="${value}"]`)
  if (input) input.checked = true
}

function renderFeedbackArea() {
  const current = currentArea()
  const selected = radioValue("feedback-area") || current
  $("#feedback-area").innerHTML = [
    `<label><input type="radio" name="feedback-area" value="${escapeHtml(current)}"${selected === current ? " checked" : ""}><span>${escapeHtml(t(current))} (current page)</span></label>`,
    `<label class="other-page-option"><input type="radio" name="feedback-area" value="other"${selected === "other" ? " checked" : ""}><span>${language === "fr" ? "Autre" : "Other"}:</span><input id="feedback-page-other" type="text" maxlength="100" placeholder="Type the page name" aria-label="Other page"></label>`,
  ].join("")
  updateOtherPage()
}

function updateOtherPage() {
  const showOther = radioValue("feedback-area") === "other"
  $("#feedback-page-other").required = showOther
  $("#other-page-error").hidden = true
}

function feedbackArea() {
  const area = radioValue("feedback-area") || currentArea()
  return { area, page: area === "other" ? $("#feedback-page-other").value.trim() : "" }
}

function toast(message) {
  const node = $("#support-toast")
  node.textContent = message
  node.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { node.hidden = true }, 5000)
}

function commit(change) {
  if (!state) { toast(t("loadError")); return false }
  const next = structuredClone(state)
  change(next)
  try {
    saveState(next)
  } catch (error) {
    console.error("Could not save local feedback", error)
    toast(t("storageError"))
    return false
  }
  state = next
  scheduleReview()
  return true
}

function scheduleReview() {
  clearTimeout(reviewTimer)
  if (!state) return
  const pending = state.records.filter((record) => record.visibility === "pending")
  if (!pending.length) return
  const wait = Math.max(0, Math.min(...pending.map((record) => record.reviewAt)) - Date.now())
  reviewTimer = setTimeout(() => {
    const now = Date.now()
    if (commit((next) => approveDue(next, now))) render()
  }, wait)
}

function browserName() {
  const ua = navigator.userAgent
  if (ua.includes("Edg/")) return "Edge"
  if (ua.includes("Firefox/")) return "Firefox"
  if (ua.includes("Chrome/")) return "Chrome"
  if (ua.includes("Safari/")) return "Safari"
  return t("browserUnknown")
}

function currentArea() {
  if (supportView && !supportView.hidden) return "overall"
  const active = $(".nav-item.active[data-page]")?.dataset.page
  return areas.includes(active) ? active : "overall"
}

function contextPage() {
  return supportView && !supportView.hidden ? "support" : currentArea()
}

function updateContext() {
  $("#context-info").textContent = `${t("contextPage")}: ${t(contextPage())} · ${t("contextBrowser")}: ${browserName()}`
  $("#context-info").hidden = !$("#include-context").checked
}

function translate() {
  $$("#support-view, #feedback-drawer, #support-toast, #support-open, #feedback-open").forEach((node) => { node.lang = language })
  $$("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n) })
  $$("[data-i18n-aria]").forEach((node) => node.setAttribute("aria-label", t(node.dataset.i18nAria)))
  $$("[data-i18n-title]").forEach((node) => { node.title = t(node.dataset.i18nTitle) })
  $$("[data-i18n-placeholder]").forEach((node) => node.placeholder = t(node.dataset.i18nPlaceholder))
  $$("[data-i18n-alt]").forEach((node) => node.alt = t(node.dataset.i18nAlt))
  $$("[data-language]").forEach((button) => {
    const active = button.dataset.language === language
    button.classList.toggle("active", active)
    button.setAttribute("aria-pressed", String(active))
  })
  radioOptions("feedback-kind", kinds, "problem")
  renderFeedbackArea()
  if (supportView) {
    options($("#board-area"), ["allAreas", ...areas], "allAreas")
    options($("#board-sort"), ["popular", "newest"], "popular")
    if (!supportView.hidden) $("#page-title-text").textContent = t("support")
  }
  updateFields()
  updateContext()
  render()
}

function updateFields() {
  const kind = radioValue("feedback-kind")
  $("#description-label-text").textContent = t(kind === "problem" ? "problemDescription" : kind === "general" ? "generalDescription" : "ideaDescription")
  if (!$("#description-error").hidden) $("#description-error").textContent = t("descriptionRequired")
  renderSimilar()
}

function setView(view) {
  $("#board-view").hidden = view !== "board"
  $("#mine-view").hidden = view !== "mine"
  for (const name of ["board", "mine"]) {
    const active = name === view
    $(`#${name}-tab`).setAttribute("aria-selected", String(active))
    $(`#${name}-tab`).tabIndex = active ? 0 : -1
  }
  render()
}

function showSupport(show, focus = true) {
  const wasOpen = !$("#support-view").hidden
  if (show && !wasOpen) {
    supportFocus = document.activeElement
    pageScroll = window.scrollY
  }
  $("#support-view").hidden = !show
  $("#app-shell").classList.toggle("support-active", show)
  if (show) {
    $("#support-open")?.setAttribute("aria-current", "page")
    $("#page-title-text").textContent = t("support")
    $("#page-title").lang = language
    setView("board")
    if (!wasOpen) window.scrollTo(0, 0)
    if (focus) $("#board-tab").focus()
  } else {
    $("#support-open")?.removeAttribute("aria-current")
    $("#page-title").removeAttribute("lang")
    $("#page-title-text").textContent = $(".nav-item.active[data-page] .nav-label")?.textContent || "Reports"
    if (wasOpen) window.scrollTo(0, pageScroll)
    if (wasOpen && focus) supportFocus?.focus()
  }
  const communityUrl = new URL(window.location.href)
  communityUrl.searchParams.set("view", "community")
  const supportOpen = $("#support-open")
  if (supportOpen) supportOpen.href = communityUrl.href
}

function openSupport(view = "board") {
  if (!supportView) {
    window.location.assign(communityUrl)
    return
  }
  if ($("#support-view").hidden) {
    const url = new URL(window.location.href)
    url.searchParams.set("view", "community")
    history.pushState(history.state, "", url)
    showSupport(true, false)
  }
  setView(view)
  $(`#${view}-tab`).focus()
}

function openFeedback(entry) {
  lastFocus = document.activeElement
  if (!hasDraft) {
    source = entry
    setRadio("feedback-kind", entry === "community" ? "improvement" : "problem")
    setRadio("feedback-area", currentArea())
    updateOtherPage()
    updateFields()
  } else if (source !== entry) {
    toast(t("draftRestored"))
  }
  $("#feedback-scrim").hidden = false
  $("#feedback-drawer").hidden = false
  $("#feedback-open").setAttribute("aria-expanded", "true")
  updateContext()
  $("#feedback-kind input:checked").focus()
}

function closeFeedback(restoreFocus = true) {
  $("#feedback-drawer").hidden = true
  $("#feedback-scrim").hidden = true
  $("#feedback-open").setAttribute("aria-expanded", "false")
  if (restoreFocus) lastFocus?.focus()
}

function resetForm() {
  $("#feedback-form").reset()
  hasDraft = false
  image = ""
  $("#image-box").hidden = true
  $("#image-error").hidden = true
  $("#feedback-error").hidden = true
  $("#description-error").hidden = true
  $("#feedback-description").removeAttribute("aria-invalid")
}

function validateDescription() {
  const invalid = !$("#feedback-description").value.trim()
  $("#description-error").hidden = !invalid
  $("#description-error").textContent = invalid ? t("descriptionRequired") : ""
  $("#feedback-description").setAttribute("aria-invalid", String(invalid))
  return !invalid
}

function renderSimilar() {
  const container = $("#similar-ideas")
  if (!state || !eligible(radioValue("feedback-kind"))) { container.innerHTML = ""; return }
  const matches = findSimilar(state.records, $("#feedback-description").value, language)
  container.innerHTML = matches.length ? `<div class="similar-list"><p>${escapeHtml(t("similar"))}</p>${matches.map((record) => `<button type="button" class="support-button" data-similar="${escapeHtml(record.id)}">${escapeHtml(text(record.description))} — ${escapeHtml(t("viewIdea"))}</button>`).join("")}</div>` : ""
}

function recordMarkup(record, mine = false) {
  const description = escapeHtml(text(record.description))
  const area = escapeHtml(record.page || t(record.area))
  if (mine) {
    const status = escapeHtml(t(record.status))
    const update = record.visibility === "pending" ? "pendingUpdate" : record.mine && record.visibility === "published" ? "publishedUpdate" : record.mine ? "privateUpdate" : "seededUpdate"
    return `<tr role="row"><th scope="row" role="rowheader" class="idea-description">${description}${record.voted ? `<span class="board-voted">${escapeHtml(t("voted"))}</span>` : ""}</th><td role="cell"><span class="board-mobile-label" aria-hidden="true">${escapeHtml(t("area"))}</span>${area}</td><td role="cell"><span class="board-mobile-label" aria-hidden="true">${escapeHtml(t("kind"))}</span>${escapeHtml(t(record.kind))}</td><td role="cell"><span class="board-mobile-label" aria-hidden="true">${escapeHtml(t("status"))}</span>${status}</td><td role="cell"><span class="board-mobile-label" aria-hidden="true">${escapeHtml(t("boardVisibility"))}</span>${escapeHtml(t(record.visibility))}</td><td role="cell" class="board-details"><span class="board-mobile-label" aria-hidden="true">${escapeHtml(t("update"))}</span>${escapeHtml(t(update))}</td></tr>`
  }
  const votes = Number(record.votes) || 0
  const voteLabel = `${t(record.voted ? "unvote" : "vote")}: ${text(record.description)} (${votes} ${t("votes")})`
  return `<tr id="idea-${escapeHtml(record.id)}" role="row"><th scope="row" role="rowheader" class="idea-description">${description}</th><td role="cell"><span class="board-mobile-label" aria-hidden="true">${escapeHtml(t("area"))}</span>${area}</td><td role="cell"><span class="board-mobile-label" aria-hidden="true">${escapeHtml(t("kind"))}</span>${escapeHtml(t(record.kind))}</td><td role="cell" class="board-vote"><button type="button" class="support-button vote-button" data-vote="${escapeHtml(record.id)}" aria-pressed="${Boolean(record.voted)}" aria-label="${escapeHtml(voteLabel)}"><span>${votes}</span><span aria-hidden="true">↑</span></button></td></tr>`
}

function render() {
  if (!supportView) { renderSimilar(); return }
  if (!state) {
    $("#board-list").textContent = t("loadError")
    $("#mine-list").textContent = t("loadError")
    return
  }
  const records = selectIdeas(state.records, {
    query: $("#board-search").value, area: $("#board-area").value, status: "allStatuses",
    sort: $("#board-sort").value, language,
  })
  $("#board-list").innerHTML = records.length ? `<table class="board-table" role="table" aria-label="${escapeHtml(t("board"))}"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">${escapeHtml(t("boardIdea"))}</th><th scope="col" role="columnheader">${escapeHtml(t("area"))}</th><th scope="col" role="columnheader">${escapeHtml(t("kind"))}</th><th scope="col" role="columnheader">${escapeHtml(t("boardVotes"))}</th></tr></thead><tbody role="rowgroup">${records.map((record) => recordMarkup(record)).join("")}</tbody></table>` : `<p class="support-empty">${escapeHtml(t("noIdeas"))}</p>`
  const mine = state.records.filter((record) => record.mine || record.voted).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  $("#mine-list").innerHTML = mine.length ? `<table class="board-table my-table" role="table" aria-label="${escapeHtml(t("mine"))}"><thead role="rowgroup"><tr role="row">${["boardIdea", "area", "kind", "status", "boardVisibility", "update"].map((key) => `<th scope="col" role="columnheader">${escapeHtml(t(key))}</th>`).join("")}</tr></thead><tbody role="rowgroup">${mine.map((record) => recordMarkup(record, true)).join("")}</tbody></table>` : `<p class="support-empty">${escapeHtml(t("noMine"))}</p>`
  renderSimilar()
}

function showImage(data) {
  image = data
  hasDraft = true
  $("#image-box").hidden = false
  $("#image-error").hidden = true
}

function imageError(key) {
  $("#image-error").textContent = t(key)
  $("#image-error").hidden = false
}

async function capture() {
  if (!navigator.mediaDevices?.getDisplayMedia) { imageError("captureUnavailable"); return }
  const button = $("#capture")
  button.disabled = true
  button.textContent = t("capturing")
  $("#feedback-drawer").hidden = true
  $("#feedback-scrim").hidden = true
  let stream
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false, preferCurrentTab: true })
    const video = document.createElement("video")
    video.muted = true
    video.srcObject = stream
    await video.play()
    await new Promise((resolve) => setTimeout(resolve, 300))
    if (!video.videoWidth || !video.videoHeight) throw new Error("No video frame available")
    const canvas = document.createElement("canvas")
    const scale = Math.min(1, 1200 / video.videoWidth, 1200 / video.videoHeight)
    canvas.width = Math.round(video.videoWidth * scale)
    canvas.height = Math.round(video.videoHeight * scale)
    const context = canvas.getContext("2d")
    if (!context) throw new Error("Canvas unavailable")
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    const data = canvas.toDataURL("image/jpeg", 0.75)
    if (data.length > 1400000) throw new Error("Screenshot exceeds local storage limit")
    showImage(data)
  } catch (error) {
    console.error("Screenshot capture failed", error)
    imageError("captureFailed")
  } finally {
    stream?.getTracks().forEach((track) => track.stop())
    $("#feedback-drawer").hidden = false
    $("#feedback-scrim").hidden = false
    button.disabled = false
    button.textContent = t("capture")
    button.focus()
  }
}

$("#support-open")?.addEventListener("click", (event) => {
  if (!supportView) return
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  openSupport()
})
$("#board-tab")?.addEventListener("click", () => setView("board"))
$("#mine-tab")?.addEventListener("click", () => setView("mine"))
$$(".support-tab").forEach((tab, index, tabs) => tab.addEventListener("keydown", (event) => {
  let next
  if (event.key === "ArrowRight") next = (index + 1) % tabs.length
  else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length
  else if (event.key === "Home") next = 0
  else if (event.key === "End") next = tabs.length - 1
  else return
  event.preventDefault()
  setView(tabs[next].id === "board-tab" ? "board" : "mine")
  tabs[next].focus()
}))
$("#feedback-open").addEventListener("click", () => openFeedback("header"))
$("#suggest-open")?.addEventListener("click", () => openFeedback("community"))
$("#feedback-close").addEventListener("click", () => closeFeedback())
$("#feedback-scrim").addEventListener("click", () => closeFeedback())
$("#feedback-kind").addEventListener("change", updateFields)
$("#feedback-area").addEventListener("change", updateOtherPage)
$("#feedback-area").addEventListener("input", (event) => {
  if (event.target.id === "feedback-page-other") updateOtherPage()
})
$("#include-context").addEventListener("change", updateContext)
$("#feedback-form").addEventListener("input", () => { hasDraft = true })
$("#feedback-form").addEventListener("change", () => { hasDraft = true })
$("#feedback-description").addEventListener("input", () => {
  renderSimilar()
  if (!$("#description-error").hidden && validateDescription()) $("#feedback-error").hidden = true
})
$("#feedback-description").addEventListener("blur", () => { if ($("#feedback-description").value) validateDescription() })
$("#capture").addEventListener("click", capture)
$("#upload-button").addEventListener("click", () => $("#upload").click())
$("#upload").addEventListener("change", () => {
  const file = $("#upload").files[0]
  if (!file) return
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 1000000) {
    imageError("invalidImage")
    $("#upload").value = ""
    return
  }
  const reader = new FileReader()
  reader.onload = () => showImage(reader.result)
  reader.onerror = () => imageError("imageReadError")
  reader.readAsDataURL(file)
})
$("#remove-image").addEventListener("click", () => {
  image = ""
  hasDraft = true
  $("#upload").value = ""
  $("#image-box").hidden = true
  $("#image-error").hidden = true
})
$("#feedback-form").addEventListener("submit", (event) => {
  event.preventDefault()
  if (!validateDescription()) {
    $("#feedback-error").innerHTML = `${escapeHtml(t("errorTitle"))} <a href="#feedback-description">${escapeHtml(t("descriptionRequired"))}</a>`
    $("#feedback-error").hidden = false
    $("#feedback-error").focus()
    return
  }
  const { page } = feedbackArea()
  if (radioValue("feedback-area") === "other" && !page) {
    $("#other-page-error").hidden = false
    $("#feedback-page-other").focus()
    return
  }
  const button = $("#feedback-submit")
  button.disabled = true
  button.textContent = t("saving")
  const kind = radioValue("feedback-kind")
  const isPublic = source === "community" && eligible(kind)
  const now = new Date()
  const record = {
    id: newId(), kind, ...feedbackArea(), description: $("#feedback-description").value.trim(),
    extra: "",
    impact: "unspecified",
    screenshot: image, context: $("#include-context").checked ? { page: contextPage(), browser: browserName() } : null,
    contact: $("#contact-consent").checked, status: "received", visibility: isPublic ? "pending" : "private",
    reviewAt: isPublic ? now.getTime() + 15000 : null, createdAt: now.toISOString(), updatedAt: now.toISOString(),
    mine: true, votes: 0, voted: false, comments: [],
  }
  if (commit((next) => { next.records.unshift(record) })) {
    resetForm()
    closeFeedback()
    render()
    toast(`${t("saved")} ${record.id}`)
  }
  button.disabled = false
  button.textContent = t("submit")
})

for (const selector of ["#board-search", "#board-area", "#board-sort"]) $(selector)?.addEventListener(selector === "#board-search" ? "input" : "change", render)
supportView?.addEventListener("click", (event) => {
  const vote = event.target.closest("[data-vote]")
  if (vote && commit((next) => {
    const record = next.records.find((item) => item.id === vote.dataset.vote)
    if (!record) return
    record.voted = !record.voted
    record.votes += record.voted ? 1 : -1
  })) { render(); $(`[data-vote="${CSS.escape(vote.dataset.vote)}"]`)?.focus() }
})
$("#similar-ideas").addEventListener("click", (event) => {
  const button = event.target.closest("[data-similar]")
  if (!button) return
  if (!supportView) {
    const url = new URL(communityUrl)
    url.hash = `idea-${button.dataset.similar}`
    window.location.assign(url)
    return
  }
  closeFeedback(false)
  lastFocus?.focus()
  $("#board-search").value = ""
  $("#board-area").value = "allAreas"
  openSupport("board")
  const item = $(`#idea-${CSS.escape(button.dataset.similar)}`)
  item?.scrollIntoView({ block: "center" })
  item?.querySelector("[data-vote]")?.focus()
})
$$("[data-language]").forEach((button) => button.addEventListener("click", () => { language = button.dataset.language; translate() }))
$$(".nav-item[data-page]").forEach((button) => button.addEventListener("click", () => {
  if (!supportView || supportView.hidden) return
  if (!navigatingHistory) {
    const url = new URL(window.location.href)
    url.searchParams.delete("view")
    history.pushState(history.state, "", url)
  }
  showSupport(false, false)
}, true))
window.addEventListener("popstate", () => {
  if (!supportView) return
  const url = new URL(window.location.href)
  const page = url.searchParams.get("page") === "dashboard" ? "dashboard" : "reports"
  if ($(".nav-item.active[data-page]")?.dataset.page !== page) {
    navigatingHistory = true
    $(`.nav-item[data-page="${page}"]`).click()
    navigatingHistory = false
    history.replaceState(history.state, "", url)
  }
  showSupport(url.searchParams.get("view") === "community")
})
document.addEventListener("keydown", (event) => {
  if ($("#feedback-drawer").hidden) {
    if (supportView && !supportView.hidden && event.key === "Escape") event.stopImmediatePropagation()
    return
  }
  if (event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); closeFeedback(); return }
  if (event.key !== "Tab") return
  const focusable = $$("#feedback-drawer button, #feedback-drawer input, #feedback-drawer select, #feedback-drawer textarea, #feedback-drawer a").filter((node) => !node.disabled && node.getClientRects().length)
  if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1).focus() }
  else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0].focus() }
}, true)

if (supportView) {
  $("#board-list").textContent = t("loading")
  $("#mine-list").textContent = t("loading")
}
try {
  state = loadState()
  scheduleReview()
} catch (error) {
  console.error("Could not load local feedback", error)
  toast(t("loadError"))
}
translate()
if (supportView) {
  showSupport(new URL(window.location.href).searchParams.get("view") === "community", false)
  const idea = window.location.hash && document.getElementById(window.location.hash.slice(1))
  if (idea) {
    idea.scrollIntoView({ block: "center" })
    idea.querySelector("[data-vote]")?.focus()
  }
}
$("#feedback-open").disabled = false
