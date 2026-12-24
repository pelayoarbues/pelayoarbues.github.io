function repairExplorerA11y() {
  for (const explorer of document.querySelectorAll(".explorer")) {
    explorer.removeAttribute("aria-expanded")
    const content = explorer.querySelector(".explorer-content")
    content?.removeAttribute("aria-expanded")

    const collapsed = explorer.classList.contains("collapsed")
    const expanded = collapsed ? "false" : "true"
    for (const button of explorer.querySelectorAll(".explorer-toggle")) {
      button.setAttribute("aria-expanded", expanded)
      if (content?.id) button.setAttribute("aria-controls", content.id)
    }
  }

  for (const svg of document.querySelectorAll("button svg[aria-label]")) {
    svg.removeAttribute("aria-label")
    svg.setAttribute("aria-hidden", "true")
  }
}

function scheduleRepair() {
  repairExplorerA11y()
  // Explorer writes aria-expanded onto the panel during its own nav handler.
  queueMicrotask(repairExplorerA11y)
  window.setTimeout(repairExplorerA11y, 0)
}

document.addEventListener("nav", scheduleRepair)
document.addEventListener("render", scheduleRepair)
document.addEventListener("click", (event) => {
  const target = event.target
  if (target instanceof Element && target.closest(".explorer-toggle")) {
    window.setTimeout(repairExplorerA11y, 0)
  }
})
scheduleRepair()
