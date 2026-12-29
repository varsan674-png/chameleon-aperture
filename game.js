const colors = {
  red: { channels: ["red"], beam: "#ff6874", label: "red" },
  green: { channels: ["green"], beam: "#5be1a1", label: "green" },
  blue: { channels: ["blue"], beam: "#70aaff", label: "blue" },
  white: { channels: ["red", "green", "blue"], beam: "#f0f3f5", label: "white" },
};

const targets = {
  upper: { color: "blue", absorbed: "red", name: "blue" },
  lower: { color: "red", absorbed: "green", name: "red" },
};

const railCost = 18;
const railCount = 3;
const minimumBrightness = 35;

let selectedAperture = "white";
let selectedRoute = "upper";
let litTargets = new Set();

const apertureControls = document.querySelector("#aperture-controls");
const routeControls = document.querySelector("#route-controls");
const launchButton = document.querySelector("#launch-button");
const resetButton = document.querySelector("#reset-button");
const statusMessage = document.querySelector("#status-message");
const brightnessValue = document.querySelector("#brightness-value");
const meterFill = document.querySelector("#meter-fill");
const targetCount = document.querySelector("#target-count");

function setSelection(container, attribute, value) {
  container.querySelectorAll("button").forEach((button) => {
    const selected = button.dataset[attribute] === value;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function setStatus(message, type = "") {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("success", type === "success");
  statusMessage.classList.toggle("error", type === "error");
}

function updateTargets() {
  document.querySelector(".target-blue").classList.toggle("lit", litTargets.has("upper"));
  document.querySelector(".target-red").classList.toggle("lit", litTargets.has("lower"));
  targetCount.innerHTML = `${litTargets.size} <span>/ 2 lit</span>`;

  if (litTargets.size === 2) {
    launchButton.disabled = true;
    setStatus("Both targets are lit. You solved the level!", "success");
  }
}

function clearBeam() {
  document.querySelectorAll(".route-rail").forEach((rail) => {
    rail.classList.remove("lit");
    rail.style.removeProperty("--beam-color");
  });
}

function launchBeam() {
  if (litTargets.size === 2) {
    return;
  }

  clearBeam();

  const aperture = colors[selectedAperture];
  const target = targets[selectedRoute];
  const remainingChannels = aperture.channels.filter((channel) => channel !== target.absorbed);
  const remainingBrightness = 100 - railCost * railCount;
  const routeClass = selectedRoute === "upper" ? ".route-upper" : ".route-lower";

  document.querySelectorAll(routeClass).forEach((rail) => {
    rail.classList.add("lit");
    rail.style.setProperty("--beam-color", aperture.beam);
  });
  brightnessValue.textContent = `${remainingBrightness}%`;
  meterFill.style.width = `${remainingBrightness}%`;

  const exactColorMatch = remainingChannels.length === 1 && remainingChannels[0] === target.color;
  if (remainingBrightness < minimumBrightness) {
    setStatus(`The beam faded to ${remainingBrightness}% before reaching the ${target.name} target.`, "error");
    return;
  }

  if (!exactColorMatch) {
    const filteredColor = remainingChannels.length ? remainingChannels.join(" and ") : "no color";
    setStatus(`The ${target.name} target needs pure ${target.name} light; this route leaves ${filteredColor}.`, "error");
    return;
  }

  if (litTargets.has(selectedRoute)) {
    setStatus(`The ${target.name} target is already lit. Choose the other rail to finish the level.`);
    return;
  }

  litTargets.add(selectedRoute);
  updateTargets();
  if (litTargets.size < 2) {
    setStatus(`Nice! The ${target.name} target is lit. Switch rails and choose the other target's color.`, "success");
  }
}

function resetLevel() {
  selectedAperture = "white";
  selectedRoute = "upper";
  litTargets = new Set();
  launchButton.disabled = false;
  brightnessValue.textContent = "100%";
  meterFill.style.width = "100%";
  clearBeam();
  setSelection(apertureControls, "aperture", selectedAperture);
  setSelection(routeControls, "route", selectedRoute);
  updateTargets();
  setStatus("White light contains all three colors. Pick a pure color to match a target.");
}

apertureControls.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-aperture]");
  if (!button) {
    return;
  }
  selectedAperture = button.dataset.aperture;
  setSelection(apertureControls, "aperture", selectedAperture);
});

routeControls.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-route]");
  if (!button) {
    return;
  }
  selectedRoute = button.dataset.route;
  setSelection(routeControls, "route", selectedRoute);
});

launchButton.addEventListener("click", launchBeam);
resetButton.addEventListener("click", resetLevel);
