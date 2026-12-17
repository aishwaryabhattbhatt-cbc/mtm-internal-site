const years = Array.from({ length: 23 }, (_, index) => 2009 + index)
const colors = ["#1659f3", "#8252bd", "#bd5b37", "#39795a", "#aa456f", "#397687"]
const marketDashes = { National: [], Anglophone: [1, 6], Francophone: [10, 4, 1, 4] }
const forecastStart = years.indexOf(2026)
const chartCanvas = document.querySelector("#forecast-chart")
const chartError = document.querySelector("#chart-error")
const emptyPrompt = document.querySelector("#empty-prompt")
const exportButton = document.querySelector("#export-button")
const yourDataButton = document.querySelector("#yourdata-button")
const toast = document.querySelector("#toast")
const forecastShell = document.querySelector("#forecast-shell")
const chartDisplayButton = document.querySelector("#chart-display-button")
const chartDisplayPanel = document.querySelector("#chart-display-panel")
const valueLabelSize = document.querySelector("#value-label-size")
const valueLabelSizeOutput = document.querySelector("#value-label-size-output")
const filterArea = document.querySelector("#filter-area")
const filterButton = document.querySelector("#filter-button")
const filterPanel = document.querySelector("#filter-panel")
const filterChipList = document.querySelector("#filter-chip-list")
const assumptionsButton = document.querySelector("#assumptions-open")
const assumptionsPanel = document.querySelector("#assumptions-panel")
const assumptionsClose = document.querySelector("#assumptions-close")
const videosButton = document.querySelector("#videos-open")
const videosPanel = document.querySelector("#videos-panel")
const videosClose = document.querySelector("#videos-close")
let toastTimer
let forecastChart

function setReferencePanel(panel) {
  const previousButton = assumptionsPanel.hidden ? videosButton : assumptionsButton
  assumptionsPanel.hidden = panel !== "assumptions"
  videosPanel.hidden = panel !== "videos"
  forecastShell.classList.toggle("reference-open", panel !== null)
  assumptionsButton.setAttribute("aria-expanded", String(panel === "assumptions"))
  videosButton.setAttribute("aria-expanded", String(panel === "videos"))
  if (panel === "assumptions") assumptionsClose.focus()
  else if (panel === "videos") videosClose.focus()
  else previousButton.focus()
}
assumptionsButton.addEventListener("click", () => setReferencePanel(assumptionsPanel.hidden ? "assumptions" : null))
assumptionsClose.addEventListener("click", () => setReferencePanel(null))
videosButton.addEventListener("click", () => setReferencePanel(videosPanel.hidden ? "videos" : null))
videosClose.addEventListener("click", () => setReferencePanel(null))

function reconcileSupportActions() {
  document.querySelectorAll(".topbar-actions #support-open").forEach((link) => link.remove())
  const feedbackButton = document.querySelector("#feedback-open")
  if (feedbackButton && !feedbackButton.querySelector("span")) {
    const label = document.createElement("span")
    label.textContent = "Feedback"
    feedbackButton.append(label)
  }
}
const topbarActions = document.querySelector(".topbar-actions")
new MutationObserver(reconcileSupportActions).observe(topbarActions, { childList: true })
window.addEventListener("load", reconcileSupportActions)

const analysisPanel = document.querySelector(".analysis-panel")
new ResizeObserver(([entry]) => {
  analysisPanel.style.setProperty("--selected-filters-height", `${entry.target.getBoundingClientRect().height}px`)
}).observe(document.querySelector(".selected-filters"))

const selectedValues = (name) => [...document.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value)

function sampleValue(seriesIndex, yearIndex, name) {
  const seed = [...name].reduce((total, character) => total + character.charCodeAt(0), 0)
  const step = yearIndex
  const base = [81, 19, 8, 41, 28, 63][seriesIndex % 6]
  const slope = [-0.74, 1.12, 1.65, -0.62, 0.86, -1.08][seriesIndex % 6]
  const noise = Math.sin((step + 1) * 12.9898 + (seriesIndex + 1) * 78.233 + seed) * 43758.5453
  const variation = (noise - Math.floor(noise) - 0.5) * 12
  const forecastLift = yearIndex > 16 ? (yearIndex - 16) * ((seriesIndex % 2) ? 0.34 : -0.2) : 0
  return Math.max(3, Math.min(96, Math.round(base + step * slope + variation + forecastLift)))
}

