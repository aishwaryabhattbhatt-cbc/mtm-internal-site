const savedGroups = [
  {
    id: "dat-sample",
    source: "Data Analysis Tool",
    product: "MTM 18+",
    title: "MTM 18+ | Fall 2025 Francophone",
    updated: "2026-03-20",
    variables: ["Watch a Canadian TV News Specialty Channel [19]", "Watched news on FAST channels - Past month - Online survey [336]"],
    filters: [],
    views: [
      {
        id: "dat-view-sample",
        title: "MTM 18+ | Fall 2025 Francophone",
        updated: "2026-03-20",
        type: "Table",
        orientation: "portrait",
      },
      {
        id: "dat-bar-view-sample",
        title: "MTM Bar Chart",
        details: "MTM 18+ | Fall 2025 Francophone",
        updated: "2026-03-20",
        type: "Bar chart",
        orientation: "landscape",
      },
      {
        id: "dat-pie-view-sample",
        title: "Watch a Canadian TV News Specialty Channel [19]",
        details: "Base: Watched news on FAST channels - Past month - Online survey [336] - Yes",
        updated: "2026-03-20",
        type: "Pie chart",
        orientation: "portrait",
      },
    ],
  },
  {
    id: "dat-junior-sample",
    source: "Data Analysis Tool",
    product: "Junior",
    title: "Junior | Fall 2025 Francophone",
    updated: "2026-03-19",
    variables: ["Child uses tablet", "Child watches online videos"],
    filters: ["Market: Francophone", "Age: 7–11"],
    views: [
      {
        id: "dat-junior-view-sample",
        title: "MTM Junior | Tablet and video use",
        updated: "2026-03-19",
        type: "Table",
        orientation: "portrait",
      },
    ],
  },
  {
    id: "dat-newcomers-sample",
    source: "Data Analysis Tool",
    product: "Newcomers",
    title: "Newcomers | Fall 2025 Francophone",
    updated: "2026-03-19",
    variables: ["Home internet connection", "Watches online videos"],
    filters: ["Market: Francophone", "Age: 18–34"],
    views: [
      {
        id: "dat-newcomers-view-sample",
        title: "MTM Newcomers | Internet and video use",
        updated: "2026-03-19",
        type: "Table",
        orientation: "portrait",
      },
    ],
  },
  {
    id: "trending-sample",
    source: "Trending Tool",
    product: "MTM 18+",
    title: "MTM 18+ | National",
    updated: "2026-03-18",
    variables: ["Home internet connection", "Watches online videos"],
    filters: ["Age: 18–34", "Market: National", "Language: English", "Household income: $75–100K"],
    views: [
      {
        id: "trending-view-sample",
        title: "MTM 18+ | Internet and video use",
        updated: "2026-03-18",
        type: "Table",
        orientation: "portrait",
      },
      {
        id: "trending-line-view-sample",
        title: "Internet and video use over time",
        updated: "2026-03-18",
        type: "Line chart",
        orientation: "landscape",
      },
    ],
  },
  {
    id: "trending-junior-sample",
    source: "Trending Tool",
    product: "Junior",
    title: "Junior | Francophone",
    updated: "2026-03-18",
    variables: ["Tablet ownership - household", "Child uses tablet"],
    filters: ["Age: 7–11, 12–17", "Household income: $75–100K", "Born in or outside Canada: Born in Canada", "Household composition: Only child"],
    views: [
      {
        id: "trending-junior-view-sample",
        title: "MTM Junior | Francophone",
        updated: "2026-03-18",
        type: "Table",
        orientation: "portrait",
      },
    ],
  },
  {
    id: "forecasting-sample",
    source: "Forecasting Tool",
    product: "MTM 18+",
    title: "MTM 18+ | National",
    updated: "2026-03-16",
    variables: [],
    filters: ["Market: National", "Technology: Home Internet Connection", "Technology: Cellphone", "Technology: Tablets"],
    views: [
      {
        id: "forecasting-view-sample",
        title: "Technology penetration forecast",
        updated: "2026-03-16",
        type: "Line chart",
        orientation: "landscape",
      },
    ],
  },
]

const $ = (selector) => document.querySelector(selector)
const savedGroupsElement = $("#saved-groups")
const selectedViews = new Set()
let activeSource = "all"
let toastTimer

