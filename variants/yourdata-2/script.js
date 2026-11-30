const savedGroups = [
  {
    id: "dat-sample",
    source: "Data Analysis Tool",
    product: "MTM 18+",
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
    id: "dat-junior-sample",
    source: "Data Analysis Tool",
    product: "Junior",
    title: "Example group - Junior",
    updated: "2026-03-19",
    rowVariable: "Example row variable",
    columnVariable: "Example column variable",
    views: [
      {
        id: "dat-junior-view-sample",
        title: "Example saved view - Junior",
        updated: "2026-03-19",
        formats: { pdf: true, excel: false },
      },
    ],
  },
  {
    id: "dat-newcomers-sample",
    source: "Data Analysis Tool",
    product: "Newcomers",
    title: "Example group - Newcomers",
    updated: "2026-03-19",
    rowVariable: "Example row variable",
    columnVariable: "Example column variable",
    views: [
      {
        id: "dat-newcomers-view-sample",
        title: "Example saved view - Newcomers",
        updated: "2026-03-19",
        formats: { pdf: true, excel: false },
      },
    ],
  },
  {
    id: "trending-sample",
    source: "Trending Tool",
    product: "MTM 18+",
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
    id: "trending-junior-sample",
    source: "Trending Tool",
    product: "Junior",
    title: "Example group - Trending Tool - Junior",
    updated: "2026-03-18",
    rowVariable: "Example row variable",
    columnVariable: "Example column variable",
    views: [
      {
        id: "trending-junior-view-sample",
        title: "Example saved view - Trending - Junior",
        updated: "2026-03-18",
        formats: { pdf: true, excel: false },
      },
    ],
  },
  {
    id: "forecasting-sample",
    source: "Forecasting Tool",
    product: "MTM 18+",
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
const savedGroupsElement = $("#saved-groups")
const selectedViews = new Set()
let activeSource = "all"
let toastTimer

function visibleGroups() {
  return savedGroups.filter((group) => activeSource === "all" || group.source === activeSource)
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

function appendFormatCheckbox(container, view, format, checked) {
  const label = makeElement("label")
  const input = document.createElement("input")
  input.type = "checkbox"
  input.checked = checked
  input.dataset.format = format
  input.dataset.viewId = view.id
  input.setAttribute("aria-label", `Include ${format.toUpperCase()} for ${view.title}`)
  label.append(input, document.createTextNode(format.toUpperCase()))
  container.append(label)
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

function renderGroups() {
  const groups = visibleGroups()
  $("#library-empty").hidden = groups.length > 0
  savedGroupsElement.replaceChildren()
  groups.forEach((group) => {
    const panel = $("#group-template").content.firstElementChild.cloneNode(true)
    panel.setAttribute("aria-label", group.title)
    panel.querySelector(".group-select").dataset.groupSelect = group.id
    panel.querySelector(".group-select").setAttribute("aria-label", `Select saved views in ${group.title}`)
    const product = panel.querySelector(".detail-product")
    product.hidden = !group.product
    product.textContent = group.product || ""
    product.classList.toggle("junior", group.product === "Junior")
    product.classList.toggle("newcomers", group.product === "Newcomers")
    panel.querySelector(".detail-name").textContent = group.title
    panel.querySelector(".detail-date").textContent = `Last saved ${group.updated}`
    panel.querySelector(".row-variable").textContent = group.rowVariable
    panel.querySelector(".column-variable").textContent = group.columnVariable
    panel.querySelector(".view-count").textContent = `${group.views.length} saved view${group.views.length === 1 ? "" : "s"}`
    const savedViewList = panel.querySelector(".saved-view-list")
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

      const previewCell = document.createElement("td")
      const preview = makeElement("div", "graph-preview")
      preview.setAttribute("role", "img")
      preview.setAttribute("aria-label", "Graph preview placeholder")
      preview.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4v16h18M6 16l4-5 4 3 6-7"/><path d="M16 7h4v4"/></svg>'
      previewCell.append(preview)

      const nameCell = makeElement("td")
      nameCell.append(makeElement("span", "view-name", view.title))
      const dateCell = makeElement("td", "", view.updated)

      const formatsCell = makeElement("td")
      const formats = makeElement("div", "format-options")
      appendFormatCheckbox(formats, view, "pdf", view.formats.pdf)
      appendFormatCheckbox(formats, view, "excel", view.formats.excel)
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
      row.append(selectCell, previewCell, nameCell, dateCell, formatsCell, settingCell, actionsCell)
      savedViewList.append(row)
    })
    savedGroupsElement.append(panel)
  })
  updateSelection()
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
  document.querySelectorAll("[data-view-select]").forEach((checkbox) => {
    checkbox.checked = selectedViews.has(checkbox.dataset.viewSelect)
  })
}

function refreshFilters() {
  selectedViews.clear()
  renderGroups()
}

function showToast(message) {
  const toast = $("#toast")
  toast.textContent = message
  toast.hidden = false
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.hidden = true }, 3200)
}

const sourceTabs = [...document.querySelectorAll(".source-tab")]
function activateSource(tab) {
  if (activeSource === tab.dataset.source) return
  activeSource = tab.dataset.source
  sourceTabs.forEach((item) => {
    const selected = item === tab
    item.setAttribute("aria-selected", String(selected))
    item.tabIndex = selected ? 0 : -1
  })
  $("#saved-data-panel").setAttribute("aria-labelledby", tab.id)
  refreshFilters()
}
sourceTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateSource(tab))
  tab.addEventListener("keydown", (event) => {
    let nextIndex
    if (event.key === "ArrowRight") nextIndex = (index + 1) % sourceTabs.length
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + sourceTabs.length) % sourceTabs.length
    else if (event.key === "Home") nextIndex = 0
    else if (event.key === "End") nextIndex = sourceTabs.length - 1
    else return
    event.preventDefault()
    sourceTabs[nextIndex].focus()
    activateSource(sourceTabs[nextIndex])
  })
})

savedGroupsElement.addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-group-select]")
  if (checkbox) {
    const group = savedGroups.find((item) => item.id === checkbox.dataset.groupSelect)
    group.views.forEach((view) => checkbox.checked ? selectedViews.add(view.id) : selectedViews.delete(view.id))
    updateSelection()
    return
  }
  const viewCheckbox = event.target.closest("[data-view-select]")
  if (viewCheckbox) {
    viewCheckbox.checked ? selectedViews.add(viewCheckbox.dataset.viewSelect) : selectedViews.delete(viewCheckbox.dataset.viewSelect)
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

document.querySelectorAll("button.nav-item").forEach((button) => {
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

renderGroups()