function selectedSeries() {
  return selectedValues("technology").flatMap((technology, index) => selectedValues("market").map((market) => ({
    technology,
    market,
    dash: marketDashes[market],
    color: colors[index % colors.length],
    values: years.map((_, yearIndex) => sampleValue(index, yearIndex, market === "National" ? technology : `${technology} ${market}`)),
  })))
}

const forecastPeriodPlugin = {
  id: "forecastPeriod",
  beforeDraw(chart) {
    const { ctx, chartArea, scales } = chart
    if (!chartArea) return
    const forecastX = scales.x.getPixelForValue(years.indexOf(2026))
    ctx.save()
    ctx.fillStyle = "rgba(22, 89, 243, 0.035)"
    ctx.fillRect(forecastX, chartArea.top, chartArea.right - forecastX, chartArea.bottom - chartArea.top)
    ctx.restore()
  },
  beforeDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart
    if (!chartArea) return
    const forecastX = scales.x.getPixelForValue(years.indexOf(2026))
    ctx.save()
    ctx.strokeStyle = "#a9c6ff"
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(forecastX, chartArea.top)
    ctx.lineTo(forecastX, chartArea.bottom)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = "#6a7282"
    ctx.font = "500 14px Roboto, Arial, sans-serif"
    ctx.textAlign = "center"
    ctx.fillText("Actuals", (chartArea.left + forecastX) / 2, chartArea.top - 14)
    ctx.fillText("Forecasts", (forecastX + chartArea.right) / 2, chartArea.top - 14)
    ctx.restore()
  },
}

const hoverYearGuidePlugin = {
  id: "hoverYearGuide",
  beforeDatasetsDraw(chart) {
    const activeElements = chart.tooltip?.getActiveElements()
    if (!activeElements?.length) return
    const point = chart.getDatasetMeta(activeElements[0].datasetIndex).data[activeElements[0].index]
    if (!point) return
    const { ctx, chartArea } = chart
    ctx.save()
    ctx.strokeStyle = "#6a7282"
    ctx.lineWidth = 1
    ctx.setLineDash([3, 4])
    ctx.beginPath()
    ctx.moveTo(point.x, chartArea.top)
    ctx.lineTo(point.x, chartArea.bottom)
    ctx.stroke()
    ctx.restore()
  },
}

const pointValuesPlugin = {
  id: "pointValues",
  afterDatasetsDraw(chart) {
    const mode = selectedValues("value-labels")[0]
    if (mode === "none") return
    const { ctx, chartArea } = chart
    const fontSize = Number(valueLabelSize.value)
    const lineHeight = fontSize + 4
    const labels = []
    const pointObstacles = []
    ctx.save()
    ctx.font = `500 ${fontSize}px Roboto, Arial, sans-serif`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.strokeStyle = "#fff"
    ctx.lineWidth = 3
    chart.data.datasets.forEach((dataset, datasetIndex) => {
      if (!chart.isDatasetVisible(datasetIndex)) return
      const meta = chart.getDatasetMeta(datasetIndex)
      meta.data.forEach((point, index) => {
        const markerRadius = Number(dataset.pointRadius) || 0
        const collisionRadius = markerRadius + 4
        pointObstacles.push({
          left: point.x - collisionRadius,
          right: point.x + collisionRadius,
          top: point.y - collisionRadius,
          bottom: point.y + collisionRadius,
        })
        if (mode === "endpoints" && index !== 0 && index !== dataset.data.length - 1) return
        const label = `${dataset.data[index]}%`
        labels.push({
          dataset,
          label,
          point,
          width: Math.ceil(ctx.measureText(label).width) + 8,
          height: lineHeight,
        })
      })
    })

    const overlaps = (a, b) => !(
      a.right <= b.left + 2
      || a.left >= b.right - 2
      || a.bottom <= b.top + 2
      || a.top >= b.bottom - 2
    )
    const placed = []
    labels.sort((a, b) => a.point.x - b.point.x || a.point.y - b.point.y).forEach((item) => {
      const halfWidth = item.width / 2
      const halfHeight = item.height / 2
      const horizontalStep = item.width + 5
      const verticalStep = item.height + 5
      const offsets = [
        [0, -(halfHeight + 8)],
        [0, halfHeight + 8],
        [-horizontalStep, -(halfHeight + 8)],
        [horizontalStep, -(halfHeight + 8)],
        [-horizontalStep, halfHeight + 8],
        [horizontalStep, halfHeight + 8],
        [0, -(halfHeight + verticalStep + 8)],
        [0, halfHeight + verticalStep + 8],
        [-horizontalStep * 1.5, 0],
        [horizontalStep * 1.5, 0],
        [-horizontalStep * 2, -(halfHeight + 8)],
        [horizontalStep * 2, -(halfHeight + 8)],
        [-horizontalStep * 2, halfHeight + 8],
        [horizontalStep * 2, halfHeight + 8],
      ]

      const box = offsets.map(([offsetX, offsetY]) => {
        const x = Math.max(chartArea.left + halfWidth + 2, Math.min(chartArea.right - halfWidth - 2, item.point.x + offsetX))
        const y = Math.max(chartArea.top + halfHeight + 2, Math.min(chartArea.bottom - halfHeight - 2, item.point.y + offsetY))
        return {
          x,
          y,
          left: x - halfWidth,
          right: x + halfWidth,
          top: y - halfHeight,
          bottom: y + halfHeight,
        }
      }).find((candidate) => [...placed, ...pointObstacles].every((obstacle) => !overlaps(candidate, obstacle)))

      if (!box) return
      placed.push(box)
      const shiftedHorizontally = Math.abs(box.x - item.point.x) > 4
      if (shiftedHorizontally) {
        ctx.save()
        ctx.globalAlpha = 0.55
        ctx.strokeStyle = item.dataset.borderColor
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(item.point.x, item.point.y)
        ctx.lineTo(
          box.x < item.point.x ? box.right : box.left,
          box.y < item.point.y ? box.bottom : box.top,
        )
        ctx.stroke()
        ctx.restore()
      }
      ctx.fillStyle = item.dataset.borderColor
      ctx.strokeText(item.label, box.x, box.y)
      ctx.fillText(item.label, box.x, box.y)
    })
    ctx.restore()
  },
}