const viewTypes = {
  "Data Analysis Tool": ["Table", "Pie chart", "Bar chart"],
  "Trending Tool": ["Table", "Bar chart", "Line chart"],
  "Forecasting Tool": ["Line chart"],
}
const viewIconPaths = {
  "Table": "M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM3 9h18M3 13h18M3 17h18M9 9v11M15 9v11",
  "Pie chart": "M12 3a9 9 0 1 0 9 9h-9zM15 3.5V9h5.5A9 9 0 0 0 15 3.5z",
  "Bar chart": "M4 13h5v7H4zM10 8h5v12h-5zM16 4h5v16h-5z",
  "Line chart": "M3 4v16h18M6 16l4-5 4 3 6-7",
}

function visibleGroups() {
  return savedGroups.filter((group) => activeSource === "all" || group.source === activeSource)
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

function makeViewIcon(type) {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  icon.setAttribute("viewBox", "0 0 24 24")
  icon.setAttribute("aria-hidden", "true")
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path")
  path.setAttribute("d", viewIconPaths[type])
  icon.append(path)
  return icon
}

function createRowAction(view) {
  const button = makeElement("button", "action-button secondary icon-action")
  button.type = "button"
  button.dataset.demoAction = "edit-view"
  button.setAttribute("aria-label", `Edit saved view: ${view.title}; not connected in prototype`)
  button.title = "Edit saved view"
  button.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16-.8 4.8L8 20l11-11-4-4zM13 6l4 4"/></svg>')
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
    const createToggle = panel.querySelector(".create-toggle")
    const createOptions = panel.querySelector(".create-options")
    createOptions.id = `create-options-${group.id}`
    createToggle.setAttribute("aria-controls", createOptions.id)
    createToggle.setAttribute("aria-label", `Create new graph or table for ${group.title}`)
    viewTypes[group.source].forEach((type) => {
      const option = makeElement("button", "create-option", type)
      option.type = "button"
      option.dataset.demoAction = "create"
      option.dataset.viewType = type
      option.prepend(makeViewIcon(type))
      createOptions.append(option)
    })
    const product = panel.querySelector(".detail-product")
    product.hidden = !group.product
    product.textContent = group.product || ""
    product.classList.toggle("junior", group.product === "Junior")
    product.classList.toggle("newcomers", group.product === "Newcomers")
    const productPrefix = `${group.product} | `
    panel.querySelector(".group-name-text").textContent = group.title.startsWith(productPrefix)
      ? group.title.slice(productPrefix.length)
      : group.title
    const tableWrap = panel.querySelector(".table-wrap")
    const tableToggle = panel.querySelector(".table-toggle")
    tableWrap.id = `saved-views-${group.id}`
    tableToggle.setAttribute("aria-controls", tableWrap.id)
    tableToggle.setAttribute("aria-label", `View saved views for ${group.title}`)
    const rowVariables = group.variables.slice(0, 1)
    const columnVariables = group.variables.slice(1)
    const rowVariableRow = panel.querySelector(".row-variable-row")
    const columnVariableRow = panel.querySelector(".column-variable-row")
    rowVariableRow.hidden = rowVariables.length === 0
    columnVariableRow.hidden = columnVariables.length === 0
    rowVariables.forEach((variable) => panel.querySelector(".row-variable-list").append(makeElement("span", "variable-item", variable)))
    columnVariables.forEach((variable) => panel.querySelector(".column-variable-list").append(makeElement("span", "variable-item", variable)))
    const filterRow = panel.querySelector(".filter-row")
    filterRow.hidden = group.filters.length === 0
    const filters = panel.querySelector(".filter-list")
    group.filters.forEach((filter, index) => {
      const chip = makeElement("span", "filter-chip")
      const separator = filter.indexOf(":")
      if (separator >= 0) {
        const content = makeElement("span")
        content.append(
          makeElement("span", "filter-category", filter.slice(0, separator + 1)),
          makeElement("span", "filter-value", filter.slice(separator + 1)),
        )
        chip.append(content)
      } else {
        chip.textContent = filter
      }
      if (index >= 3) {
        chip.hidden = true
        chip.dataset.extraFilter = ""
      }
      filters.append(chip)
    })
    if (group.filters.length > 3) {
      const more = makeElement("button", "text-action filter-more", `+${group.filters.length - 3} more`)
      more.type = "button"
      more.setAttribute("aria-expanded", "false")
      more.setAttribute("aria-label", `Show ${group.filters.length - 3} more filters for ${group.title}`)
      filters.append(more)
    }
    const savedViewList = panel.querySelector(".saved-view-list")
    group.views.forEach((view) => {
      const row = document.createElement("tr")
      const checkbox = document.createElement("input")
      checkbox.className = "view-select"
      checkbox.type = "checkbox"
      checkbox.checked = selectedViews.has(view.id)
      checkbox.dataset.viewSelect = view.id
      checkbox.setAttribute("aria-label", `Select ${view.title}`)
      const selection = makeElement("label", "view-selection")
      selection.append(checkbox)
      const selectionCell = makeElement("td")
      selectionCell.append(selection)

      const typeCell = makeElement("td", "view-type-cell")
      typeCell.append(makeViewIcon(view.type), makeElement("span", "sr-only", view.type))
      const nameCell = makeElement("td")
      nameCell.append(makeElement("span", "view-name", view.title))
      const detailsCell = makeElement("td", "view-details", view.details)

      const optionsCell = makeElement("td")
      const actions = makeElement("div", "view-actions")
      const exportButton = makeElement("button", "action-button secondary icon-action")
      exportButton.type = "button"
      exportButton.setAttribute("aria-label", `Export ${view.title}`)
      exportButton.title = "Export"
      exportButton.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M4 17v3h16v-3"/></svg>')
      exportButton.addEventListener("click", () => openExport([{ group, view }], true))
      actions.append(
        exportButton,
        createRowAction(view),
      )
      optionsCell.append(actions)
      row.append(selectionCell, typeCell, nameCell, detailsCell, optionsCell)
      savedViewList.append(row)
    })
    savedGroupsElement.append(panel)
  })
  updateSelection()
}

