const savedGroups = [
  {
    id: "dat-sample",
    source: "Data Analysis Tool",
    title: "MTM 18+ | FALL 2025 FRANCOPHONE",
    updated: "2026-03-20",
    rowVariable: "Watch a Canadian TV News Specialty Channel [19]",
    columnVariable: "Watched news on FAST channels - Past month - Online survey [336]",
    views: [
      {
        id: "dat-view-sample",
        title: "MTM 18+ | Fall 2025 Francophone",
        updated: "2026-03-20",
        formats: { pdf: true, excel: false },
      },
    ],
  },
  {
    id: "trending-sample",
    source: "Trending Tool",
    title: "Example group - Trending Tool",
    updated: "2026-03-18",
    rowVariable: "Example row variable",
    columnVariable: "Example column variable",
    views: [
      {
        id: "trending-view-sample",
        title: "Example saved view - Trending",
        updated: "2026-03-18",
        formats: { pdf: true, excel: false },
      },
    ],
  },
  {
    id: "forecasting-sample",
    source: "Forecasting Tool",
    title: "Example group - Forecasting Tool",
    updated: "2026-03-16",
    rowVariable: "Example row variable",
    columnVariable: "Example column variable",
    views: [
      {
        id: "forecasting-view-sample",
        title: "Example saved view - Forecasting",
        updated: "2026-03-16",
        formats: { pdf: false, excel: true },
      },
    ],
  },
]

const $ = (selector) => document.querySelector(selector)
const groupList = $("#group-list")
const savedViewList = $("#saved-view-list")
const selectedViews = new Set()
let activeGroupId = savedGroups[0].id
let toastTimer

function visibleGroups() {
  const query = $("#group-search").value.trim().toLocaleLowerCase()
  const source = document.querySelector('input[name="source-filter"]:checked').value
  return savedGroups.filter((group) => {
    const matchesSource = source === "all" || group.source === source
    const searchable = [group.title, group.source, group.rowVariable, group.columnVariable, ...group.views.map((view) => view.title)].join(" ").toLocaleLowerCase()
    return matchesSource && searchable.includes(query)
  })
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

function renderGroupList() {
  const groups = visibleGroups()
  if (!groups.some((group) => group.id === activeGroupId)) activeGroupId = groups[0]?.id ?? null
  $("#group-count").textContent = String(groups.length)
  $("#library-empty").hidden = groups.length > 0
  groupList.replaceChildren()

  groups.forEach((group) => {
    const entry = makeElement("div", `group-entry${group.id === activeGroupId ? " active" : ""}`)
    const checkbox = document.createElement("input")
    checkbox.type = "checkbox"
    checkbox.dataset.groupSelect = group.id
    checkbox.setAttribute("aria-label", `Select saved views in ${group.title}`)

    const openButton = makeElement("button", "group-open")
    openButton.type = "button"
    openButton.dataset.openGroup = group.id
    openButton.setAttribute("aria-current", String(group.id === activeGroupId))
    const title = makeElement("strong", "", group.title)
    const source = makeElement("span", "group-source", group.source)
    const summary = makeElement("span", "", `${group.views.length} saved view${group.views.length === 1 ? "" : "s"} · ${group.updated}`)
    openButton.append(title, source, summary)
    entry.append(checkbox, openButton)
    groupList.append(entry)
  })

  updateSelection()
}

function appendFormatCheckbox(container, group, view, format, checked) {
  const label = makeElement("label")
  const input = document.createElement("input")
  input.type = "checkbox"
  input.checked = checked
  input.dataset.format = format
  input.dataset.viewId = view.id
  input.setAttribute("aria-label", `Include ${format.toUpperCase()} for ${view.title}`)
  label.append(input, document.createTextNode(format.toUpperCase()))
  container.append(label)
  return { group, view }
}

function createExistingSetting() {
  const toggle = makeElement("button", "legacy-toggle")
  toggle.type = "button"
  toggle.disabled = true
  toggle.title = "Existing setting; behavior is not connected in this prototype"
  toggle.setAttribute("aria-label", "Existing setting; behavior is not connected in this prototype")
  toggle.append(makeElement("span"), makeElement("span"))
  return toggle
}

function createRowAction(label, iconPath) {
  const button = makeElement("button", "icon-button")
  button.type = "button"
  button.dataset.demoAction = "existing"
  button.setAttribute("aria-label", `${label}; not connected in prototype`)
  button.title = `${label}; not connected in prototype`
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPath}"/></svg>`
  return button
}