function renderChart(series) {
  if (!window.Chart) {
    chartCanvas.hidden = true
    emptyPrompt.hidden = true
    chartError.hidden = false
    return
  }

  chartError.hidden = true
  chartCanvas.hidden = false
  emptyPrompt.hidden = Boolean(series.length)
  chartCanvas.setAttribute("aria-label", series.length
    ? `Percentage penetration for ${selectedValues("market").join(", ")}. ${series.length} series from 2009 to 2031.`
    : "Empty percentage penetration chart. Select a market and at least one technology to display a forecast.")

  const pointStyle = selectedValues("point-shape")[0]
  const datasets = series.map((item) => ({
    label: `${item.technology} · ${item.market}`,
    data: item.values,
    borderColor: item.color,
    backgroundColor: item.color,
    borderWidth: 2,
    borderDash: item.dash,
    borderCapStyle: "round",
    borderJoinStyle: "round",
    tension: 0.28,
    fill: false,
    pointRadius: 5,
    pointStyle,
    pointBackgroundColor: years.map((_, index) => index >= forecastStart ? "#fff" : item.color),
    pointBorderColor: years.map((_, index) => index >= forecastStart ? item.color : "#fff"),
    pointBorderWidth: 1.5,
    pointHoverRadius: 7,
    pointHoverBackgroundColor: "#fff",
    pointHoverBorderColor: item.color,
    pointHoverBorderWidth: 2,
  }))

  if (!forecastChart) {
    Chart.defaults.font.family = "Roboto, Arial, sans-serif"
    Chart.defaults.font.size = 14
    Chart.defaults.color = "#6a7282"
    forecastChart = new Chart(chartCanvas, {
      type: "line",
      data: { labels: years, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? false : { duration: 250 },
        layout: { padding: { top: Number(valueLabelSize.value) + 14, right: 12, bottom: 4, left: 8 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#fff",
            titleColor: "#000",
            bodyColor: "#000",
            borderColor: "rgba(28, 39, 55, 0.16)",
            borderWidth: 1,
            titleFont: { size: 14, weight: 500 },
            bodyFont: { size: 14 },
            padding: { top: 8, right: 12, bottom: 8, left: 12 },
            cornerRadius: 6,
            caretSize: 8,
            caretPadding: 8,
            displayColors: true,
            boxPadding: 8,
            callbacks: {
              title: (items) => `${items[0].label} · ${Number(items[0].label) < 2026 ? "Actual" : "Forecast"}`,
              label: (context) => `${context.dataset.label}: ${context.formattedValue}%`,
            },
          },
        },
        scales: {
          x: {
            offset: true,
            border: { display: false },
            grid: { display: false },
            ticks: {
              autoSkip: true,
              maxRotation: 0,
              minRotation: 0,
              color: "#6a7282",
              font: { size: 14 },
            },
          },
          y: {
            min: 0,
            max: 100,
            border: { display: true, color: "rgba(21, 35, 59, 0.18)" },
            ticks: { stepSize: 20, callback: (value) => `${value}%`, padding: 10, color: "#6a7282", font: { size: 14 } },
            grid: { color: "rgba(21, 35, 59, 0.08)", lineWidth: 1, drawTicks: false },
          },
        },
      },
      plugins: [forecastPeriodPlugin, hoverYearGuidePlugin, pointValuesPlugin],
    })
    return
  }

  forecastChart.data.labels = years
  forecastChart.data.datasets = datasets
  forecastChart.options.layout.padding.top = Number(valueLabelSize.value) + 14
  forecastChart.update("none")
}