function updateSelection() {
  const total = selectedViews.size
  $("#delete-selected").hidden = total === 0
  $("#delete-selected span").textContent = `Delete selected (${total})`
  $("#export-selected").disabled = total === 0
  $("#export-selected span").textContent = total ? `Export selected (${total})` : "Export selected"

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
  renderGroups()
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
})

function closeCreateMenus(except) {
  document.querySelectorAll(".create-menu").forEach((menu) => {
    if (menu === except) return
    menu.querySelector(".create-toggle").setAttribute("aria-expanded", "false")
    menu.querySelector(".create-options").hidden = true
  })
}

document.addEventListener("click", (event) => {
  const tableToggle = event.target.closest(".table-toggle")
  if (tableToggle) {
    const panel = tableToggle.closest(".detail-panel")
    const tableWrap = panel.querySelector(".table-wrap")
    const expanded = tableToggle.getAttribute("aria-expanded") !== "true"
    const groupTitle = panel.getAttribute("aria-label")
    tableToggle.setAttribute("aria-expanded", String(expanded))
    tableToggle.setAttribute("aria-label", `${expanded ? "Hide" : "View"} saved views for ${groupTitle}`)
    tableToggle.querySelector(".table-toggle-label").textContent = expanded ? "Hide saved views" : "View saved views"
    tableWrap.hidden = !expanded
    return
  }
  const toggle = event.target.closest(".create-toggle")
  if (toggle) {
    const menu = toggle.closest(".create-menu")
    const open = toggle.getAttribute("aria-expanded") !== "true"
    closeCreateMenus(menu)
    toggle.setAttribute("aria-expanded", String(open))
    menu.querySelector(".create-options").hidden = !open
    return
  }
  if (!event.target.closest(".create-menu")) closeCreateMenus()
  const more = event.target.closest(".filter-more")
  if (more) {
    const expanded = more.getAttribute("aria-expanded") === "true"
    const extra = more.parentElement.querySelectorAll("[data-extra-filter]")
    extra.forEach((chip) => { chip.hidden = expanded })
    more.setAttribute("aria-expanded", String(!expanded))
    more.textContent = expanded ? `+${extra.length} more` : "Show less"
    more.setAttribute("aria-label", expanded ? `Show ${extra.length} more filters` : "Show fewer filters")
    return
  }
  const button = event.target.closest("[data-demo-action]")
  if (!button) return
  if (button.dataset.demoAction === "create") {
    const toggle = button.closest(".create-menu").querySelector(".create-toggle")
    closeCreateMenus()
    toggle.focus()
    showToast(`Creating a ${button.dataset.viewType.toLowerCase()} is not connected in this prototype.`)
  }
  else if (button.dataset.demoAction === "edit-view") showToast("Editing saved views is not connected in this prototype.")
})

$("#delete-selected").addEventListener("click", () => showToast("Deleting selected saved views is not connected in this prototype. No data was removed."))

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return
  const menu = event.target.closest(".create-menu")
  if (menu && menu.querySelector(".create-toggle").getAttribute("aria-expanded") === "true") {
    closeCreateMenus()
    menu.querySelector(".create-toggle").focus()
  }
})