function renderDetail() {
  const group = savedGroups.find((item) => item.id === activeGroupId)
  $("#group-detail").hidden = !group
  $("#detail-empty").hidden = Boolean(group)
  if (!group) return

  $("#detail-source").textContent = group.source
  $("#detail-title").textContent = group.title
  $("#detail-date").textContent = `Last saved ${group.updated}`
  $("#row-variable").textContent = group.rowVariable
  $("#column-variable").textContent = group.columnVariable
  $("#view-count").textContent = `${group.views.length} saved view${group.views.length === 1 ? "" : "s"}`
  savedViewList.replaceChildren()

  group.views.forEach((view) => {
    const row = document.createElement("tr")
    const selectCell = document.createElement("td")
    const checkbox = document.createElement("input")
    checkbox.className = "view-select"
    checkbox.type = "checkbox"
    checkbox.checked = selectedViews.has(view.id)
    checkbox.dataset.viewSelect = view.id
    checkbox.setAttribute("aria-label", `Select ${view.title}`)
    selectCell.append(checkbox)

    const nameCell = makeElement("td")
    nameCell.append(makeElement("span", "view-name", view.title))
    const dateCell = makeElement("td", "", view.updated)

    const formatsCell = makeElement("td")
    const formats = makeElement("div", "format-options")
    appendFormatCheckbox(formats, group, view, "pdf", view.formats.pdf)
    appendFormatCheckbox(formats, group, view, "excel", view.formats.excel)
    formatsCell.append(formats)

    const settingCell = makeElement("td")
    settingCell.append(createExistingSetting())

    const actionsCell = makeElement("td")
    const actions = makeElement("div", "row-actions")
    actions.append(
      createRowAction("Edit saved view", "m4 16-.8 4.8L8 20l11-11-4-4zM13 6l4 4"),
      createRowAction("Delete saved view", "M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 10v7m4-7v7"),
    )
    actionsCell.append(actions)
    row.append(selectCell, nameCell, dateCell, formatsCell, settingCell, actionsCell)
    savedViewList.append(row)
  })
}

function updateSelection() {
  const total = selectedViews.size
  $("#export-selected").disabled = total === 0

  document.querySelectorAll("[data-group-select]").forEach((checkbox) => {
    const group = savedGroups.find((item) => item.id === checkbox.dataset.groupSelect)
    const selected = group.views.filter((view) => selectedViews.has(view.id)).length
    checkbox.checked = group.views.length > 0 && selected === group.views.length
    checkbox.indeterminate = selected > 0 && selected < group.views.length
  })
}

function refreshFilters() {
  selectedViews.clear()
  renderGroupList()
  renderDetail()
}

function showToast(message) {
  const toast = $("#toast")
  toast.textContent = message
  toast.hidden = false
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.hidden = true }, 3200)
}

$("#group-search").addEventListener("input", refreshFilters)
document.querySelectorAll('input[name="source-filter"]').forEach((radio) => {
  radio.addEventListener("change", refreshFilters)
})

groupList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-open-group]")
  if (!button) return
  activeGroupId = button.dataset.openGroup
  renderGroupList()
  renderDetail()
})

groupList.addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-group-select]")
  if (!checkbox) return
  const group = savedGroups.find((item) => item.id === checkbox.dataset.groupSelect)
  group.views.forEach((view) => checkbox.checked ? selectedViews.add(view.id) : selectedViews.delete(view.id))
  renderGroupList()
  updateSelection()
})

savedViewList.addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-view-select]")
  if (checkbox) {
    checkbox.checked ? selectedViews.add(checkbox.dataset.viewSelect) : selectedViews.delete(checkbox.dataset.viewSelect)
    renderGroupList()
    updateSelection()
    return
  }
  const format = event.target.closest("[data-format]")
  if (format) {
    const view = savedGroups.flatMap((group) => group.views).find((item) => item.id === format.dataset.viewId)
    view.formats[format.dataset.format] = format.checked
  }
})

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-demo-action]")
  if (!button) return
  if (button.dataset.demoAction === "tool") {
    showToast(`${button.dataset.tool} is not connected in this prototype.`)
  } else {
    showToast("This existing action is not connected in the prototype.")
  }
})

$("#export-selected").addEventListener("click", () => showToast("Export is not connected in this prototype."))

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.page !== "yourdata") showToast("This tool is not connected in the YourData prototype.")
  })
})

$("#grid-toggle").addEventListener("click", () => {
  const visible = $("#grid-toggle").getAttribute("aria-pressed") !== "true"
  $("#grid-toggle").setAttribute("aria-pressed", String(visible))
  $("#grid-overlay").setAttribute("aria-hidden", String(!visible))
  $("#grid-overlay").classList.toggle("visible", visible)
})

function toggleNavigation() {
  const open = $("#app-shell").classList.toggle("nav-open")
  $("#collapse-button").setAttribute("aria-expanded", String(open))
  $("#collapse-button").setAttribute("aria-label", open ? "Collapse navigation" : "Expand navigation")
  $("#mobile-menu").setAttribute("aria-expanded", String(open))
  $("#mobile-menu").setAttribute("aria-label", open ? "Close navigation" : "Open navigation")
  $("#grid-overlay").classList.toggle("visible", $("#grid-toggle").getAttribute("aria-pressed") === "true")
}

$("#collapse-button").addEventListener("click", toggleNavigation)
$("#mobile-menu").addEventListener("click", toggleNavigation)

$("#profile-button").addEventListener("click", () => {
  const open = $("#profile-card").classList.toggle("open")
  $("#profile-button").setAttribute("aria-expanded", String(open))
})
$("#logout-button").addEventListener("click", () => {
  $("#profile-card").classList.remove("open")
  $("#profile-button").setAttribute("aria-expanded", "false")
  showToast("Log out is not connected in this prototype.")
})
document.addEventListener("click", (event) => {
  if (!event.target.closest("#profile-card") && $("#profile-card").classList.contains("open")) {
    $("#profile-card").classList.remove("open")
    $("#profile-button").setAttribute("aria-expanded", "false")
  }
})

document.querySelectorAll(".language-switch button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".language-switch button").forEach((option) => {
      const active = option === button
      option.classList.toggle("active", active)
      option.setAttribute("aria-pressed", String(active))
    })
    if (button.textContent.trim() === "FR") showToast("French translations are not included in this prototype.")
  })
})

renderGroupList()
renderDetail()