function renderFilterChips() {
  const fragment = document.createDocumentFragment()
  const pointSymbol = document.querySelector('input[name="point-shape"]:checked + span svg').innerHTML
  const selections = [
    { type: "product", label: "Product", value: "MTM 18+" },
    ...selectedValues("market").map((value) => ({ type: "market", label: "Market", value })),
    ...selectedValues("technology").map((value, index) => ({ type: "technology", label: "Technology", value, color: colors[index % colors.length] })),
  ]

  selections.forEach(({ type, label, value, color }) => {
    const chip = document.createElement("span")
    chip.className = `filter-chip ${type}`
    const category = document.createElement("span")
    category.className = type === "product" ? "filter-category-icon" : "filter-legend-key"
    category.setAttribute("role", "img")
    category.setAttribute("aria-label", label)
    if (type === "product") {
      category.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2" /><path d="m4 5 2-3h12l2 3M8 9a4 4 0 0 0 8 0" /></svg>'
    } else if (type === "market") {
      category.innerHTML = `<svg class="chip-market-line" viewBox="0 0 24 8" aria-hidden="true"><line x1="0" y1="4" x2="24" y2="4" stroke-dasharray="${marketDashes[value].join(" ")}" /></svg>`
    } else {
      category.innerHTML = `<svg class="chip-technology-marker" viewBox="4 4 16 16" style="--series-color:${color}" aria-hidden="true">${pointSymbol}</svg>`
    }
    const name = document.createElement("span")
    name.textContent = value
    chip.append(category, name)

    if (type !== "product") {
      const removeButton = document.createElement("button")
      removeButton.type = "button"
      removeButton.setAttribute("aria-label", `Remove ${label.toLowerCase()} filter ${value}`)
      removeButton.dataset.filterName = type
      removeButton.dataset.filterValue = value
      removeButton.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" /></svg>'
      chip.append(removeButton)
    }

    fragment.append(chip)
  })

  filterChipList.replaceChildren(fragment)
}

function render() {
  const markets = selectedValues("market")
  const technologies = selectedValues("technology")
  const series = markets.length && technologies.length ? selectedSeries() : []

  renderFilterChips()
  renderChart(series)
  exportButton.disabled = !series.length
  yourDataButton.disabled = !series.length
}

function showToast(message) {
  toast.textContent = message
  toast.classList.add("visible")
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200)
}

document.querySelectorAll('input[name="market"], input[name="technology"]').forEach((input) => {
  input.addEventListener("change", render)
})

function setFilterPanelOpen(open, { focus = false } = {}) {
  filterButton.setAttribute("aria-expanded", String(open))
  filterButton.setAttribute("aria-label", open ? "Hide forecasting filters" : "Show forecasting filters")
  filterButton.dataset.tooltip = open ? "Hide filters" : "Show filters"
  filterPanel.setAttribute("aria-hidden", String(!open))
  filterPanel.classList.toggle("open", open)
  filterArea.classList.toggle("open", open)
  filterButton.classList.toggle("active", open)
  if (focus) filterButton.focus()
}

filterButton.addEventListener("click", () => {
  setFilterPanelOpen(filterButton.getAttribute("aria-expanded") !== "true")
})
filterChipList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("button[data-filter-name]")
  if (!removeButton) return
  const input = [...document.querySelectorAll(`input[name="${removeButton.dataset.filterName}"]`)]
    .find((option) => option.value === removeButton.dataset.filterValue)
  if (input) {
    input.checked = false
    render()
    filterButton.focus()
  }
})