function updateExportFormats() {
  const hasFormat = $("#export-pdf").checked || $("#export-excel").checked
  $("#confirm-export").disabled = !hasFormat
  $("#format-error").hidden = hasFormat
  $("#orientation-section").hidden = !$("#export-pdf").checked
}

function openExport(selected, individual = false) {
  const hasTables = selected.some(({ view }) => view.type === "Table")
  const hasCharts = selected.some(({ view }) => view.type !== "Table")
  $("#export-heading").textContent = individual ? "Export view" : "Export selected views"
  $("#export-count").textContent = `${selected.length} ${individual ? "" : "selected "}view${selected.length === 1 ? "" : "s"}`
  $("#export-pdf").checked = true
  $("#export-pdf").disabled = hasCharts
  $("#export-excel").checked = false
  $("#excel-choice").hidden = !hasTables
  $("#excel-note").hidden = !hasTables
  $("#pdf-note").hidden = !hasCharts
  $("#output-section").hidden = selected.length < 2
  $("#export-message").hidden = true
  const list = $("#export-views")
  list.replaceChildren()
  selected.forEach(({ view }) => {
    const item = makeElement("div", "export-view")
    const description = makeElement("div", "export-view-description")
    description.append(makeElement("strong", "", view.title))
    const control = makeElement("fieldset", "orientation-control")
    control.append(makeElement("legend", "sr-only", `PDF orientation for ${view.title}`))
    for (const value of ["portrait", "landscape"]) {
      const label = makeElement("label", "orientation-choice")
      const input = document.createElement("input")
      input.type = "radio"
      input.name = `orientation-${view.id}`
      input.value = value
      input.checked = value === view.orientation
      input.dataset.orientation = view.id
      input.className = "sr-only"
      const optionName = value === "portrait" ? "Portrait" : "Landscape"
      input.setAttribute("aria-label", optionName)
      label.title = optionName
      const icon = value === "portrait"
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="1"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="1"/></svg>'
      label.append(input)
      const iconContainer = makeElement("span", "orientation-icon")
      iconContainer.insertAdjacentHTML("afterbegin", icon)
      label.append(iconContainer)
      control.append(label)
    }
    item.append(description, control)
    list.append(item)
  })
  updateExportFormats()
  $("#export-drawer").showModal()
}

$("#export-selected").addEventListener("click", () => {
  const selected = savedGroups.flatMap((group) =>
    group.views.filter((view) => selectedViews.has(view.id)).map((view) => ({ group, view })),
  )
  openExport(selected)
})

$("#export-drawer").addEventListener("change", (event) => {
  if (event.target.matches("#export-pdf, #export-excel")) updateExportFormats()
  if (event.target.matches("[data-orientation]")) {
    const view = savedGroups.flatMap((group) => group.views).find((item) => item.id === event.target.dataset.orientation)
    view.orientation = event.target.value
  }
})
$("#export-drawer").addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault()
    $("#export-drawer").close()
  }
})
$("#close-export").addEventListener("click", () => $("#export-drawer").close())
$("#cancel-export").addEventListener("click", () => $("#export-drawer").close())
$("#confirm-export").addEventListener("click", () => { $("#export-message").hidden = false })

document.querySelectorAll("button.nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.page !== "yourdata") showToast("This tool is not connected in the YourData prototype.")
  })
})

$("#grid-toggle")?.addEventListener("click", () => {
  const visible = $("#grid-toggle").getAttribute("aria-pressed") !== "true"
  $("#grid-toggle").setAttribute("aria-pressed", String(visible))
  $("#grid-overlay").setAttribute("aria-hidden", String(!visible))
  $("#grid-overlay").classList.toggle("visible", visible)
})

function toggleNavigation() {
  const open = $("#app-shell").classList.toggle("nav-open")
  localStorage.setItem("mtm-nav-open", String(open))
  $("#collapse-button").setAttribute("aria-expanded", String(open))
  $("#collapse-button").setAttribute("aria-label", open ? "Collapse navigation" : "Expand navigation")
  $("#mobile-menu").setAttribute("aria-expanded", String(open))
  $("#mobile-menu").setAttribute("aria-label", open ? "Close navigation" : "Open navigation")
  $("#grid-overlay").classList.toggle("visible", $("#grid-toggle")?.getAttribute("aria-pressed") === "true")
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