exportButton.addEventListener("click", () => {
  const markets = selectedValues("market")
  const series = selectedSeries()
  const rows = [
    ["Data status", "Illustrative prototype values", "", "", ""],
    ["Markets", markets.join("; "), "", "", ""],
    ["Technology", "Market", "Year", "Period", "Penetration (%)"],
    ...series.flatMap((item) => item.values.map((value, index) => [
      item.technology,
      item.market,
      years[index],
      years[index] < 2026 ? "Actual" : "Forecast",
      value,
    ])),
  ]
  const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n")
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = "forecasting-preview.csv"
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
})

yourDataButton.addEventListener("click", () => {
  showToast("Prototype only: adding forecasts to YourData is not connected.")
})

function positionChartDisplay() {
  if (!chartDisplayPanel.matches(":popover-open")) return
  const anchor = chartDisplayButton.getBoundingClientRect()
  const panel = chartDisplayPanel.getBoundingClientRect()
  const margin = parseFloat(getComputedStyle(analysisPanel).paddingRight)
  const headerBottom = document.querySelector(".topbar").getBoundingClientRect().bottom
  const footerTop = document.querySelector(".analysis-footer").getBoundingClientRect().top
  chartDisplayPanel.style.left = `${Math.max(margin, anchor.right - panel.width)}px`
  chartDisplayPanel.style.top = `${Math.max(headerBottom + 8, Math.min(anchor.bottom + 8, footerTop - panel.height - 8))}px`
}

chartDisplayPanel.addEventListener("toggle", (event) => {
  chartDisplayButton.setAttribute("aria-expanded", String(event.newState === "open"))
  positionChartDisplay()
})
new ResizeObserver(positionChartDisplay).observe(chartDisplayPanel)
window.addEventListener("resize", positionChartDisplay)
valueLabelSize.addEventListener("input", () => {
  valueLabelSizeOutput.value = `${valueLabelSize.value} px`
  if (forecastChart) {
    forecastChart.options.layout.padding.top = Number(valueLabelSize.value) + 14
    forecastChart.update("none")
  }
})
chartDisplayPanel.addEventListener("change", (event) => {
  if (event.target.name === "point-shape") renderFilterChips()
  if (forecastChart) {
    const pointStyle = selectedValues("point-shape")[0]
    forecastChart.data.datasets.forEach((dataset) => { dataset.pointStyle = pointStyle })
    forecastChart.update()
  }
  positionChartDisplay()
})

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && chartDisplayPanel.matches(":popover-open")) {
    event.preventDefault()
    chartDisplayPanel.hidePopover()
    chartDisplayButton.focus()
    return
  }
  if (event.key === "Escape" && (!assumptionsPanel.hidden || !videosPanel.hidden)) {
    event.preventDefault()
    setReferencePanel(null)
    return
  }
  if (event.key === "Escape" && filterButton.getAttribute("aria-expanded") === "true") {
    setFilterPanelOpen(false, { focus: true })
  }
})

function toggleNav() {
  const expanded = forecastShell.classList.toggle("nav-open")
  localStorage.setItem("mtm-nav-open", String(expanded))
  document.querySelector("#collapse-button").setAttribute("aria-expanded", String(expanded))
  document.querySelector("#collapse-button").setAttribute("aria-label", `${expanded ? "Collapse" : "Expand"} navigation`)
  document.querySelector("#mobile-menu").setAttribute("aria-expanded", String(expanded))
  document.querySelector("#mobile-menu").setAttribute("aria-label", `${expanded ? "Close" : "Open"} navigation`)
}
document.querySelector("#collapse-button").addEventListener("click", toggleNav)
document.querySelector("#mobile-menu").addEventListener("click", toggleNav)

function setProfileMenu(open) {
  document.querySelector("#profile-card").classList.toggle("open", open)
  document.querySelector("#profile-button").setAttribute("aria-expanded", String(open))
}
document.querySelector("#profile-button").addEventListener("click", () => {
  setProfileMenu(!document.querySelector("#profile-card").classList.contains("open"))
})
document.querySelector("#logout-button").addEventListener("click", () => setProfileMenu(false))
document.addEventListener("click", (event) => {
  if (!event.target.closest("#profile-card")) setProfileMenu(false)
})

document.querySelector("#grid-toggle")?.addEventListener("click", (event) => {
  const visible = event.currentTarget.getAttribute("aria-pressed") !== "true"
  event.currentTarget.setAttribute("aria-pressed", String(visible))
  event.currentTarget.classList.toggle("active", visible)
  document.querySelector("#grid-overlay").setAttribute("aria-hidden", String(!visible))
  document.querySelector("#grid-overlay").classList.toggle("visible", visible)
})

render()
