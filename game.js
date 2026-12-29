const colors = {
  red: { channels: ["red"], beam: "#ff6874", label: "red" },
  green: { channels: ["green"], beam: "#5be1a1", label: "green" },
  blue: { channels: ["blue"], beam: "#70aaff", label: "blue" },
  white: { channels: ["red", "green", "blue"], beam: "#f0f3f5", label: "white" },
};

const levelTwoTargets = {
  upper: { color: "blue", name: "blue" },
  lower: { color: "red", name: "red" },
};

const levelTwoSilhouettes = {
  moth: { name: "Moth", focus: 25 },
  frog: { name: "Frog", focus: 60 },
  gecko: { name: "Gecko", focus: 85 },
};
const focusTolerance = 6;
const levelTwoDuration = 45;
const beaconScore = 50;
const silhouetteScore = 100;

const railCost = 18;
const railCount = 3;
const minimumBrightness = 35;
const beamDuration = 1.5;
let jungleLightDuration = 90;
let jungleLightEnabled = false;
const predatorPosition = { x: 410, y: 145 };
const predatorDetectionRadius = 74;
const predatorAlertRadius = 36;
const boardWidth = 760;
const boardHeight = 340;
const initialJunctionPositions = {
  1: { x: 290, y: 170 },
  2: { x: 160, y: 90 },
};
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let selectedAperture = "white";
let selectedRoute = "upper";
let selectedFocus = 50;
let currentLevel = 1;
let levelTwoUnlocked = false;
let targets = { upper: levelTwoTargets.upper };
let silhouetteTargets = { moth: { name: "Moth", focus: 80 } };
let selectedSilhouette = "moth";
let junctionPosition = { ...initialJunctionPositions[1] };
let litTargets = new Set();
let capturedSilhouettes = new Set();
let activeBeam = null;
let previousFrameTime = 0;
let animationFrameId = null;
let pigments = { upper: "red", lower: "green" };
const nodeCharges = { upper: true, lower: true };
let adjustingFocusWithPointer = false;
let jungleLightRemaining = jungleLightDuration;
let jungleLightStarted = false;
let jungleLightExpired = false;
let gameOutcome = "playing";
let jungleLightLastTimestamp = null;
let predatorState = "dormant";
let predatorAlertHoldRemaining = 0;
let audioContext = null;
let soundEnabled = true;
let audioUnavailable = false;

const apertureControls = document.querySelector("#aperture-controls");
const routeControls = document.querySelector("#route-controls");
const routeControlGroup = document.querySelector("#route-control-group");
const pigmentControls = document.querySelector("#pigment-controls");
const silhouetteControls = document.querySelector("#silhouette-controls");
const silhouetteOptions = document.querySelector(".silhouette-options");
const launchButton = document.querySelector("#launch-button");
const captureButton = document.querySelector("#capture-button");
const soundToggle = document.querySelector("#sound-toggle");
const nextLevelButton = document.querySelector("#next-level-button");
const resetButton = document.querySelector("#reset-button");
const resultRestartButton = document.querySelector("#result-restart-button");
const statusMessage = document.querySelector("#status-message");
const levelPill = document.querySelector("#level-number");
const levelName = document.querySelector("#level-name");
const levelIntro = document.querySelector("#level-intro");
const objectiveTitle = document.querySelector("#objective-title");
const gameResult = document.querySelector("#game-result");
const gameResultTitle = document.querySelector("#game-result-title");
const gameResultMessage = document.querySelector("#game-result-message");
const boardDescription = document.querySelector("#board-description");
const captureHeading = document.querySelector("#capture-heading");
const silhouetteHint = document.querySelector("#silhouette-hint");
const focusHint = document.querySelector("#focus-hint");
const levelRulesHeading = document.querySelector("#level-rules-heading");
const levelRulesCopy = document.querySelector("#level-rules-copy");
const levelNote = document.querySelector("#level-note");
const brightnessValue = document.querySelector("#brightness-value");
const meterFill = document.querySelector("#meter-fill");
const lightCountdown = document.querySelector(".light-countdown");
const lightCountdownValue = document.querySelector("#light-countdown-value");
const lightCountdownStatus = document.querySelector("#light-countdown-status");
const lightCountdownTrack = document.querySelector("#light-countdown-track");
const lightCountdownFill = document.querySelector("#light-countdown-fill");
const boardWrap = document.querySelector(".board-wrap");
const targetCount = document.querySelector("#target-count");
const silhouetteCount = document.querySelector("#silhouette-count");
const scoreValue = document.querySelector("#score-value");
const chargeHUD = document.querySelector("#charge-hud");
const silhouetteFocusStatus = document.querySelector("#silhouette-focus-status");
const tutorialGuide = document.querySelector("#tutorial-guide");
const board = document.querySelector(".board");
const effectsCanvas = document.querySelector("#board-effects");
const effectsContext = effectsCanvas.getContext("2d");
const predatorEyes = document.querySelector("#predator-eyes");
const predatorStatus = document.querySelector("#predator-status");
const predatorHUD = document.querySelector("#predator-hud");
const predatorLevelLabel = document.querySelector("#predator-level-label");
const predatorLevelMeter = document.querySelector("#predator-level-meter");
const predatorPupils = [...document.querySelectorAll(".predator-pupil")];
const conflictStatus = document.querySelector("#conflict-status");
const focusSlider = document.querySelector("#iris-focus");
const focusPresets = document.querySelector("#focus-presets");
const focusValue = document.querySelector("#focus-value");
const irisOpening = document.querySelector("#iris-opening");
const irisCore = document.querySelector("#iris-core");
const irisDisplay = document.querySelector("#iris-pointer-control");
const junctionNode = document.querySelector("#junction-node");
const networkStatus = document.querySelector("#network-status");
const networkNodes = [
  { id: "source", element: document.querySelector("#source-node") },
  { id: "junction", element: junctionNode },
  { id: "upper-filter", element: document.querySelector("#upper-filter-node") },
  { id: "lower-filter", element: document.querySelector("#lower-filter-node") },
  { id: "blue-target", element: document.querySelector("#blue-target-node") },
  { id: "red-target", element: document.querySelector("#red-target-node") },
];
const networkRails = [
  { id: "rail-source-junction", label: "source rail", endpoints: ["source", "junction"] },
  { id: "rail-junction-upper", label: "upper filter rail", endpoints: ["junction", "upper-filter"] },
  { id: "rail-upper-target", label: "upper target rail", endpoints: ["upper-filter", "blue-target"] },
  { id: "rail-junction-lower", label: "lower filter rail", endpoints: ["junction", "lower-filter"] },
  { id: "rail-lower-target", label: "lower target rail", endpoints: ["lower-filter", "red-target"] },
  { id: "rail-pigment-bridge", label: "pigment bridge", endpoints: ["upper-filter", "lower-filter"] },
].map((rail) => ({ ...rail, element: document.querySelector(`#${rail.id}`) }));
const ambientParticles = Array.from({ length: 30 }, () => ({
  x: 18 + Math.random() * (boardWidth - 36),
  y: 16 + Math.random() * (boardHeight - 32),
  radius: 0.6 + Math.random() * 1.5,
  speed: 3 + Math.random() * 9,
  phase: Math.random() * Math.PI * 2,
}));

function setSelection(container, attribute, value) {
  container.querySelectorAll("button").forEach((button) => {
    const selected = button.dataset[attribute] === value;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function updatePredatorHUD(state) {
  const levels = {
    dormant: { value: 0, label: "QUIET", description: "Quiet" },
    watch: { value: 1, label: "WATCH", description: "Watching" },
    alert: { value: 2, label: "ALERT", description: "Alert" },
  };
  const level = levels[state];
  predatorHUD.classList.remove("watch", "alert");
  if (state !== "dormant") {
    predatorHUD.classList.add(state);
  }
  predatorLevelLabel.textContent = level.label;
  predatorLevelMeter.dataset.level = state;
  predatorLevelMeter.setAttribute("aria-valuenow", String(level.value));
  predatorLevelMeter.setAttribute("aria-valuetext", level.description);
}

function setStatus(message, type = "") {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("success", type === "success");
  statusMessage.classList.toggle("error", type === "error");
}

function loadLevel(level) {
  if (level === 2 && !levelTwoUnlocked) {
    return;
  }
  currentLevel = level;
  targets = level === 1
    ? { upper: levelTwoTargets.upper }
    : { ...levelTwoTargets };
  silhouetteTargets = level === 1
    ? { moth: { name: "Moth", focus: 80 } }
    : { ...levelTwoSilhouettes };
  jungleLightEnabled = level === 2;
  jungleLightDuration = level === 2 ? levelTwoDuration : 90;

  levelPill.textContent = level === 1 ? "LEVEL 01" : "LEVEL 02";
  levelName.textContent = level === 1 ? "Gentle first light" : "Canopy circuit";
  levelIntro.textContent = level === 1
    ? "A quiet first lesson: focus one jungle silhouette, then guide a beam through a single pigment node."
    : "Route light through the two-filter network, capture three silhouettes, and avoid alerting the predators.";
  objectiveTitle.textContent = level === 1
    ? "Focus the moth and light the beacon"
    : "Light both beacons and capture every silhouette";
  boardDescription.textContent = level === 1
    ? "A calm first lesson: follow the single upper rail from the source, through one charged red-absorbing pigment node, to the blue beacon. Focus and capture the moth."
    : "A two-route jungle network: guide blue through the upper red-absorbing node and red through the lower green-absorbing node. Reposition the junction to avoid the predator's alert zone. Three silhouettes need different focus settings.";
  captureHeading.textContent = level === 1 ? "Capture the moth" : "Capture jungle silhouettes";
  silhouetteHint.textContent = level === 1
    ? "Focus the moth first, then light the beacon to unlock capture. There is no timer in this lesson."
    : "Match the iris focus to each silhouette and capture all three before the light fades.";
  focusHint.textContent = level === 1
    ? "Set focus to 80% to sharpen the moth. Drag the iris: top is focused, bottom is wide."
    : "Use a quick focus preset or slider for each silhouette; higher focus reduces rail fade.";
  tutorialGuide.textContent = level === 1
    ? "Step 1 · Focus the iris to 80% until the moth comes into focus."
    : "Level 2 · Reroute around the predator's alert zone, light both beacons, and capture all three silhouettes.";
  levelRulesHeading.textContent = level === 1 ? "First lesson" : "Canopy circuit";
  levelRulesCopy.textContent = level === 1
    ? "Set the iris to 80% to focus the moth. Choose blue light and send it along the single route; the charged red-absorbing pigment node lets blue pass through to the beacon. Capture the moth to complete Level 1."
    : "Move the junction to route beams around the predator's alert zone. Send pure blue through the upper red filter and pure red through the lower green filter, then capture all three silhouettes at their matching focus settings. Maximum predator alert ends the run.";
  levelNote.textContent = level === 1
    ? "Hidden eyes watch for beams inside their detection zone; alerts have no penalty in this lesson. Take your time—there is no countdown."
    : "You have 45 seconds. A predator ALERT or faded light ends the run; matching charged nodes sharing a rail cost beam brightness.";

  routeControlGroup.hidden = level === 1;
  pigmentControls.hidden = level === 1;
  focusPresets.hidden = level === 1;
  chargeHUD.hidden = level === 1;
  networkStatus.hidden = level === 1;
  conflictStatus.hidden = level === 1;
  lightCountdown.hidden = level === 1;
  silhouetteOptions.classList.toggle("multi-target", level === 2);
  lightCountdownTrack.setAttribute("aria-valuemax", String(jungleLightDuration));
  document.querySelectorAll(".lesson-hidden").forEach((element) => {
    element.classList.toggle("lesson-hidden", level === 1);
  });
  silhouetteControls.querySelectorAll("button[data-silhouette]").forEach((button) => {
    button.hidden = !Object.prototype.hasOwnProperty.call(silhouetteTargets, button.dataset.silhouette);
  });
  junctionNode.setAttribute("tabindex", level === 2 ? "0" : "-1");
  junctionNode.setAttribute("role", level === 2 ? "group" : "img");
  junctionNode.setAttribute(
    "aria-label",
    level === 2 ? "Move the junction with the arrow keys" : "Fixed junction for the first lesson",
  );
  launchButton.childNodes[0].textContent = level === 1 ? "Send blue light " : "Launch beam ";
  launchButton.hidden = false;
  nextLevelButton.hidden = true;
  resetLevel();
}

function updateLightCountdown() {
  const remainingSeconds = Math.max(0, Math.ceil(jungleLightRemaining));
  const remainingRatio = jungleLightRemaining / jungleLightDuration;
  lightCountdownFill.style.transform = `scaleX(${remainingRatio})`;
  if (lightCountdownValue.dataset.seconds !== String(remainingSeconds)) {
    lightCountdownValue.dataset.seconds = String(remainingSeconds);
    lightCountdownValue.textContent = `${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, "0")}`;
    lightCountdownTrack.setAttribute("aria-valuenow", String(remainingSeconds));
    lightCountdownTrack.setAttribute("aria-valuemax", String(jungleLightDuration));
  }
  const lowLight = (jungleLightStarted || (gameOutcome === "lost" && jungleLightExpired))
    && remainingSeconds <= 20;
  lightCountdown.classList.toggle("low-light", lowLight);
  boardWrap.style.setProperty("--light-fade", String(((1 - remainingRatio) * 0.68).toFixed(3)));

  const message = gameOutcome === "won"
    ? "Victory · jungle light secured."
    : gameOutcome === "lost"
      ? jungleLightExpired
        ? "Defeat · the jungle light faded."
        : "Defeat · predator alert reached its maximum."
      : jungleLightStarted
        ? "Capture all silhouettes before the light fades."
        : "Countdown starts with your first move.";
  if (lightCountdownStatus.textContent !== message) {
    lightCountdownStatus.textContent = message;
  }
}

function startLightCountdown() {
  if (!jungleLightEnabled || jungleLightStarted || gameOutcome !== "playing") {
    return;
  }
  jungleLightStarted = true;
  jungleLightLastTimestamp = performance.now();
  updateLightCountdown();
}

function expireJungleLight() {
  if (gameOutcome !== "playing") {
    return;
  }
  jungleLightExpired = true;
  jungleLightRemaining = 0;
  finishGame("lost", "The jungle light faded before the level was complete.");
}

function finishGame(outcome, message) {
  if (gameOutcome !== "playing") {
    return;
  }
  gameOutcome = outcome;
  if (outcome === "won" && currentLevel === 1) {
    levelTwoUnlocked = true;
  }
  jungleLightStarted = false;
  jungleLightLastTimestamp = null;
  activeBeam = null;
  clearBeam();
  setControlsDisabled(true);
  launchButton.disabled = true;
  captureButton.disabled = true;
  nextLevelButton.hidden = currentLevel !== 1 || !levelTwoUnlocked;
  launchButton.hidden = outcome === "won" && currentLevel === 1;
  resetButton.hidden = true;
  gameResult.classList.toggle("victory", outcome === "won");
  gameResult.classList.toggle("defeat", outcome === "lost");
  gameResultTitle.textContent = outcome === "won" ? "VICTORY" : "DEFEAT";
  gameResultMessage.textContent = message;
  gameResult.hidden = false;
  updateLightCountdown();
  setStatus(message, outcome === "won" ? "success" : "error");
}

function updateScore() {
  scoreValue.textContent = String(
    litTargets.size * beaconScore + capturedSilhouettes.size * silhouetteScore,
  );
}

function updateTargets() {
  document.querySelector(".target-blue").classList.toggle("lit", litTargets.has("upper"));
  document.querySelector(".target-red").classList.toggle("lit", litTargets.has("lower"));
  targetCount.innerHTML = `${litTargets.size} <span>/ ${Object.keys(targets).length} lit</span>`;
  updateScore();
  updateSilhouetteFocus();
  updateLevelCompletion();
  if (litTargets.size === Object.keys(targets).length && capturedSilhouettes.size < Object.keys(silhouetteTargets).length) {
    setStatus(
      currentLevel === 1
        ? "Beacon lit. Capture the focused moth to finish the lesson."
        : "Both beacons are lit. Capture the remaining silhouettes before the light fades.",
      "success",
    );
  }
}

function clearBeam() {
  document.querySelectorAll(".route-rail").forEach((rail) => {
    rail.classList.remove("lit");
    rail.style.removeProperty("--beam-color");
  });
}

function setControlsDisabled(disabled) {
  focusSlider.disabled = disabled;
  focusPresets.querySelectorAll("button").forEach((button) => {
    button.disabled = disabled;
  });
  junctionNode.setAttribute("aria-disabled", String(disabled));
  apertureControls.querySelectorAll("button").forEach((button) => {
    button.disabled = disabled;
  });
  routeControls.querySelectorAll("button").forEach((button) => {
    button.disabled = disabled;
  });
  pigmentControls.querySelectorAll("button").forEach((button) => {
    button.disabled = disabled;
  });
  silhouetteControls.querySelectorAll("button").forEach((button) => {
    button.disabled = disabled;
  });
}

function setFocus(value) {
  selectedFocus = Math.max(0, Math.min(100, Number(value)));
  focusSlider.value = String(selectedFocus);
  focusValue.textContent = `${selectedFocus}%`;
  irisOpening.setAttribute("r", String(27 - selectedFocus * 0.14));
  irisOpening.style.color = colors[selectedAperture].beam;
  irisCore.setAttribute("fill", colors[selectedAperture].beam);
  irisCore.style.color = colors[selectedAperture].beam;
  focusPresets.querySelectorAll("button[data-focus-preset]").forEach((button) => {
    const selected = Number(button.dataset.focusPreset) === selectedFocus;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  updateSilhouetteFocus();
  updateLevelCompletion();
}

function updateLevelCompletion() {
  if (gameOutcome !== "playing") {
    return;
  }
  const allTargetsLit = litTargets.size === Object.keys(targets).length;
  const allSilhouettesCaptured = capturedSilhouettes.size === Object.keys(silhouetteTargets).length;
  const selectedSilhouetteFocus = silhouetteTargets[selectedSilhouette].focus;
  const focusReady = Math.abs(selectedFocus - selectedSilhouetteFocus) <= focusTolerance;

  if (currentLevel === 1) {
    const apertureReady = selectedAperture === targets.upper.color;
    launchButton.disabled = Boolean(activeBeam) || allTargetsLit || !focusReady || !apertureReady;
    captureButton.disabled = Boolean(activeBeam) || capturedSilhouettes.has(selectedSilhouette)
      || !focusReady || !allTargetsLit;
    if (!focusReady) {
      tutorialGuide.textContent = "Step 1 · Focus the iris to 80% until the moth comes into focus.";
    } else if (!apertureReady) {
      tutorialGuide.textContent = "Step 2 · Choose blue light. The single charged filter lets blue pass through.";
    } else if (!allTargetsLit) {
      tutorialGuide.textContent = "Step 3 · Send the blue beam along the upper rail to the beacon.";
    } else if (!allSilhouettesCaptured) {
      tutorialGuide.textContent = "Step 4 · Capture the focused moth. Take your time—there is no countdown.";
    } else {
      tutorialGuide.textContent = "Lesson complete · You focused the moth and guided light through one pigment node.";
    }
  } else {
    launchButton.disabled = Boolean(activeBeam) || allTargetsLit || jungleLightExpired;
    captureButton.disabled = Boolean(activeBeam) || capturedSilhouettes.has(selectedSilhouette)
      || !focusReady || jungleLightExpired;
    tutorialGuide.textContent = allTargetsLit
      ? "Both beacons are lit. Capture any remaining silhouettes before the jungle light fades."
      : "Choose the matching route and aperture color, then send beams through the charged pigment nodes.";
  }

  if (allTargetsLit && allSilhouettesCaptured) {
    const victoryMessage = currentLevel === 1
      ? "Lesson complete! You focused the moth and lit the blue beacon."
      : "Canopy circuit complete! Both beacons are lit and every silhouette is captured.";
    tutorialGuide.textContent = currentLevel === 1
      ? "Lesson complete · You focused the moth and guided light through one pigment node."
      : "Level 2 complete · Both beacons are lit and all three silhouettes are captured.";
    finishGame("won", victoryMessage);
  }
}

function updateSilhouetteFocus() {
  Object.entries(silhouetteTargets).forEach(([id, target]) => {
    const difference = Math.abs(selectedFocus - target.focus);
    const inFocus = difference <= focusTolerance;
    const silhouette = document.querySelector(`#silhouette-${id}`);
    silhouette.classList.toggle("selected", id === selectedSilhouette);
    silhouette.classList.toggle("in-focus", inFocus);
    silhouette.classList.toggle("captured", capturedSilhouettes.has(id));
    silhouette.style.setProperty("--silhouette-blur", `${Math.min(6, difference * 0.35)}px`);
    silhouette.style.opacity = capturedSilhouettes.has(id)
      ? "0.95"
      : String(Math.max(0.16, 0.66 - difference / 130));
  });

  const target = silhouetteTargets[selectedSilhouette];
  const difference = Math.abs(selectedFocus - target.focus);
  if (capturedSilhouettes.has(selectedSilhouette)) {
    silhouetteFocusStatus.textContent = `${target.name} captured.`;
  } else if (currentLevel === 1 && difference <= focusTolerance && !litTargets.has("upper")) {
    silhouetteFocusStatus.textContent = `${target.name} is in focus. Light the blue beacon to unlock capture.`;
  } else if (difference <= focusTolerance) {
    silhouetteFocusStatus.textContent = `${target.name} is in focus. Capture is ready.`;
  } else if (difference <= focusTolerance * 2) {
    silhouetteFocusStatus.textContent = `${target.name} is almost in focus. Adjust the iris slightly.`;
  } else {
    silhouetteFocusStatus.textContent = `${target.name} is out of focus. Adjust the iris to find its silhouette.`;
  }
  captureButton.disabled = Boolean(activeBeam) || capturedSilhouettes.has(selectedSilhouette);
}

function updateSilhouetteState() {
  silhouetteCount.textContent = `${capturedSilhouettes.size} / ${Object.keys(silhouetteTargets).length} captured`;
  updateScore();
  silhouetteControls.querySelectorAll("button[data-silhouette]").forEach((button) => {
    const selected = button.dataset.silhouette === selectedSilhouette;
    const captured = capturedSilhouettes.has(button.dataset.silhouette);
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    button.querySelector(".capture-state").textContent = captured ? "Captured" : "Uncaptured";
  });
  updateSilhouetteFocus();
  updateLevelCompletion();
}

function updateSoundToggle() {
  soundToggle.textContent = audioUnavailable ? "Sound unavailable" : soundEnabled ? "Sound on" : "Sound off";
  soundToggle.setAttribute("aria-label", audioUnavailable
    ? "Audio effects unavailable"
    : soundEnabled ? "Mute audio cues" : "Enable audio cues");
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.disabled = audioUnavailable;
}

function disableAudio(message) {
  audioUnavailable = true;
  soundEnabled = false;
  updateSoundToggle();
  setStatus(message, "error");
}

function getAudioContext() {
  if (!soundEnabled || audioUnavailable) {
    return null;
  }

  if (!audioContext) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      disableAudio("Audio effects are unavailable in this browser.");
      return null;
    }
    try {
      audioContext = new AudioContextConstructor();
    } catch {
      disableAudio("Audio effects could not be initialized.");
      return null;
    }
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {
      disableAudio("Audio cues could not start; continue playing without sound.");
    });
  }
  return audioContext;
}

function playTone(frequency, delay, duration, waveform, volume) {
  const context = getAudioContext();
  if (!context) {
    return;
  }

  const startTime = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(envelope);
  envelope.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

function playAudioCue(cue) {
  if (!soundEnabled) {
    return;
  }
  if (cue === "capture") {
    playTone(660, 0, 0.12, "sine", 0.035);
    playTone(880, 0.11, 0.2, "sine", 0.04);
  } else if (cue === "predator-watch") {
    playTone(440, 0, 0.18, "sine", 0.035);
  } else if (cue === "predator-alert") {
    playTone(392, 0, 0.18, "triangle", 0.045);
    playTone(262, 0.12, 0.24, "triangle", 0.045);
  }
}

function captureSilhouette() {
  if (gameOutcome !== "playing" || activeBeam || jungleLightExpired
    || (currentLevel === 1 && !litTargets.has("upper"))
    || capturedSilhouettes.has(selectedSilhouette)) {
    return;
  }
  startLightCountdown();

  const target = silhouetteTargets[selectedSilhouette];
  const difference = Math.abs(selectedFocus - target.focus);
  if (difference > focusTolerance) {
    setStatus(`${target.name} is still blurred. Adjust focus to within ${focusTolerance}% of the target.`, "error");
    return;
  }

  capturedSilhouettes.add(selectedSilhouette);
  const capturedTarget = document.querySelector(`#silhouette-${selectedSilhouette}`);
  capturedTarget.classList.add("capture-burst");
  capturedTarget.addEventListener("animationend", () => {
    capturedTarget.classList.remove("capture-burst");
  }, { once: true });
  playAudioCue("capture");
  updateSilhouetteState();
  if (litTargets.size < Object.keys(targets).length || capturedSilhouettes.size < Object.keys(silhouetteTargets).length) {
    setStatus(`${target.name} captured at ${selectedFocus}% focus.`, "success");
  }
}

function adjustFocusFromPointer(event) {
  if (gameOutcome !== "playing") {
    return;
  }
  startLightCountdown();
  const bounds = irisDisplay.getBoundingClientRect();
  const verticalPosition = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
  setFocus(Math.round((1 - verticalPosition) * 100));
}

function updateJunctionPosition() {
  junctionNode.setAttribute("cx", String(junctionPosition.x));
  junctionNode.setAttribute("cy", String(junctionPosition.y));
  document.querySelector("#junction-label").setAttribute("x", String(junctionPosition.x));
  document.querySelector("#junction-label").setAttribute("y", String(junctionPosition.y + 4));
  document.querySelector("#junction-caption").setAttribute("x", String(junctionPosition.x));
  document.querySelector("#junction-caption").setAttribute("y", String(junctionPosition.y + 48));

  document.querySelector("#rail-source-junction").setAttribute("x2", String(junctionPosition.x));
  document.querySelector("#rail-source-junction").setAttribute("y2", String(junctionPosition.y));
  document.querySelector("#rail-junction-upper").setAttribute("x1", String(junctionPosition.x));
  document.querySelector("#rail-junction-upper").setAttribute("y1", String(junctionPosition.y));
  document.querySelector("#rail-junction-lower").setAttribute("x1", String(junctionPosition.x));
  document.querySelector("#rail-junction-lower").setAttribute("y1", String(junctionPosition.y));
  junctionNode.setAttribute(
    "aria-label",
    currentLevel === 2
      ? `Move junction at ${junctionPosition.x}, ${junctionPosition.y} with arrow keys`
      : "Fixed junction linking the source to the single pigment node",
  );
  updateRailConnections();
}

function pointToSegmentDistance(x, y, line) {
  const x1 = Number(line.getAttribute("x1"));
  const y1 = Number(line.getAttribute("y1"));
  const x2 = Number(line.getAttribute("x2"));
  const y2 = Number(line.getAttribute("y2"));
  const deltaX = x2 - x1;
  const deltaY = y2 - y1;
  const segmentLengthSquared = deltaX * deltaX + deltaY * deltaY;
  const projection = segmentLengthSquared === 0
    ? 0
    : Math.max(0, Math.min(1, ((x - x1) * deltaX + (y - y1) * deltaY) / segmentLengthSquared));
  return Math.hypot(x - (x1 + projection * deltaX), y - (y1 + projection * deltaY));
}

function updateRailConnections() {
  const adjacency = new Map(networkNodes.map((node) => [node.id, new Set()]));
  const connectedNodeIds = new Set();
  const junctionRails = [];
  let connectedRails = 0;

  networkRails.forEach((rail) => {
    const contacts = networkNodes.filter((node) => {
      const x = Number(node.element.getAttribute("cx"));
      const y = Number(node.element.getAttribute("cy"));
      const radius = Number(node.element.getAttribute("r")) + 4;
      return pointToSegmentDistance(x, y, rail.element) <= radius;
    });

    contacts.forEach((node) => connectedNodeIds.add(node.id));
    rail.element.classList.toggle("node-contact", contacts.length >= 2);
    rail.element.classList.toggle("extra-node-contact", contacts.some((node) => (
      node.id === "junction" && !rail.endpoints.includes("junction")
    )));
    if (contacts.length >= 2) {
      connectedRails += 1;
      contacts.forEach((node, index) => {
        contacts.slice(index + 1).forEach((otherNode) => {
          adjacency.get(node.id).add(otherNode.id);
          adjacency.get(otherNode.id).add(node.id);
        });
      });
    }
    if (contacts.some((node) => node.id === "junction")) {
      junctionRails.push(rail);
    }
  });

  networkNodes.forEach((node) => {
    node.element.classList.toggle("rail-connected", connectedNodeIds.has(node.id));
  });

  const reachable = new Set(["source"]);
  const pending = ["source"];
  while (pending.length) {
    const nodeId = pending.pop();
    adjacency.get(nodeId).forEach((neighbor) => {
      if (!reachable.has(neighbor)) {
        reachable.add(neighbor);
        pending.push(neighbor);
      }
    });
  }

  const extraJunctionRails = junctionRails
    .filter((rail) => !rail.endpoints.includes("junction"))
    .map((rail) => rail.label);
  const junctionConnection = extraJunctionRails.length
    ? `junction also contacts ${extraJunctionRails.join(" and ")}`
    : `junction contacts ${junctionRails.length} rails`;
  networkStatus.textContent = `${reachable.size}/${networkNodes.length} nodes linked · ${connectedRails}/${networkRails.length} rails connected · ${junctionConnection}`;
  updateChargeConflicts();
}

function setPigmentSelection(route, channel) {
  document.querySelectorAll(`[data-pigment-route="${route}"]`).forEach((button) => {
    const selected = button.dataset.absorbed === channel;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function updatePigmentDisplay(route) {
  const channel = pigments[route];
  const channelLabel = channel.toUpperCase();
  document.querySelector(`#${route}-filter-label`).textContent = `−${channelLabel[0]}`;
  document.querySelector(`#${route}-pigment-name`).textContent = `absorbs ${channel}`;

  const node = document.querySelector(`.${route}-pigment-node`);
  node.classList.remove("absorbs-red", "absorbs-green", "absorbs-blue");
  node.classList.add(`absorbs-${channel}`);
  node.style.setProperty("--charge-color", colors[channel].beam);
  document.querySelector(`#${route}-charge-indicator`).style.setProperty("--charge-color", colors[channel].beam);
  updateFilterCaption(route);
  updateChargeConflicts();
}

function updateFilterCaption(route) {
  const channel = pigments[route].toUpperCase();
  const charge = nodeCharges[route] ? "CHARGED" : "DEPLETED";
  document.querySelector(`#${route}-filter-caption`).textContent = `${channel} · ${charge}`;
}

function detectChargeConflicts() {
  return networkRails.flatMap((rail) => {
    const chargedPigments = ["upper", "lower"].filter((route) => {
      if (!nodeCharges[route]) {
        return false;
      }
      const node = document.querySelector(`#${route}-filter-node`);
      const x = Number(node.getAttribute("cx"));
      const y = Number(node.getAttribute("cy"));
      const radius = Number(node.getAttribute("r")) + 4;
      return pointToSegmentDistance(x, y, rail.element) <= radius;
    });

    if (chargedPigments.length < 2 || pigments[chargedPigments[0]] !== pigments[chargedPigments[1]]) {
      return [];
    }
    return [{ rail, routes: chargedPigments, color: pigments[chargedPigments[0]] }];
  });
}

function updateChargeConflicts() {
  const conflicts = detectChargeConflicts();
  const activeRoutes = currentLevel === 1 ? ["upper"] : ["upper", "lower"];
  const depletedRoutes = activeRoutes.filter((route) => !nodeCharges[route]);
  const conflictRails = new Set(conflicts.map((conflict) => conflict.rail.id));
  const conflictRoutes = new Set(conflicts.flatMap((conflict) => conflict.routes));

  networkRails.forEach((rail) => {
    rail.element.classList.toggle("charge-conflict", conflictRails.has(rail.id));
  });
  ["upper", "lower"].forEach((route) => {
    const node = document.querySelector(`#${route}-filter-node`);
    const indicator = document.querySelector(`#${route}-charge-indicator`);
    const button = document.querySelector(`[data-charge-route="${route}"]`);
    node.classList.toggle("charge-conflicted", conflictRoutes.has(route));
    indicator.classList.toggle("conflicted", conflictRoutes.has(route));
    button.classList.toggle("conflicted", conflictRoutes.has(route));
  });

  if (conflicts.length) {
    const colorsInConflict = [...new Set(conflicts.map((conflict) => conflict.color))].join(" and ");
    const penalty = conflicts.length * 18;
    conflictStatus.textContent = `Charge warning: matching charged ${colorsInConflict} nodes share a rail. Next beam loses ${penalty}% brightness.`;
  } else {
    if (depletedRoutes.length) {
      const depletedNames = depletedRoutes.map((route) => `${route} pigment node`);
      conflictStatus.textContent = `Charge warning: ${depletedNames.join(" and ")}${depletedRoutes.length === 1 ? " is" : " are"} depleted. Recharge before the next beam.`;
    } else {
      conflictStatus.textContent = `Charge stable · ${activeRoutes.length} pigment node${activeRoutes.length === 1 ? "" : "s"} charged.`;
    }
  }
  const chargeWarning = conflicts.length > 0 || depletedRoutes.length > 0;
  chargeHUD.classList.toggle("warning", chargeWarning);
  conflictStatus.classList.toggle("active", chargeWarning);
  return conflicts;
}

function setNodeCharge(route, charged) {
  nodeCharges[route] = charged;
  const state = charged ? "charged" : "depleted";
  const node = document.querySelector(`.${route}-pigment-node`);
  const indicator = document.querySelector(`#${route}-charge-indicator`);
  const button = document.querySelector(`[data-charge-route="${route}"]`);
  const routeName = route === "upper" ? "Upper" : "Lower";

  node.classList.toggle("node-charged", charged);
  node.classList.toggle("node-depleted", !charged);
  indicator.classList.toggle("charged", charged);
  button.textContent = charged ? "Charged" : "Depleted";
  button.setAttribute("aria-pressed", String(charged));
  button.setAttribute(
    "aria-label",
    `${routeName} pigment node is ${state}; click to ${charged ? "discharge" : "recharge"}`,
  );
  updateFilterCaption(route);
  updateChargeConflicts();
}

function getRailLoss(focus) {
  return railCost - (focus / 100) * 4;
}

function getRoutePoints(route) {
  return route === "upper"
    ? [{ x: 80, y: 170 }, { ...junctionPosition }, { x: 500, y: 85 }, { x: 680, y: 85 }]
    : [{ x: 80, y: 170 }, { ...junctionPosition }, { x: 500, y: 255 }, { x: 680, y: 255 }];
}

function updateBrightness(beam) {
  const progress = Math.min(1, beam.elapsed / beam.duration);
  const completedRails = Math.min(railCount, Math.floor(progress * railCount));
  const brightness = Math.max(
    0,
    Math.round(100 - completedRails * getRailLoss(beam.focus) - beam.conflictPenalty),
  );
  const displayValue = `${brightness}%`;
  if (brightnessValue.textContent !== displayValue) {
    brightnessValue.textContent = displayValue;
  }
  if (meterFill.style.width !== displayValue) {
    meterFill.style.width = displayValue;
  }
}

function finishBeam(beam) {
  activeBeam = null;
  setControlsDisabled(false);
  updateLevelCompletion();
  brightnessValue.textContent = `${beam.remainingBrightness}%`;
  meterFill.style.width = `${beam.remainingBrightness}%`;

  if (beam.remainingBrightness < minimumBrightness) {
    const penaltyMessage = beam.conflictPenalty ? ` A charge conflict cost ${beam.conflictPenalty}% brightness.` : "";
    setStatus(`The beam faded to ${beam.remainingBrightness}% before reaching the ${beam.target.name} target.${penaltyMessage}`, "error");
    return;
  }

  if (!beam.exactColorMatch) {
    const filteredColor = beam.remainingChannels.length === 0
      ? "no color"
      : beam.remainingChannels.length === 3
        ? "white light"
        : beam.remainingChannels.join(" and ");
    const penaltyMessage = beam.conflictPenalty ? ` A charge conflict cost ${beam.conflictPenalty}% brightness.` : "";
    setStatus(`The ${beam.target.name} target needs pure ${beam.target.name} light; this route leaves ${filteredColor}.${penaltyMessage}`, "error");
    return;
  }

  if (litTargets.has(beam.route)) {
    setStatus(`The ${beam.target.name} beacon is already lit.`);
    return;
  }

  litTargets.add(beam.route);
  updateTargets();
  const penaltyMessage = beam.conflictPenalty ? ` A charge conflict cost ${beam.conflictPenalty}% brightness.` : "";
  if (currentLevel === 1) {
    if (capturedSilhouettes.size < Object.keys(silhouetteTargets).length) {
      setStatus(`Beacon lit. Capture the focused moth to finish the lesson.${penaltyMessage}`, "success");
    }
  } else if (litTargets.size < Object.keys(targets).length) {
    const nextRoute = beam.route === "upper" ? "lower" : "upper";
    setStatus(
      `Nice! The ${beam.target.name} beacon is lit. Route pure ${targets[nextRoute].name} light through the other filter.${penaltyMessage}`,
      "success",
    );
  } else if (capturedSilhouettes.size < Object.keys(silhouetteTargets).length) {
    setStatus(`Both beacons are lit. Capture the remaining silhouettes.${penaltyMessage}`, "success");
  }
}

function launchBeam() {
  const tutorialFocusReady = currentLevel === 1
    && Math.abs(selectedFocus - silhouetteTargets.moth.focus) <= focusTolerance;
  const tutorialApertureReady = currentLevel === 1 && selectedAperture === targets.upper.color;
  if (gameOutcome !== "playing" || litTargets.size === Object.keys(targets).length || activeBeam || jungleLightExpired
    || (currentLevel === 1 && (!tutorialFocusReady || !tutorialApertureReady))) {
    return;
  }
  startLightCountdown();

  clearBeam();

  const aperture = colors[selectedAperture];
  const target = targets[selectedRoute];
  const absorbed = pigments[selectedRoute];
  const filterWasCharged = nodeCharges[selectedRoute];
  const conflicts = detectChargeConflicts();
  const conflictPenalty = conflicts.length * 18;
  const remainingChannels = aperture.channels.filter((channel) => !filterWasCharged || channel !== absorbed);
  const remainingBrightness = Math.max(0, Math.round(100 - getRailLoss(selectedFocus) * railCount - conflictPenalty));
  const routeClass = selectedRoute === "upper" ? ".route-upper" : ".route-lower";
  const exactColorMatch = remainingChannels.length === 1 && remainingChannels[0] === target.color;

  document.querySelectorAll(routeClass).forEach((rail) => {
    rail.classList.add("lit");
    rail.style.setProperty("--beam-color", aperture.beam);
  });
  activeBeam = {
    route: selectedRoute,
    target,
    color: aperture.beam,
    remainingChannels,
    remainingBrightness,
    exactColorMatch,
    filterWasCharged,
    filterProcessed: false,
    conflictPenalty,
    focus: selectedFocus,
    ...getBeamPath(selectedRoute),
    elapsed: 0,
    duration: reducedMotion ? 0.15 : beamDuration,
  };
  launchButton.disabled = true;
  setControlsDisabled(true);
  const penaltyMessage = conflictPenalty ? ` Charge conflict penalty: ${conflictPenalty}% brightness.` : "";
  setStatus(`The ${aperture.label} beam is traveling along the ${selectedRoute} rail.${penaltyMessage}`);
}

function resetLevel() {
  activeBeam = null;
  gameOutcome = "playing";
  previousFrameTime = 0;
  jungleLightRemaining = jungleLightDuration;
  jungleLightStarted = false;
  jungleLightExpired = false;
  jungleLightLastTimestamp = null;
  selectedAperture = "white";
  selectedRoute = "upper";
  selectedFocus = 50;
  selectedSilhouette = "moth";
  junctionPosition = { ...initialJunctionPositions[currentLevel] };
  pigments = { upper: "red", lower: "green" };
  litTargets = new Set();
  capturedSilhouettes = new Set();
  launchButton.disabled = false;
  launchButton.hidden = false;
  nextLevelButton.hidden = currentLevel !== 1 || !levelTwoUnlocked;
  resetButton.hidden = false;
  gameResult.hidden = true;
  gameResult.classList.remove("victory", "defeat");
  gameResultTitle.textContent = "";
  gameResultMessage.textContent = "";
  setControlsDisabled(false);
  predatorAlertHoldRemaining = 0;
  updatePredatorState(null);
  updatePredatorHUD("dormant");
  predatorStatus.textContent = "Canopy quiet. Predator eyes are camouflaged.";
  brightnessValue.textContent = "100%";
  meterFill.style.width = "100%";
  clearBeam();
  updateJunctionPosition();
  setSelection(apertureControls, "aperture", selectedAperture);
  setSelection(routeControls, "route", selectedRoute);
  focusSlider.value = String(selectedFocus);
  setFocus(selectedFocus);
  Object.keys(pigments).forEach((route) => {
    setNodeCharge(route, true);
    setPigmentSelection(route, pigments[route]);
    updatePigmentDisplay(route);
  });
  updateSilhouetteState();
  updateTargets();
  updateLightCountdown();
  setStatus(currentLevel === 1
    ? "Welcome to the jungle. Follow the guide above; there is no timer in this lesson."
    : "The canopy circuit is ready. Route both colors and capture the silhouettes before the light fades.");
  scheduleGameLoop();
}

function resizeEffectsCanvas() {
  const bounds = board.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(bounds.width * pixelRatio);
  const height = Math.round(bounds.height * pixelRatio);

  if (effectsCanvas.width !== width || effectsCanvas.height !== height) {
    effectsCanvas.width = width;
    effectsCanvas.height = height;
  }
  effectsContext.setTransform(width / boardWidth, 0, 0, height / boardHeight, 0, 0);
}

function updateAmbientParticles(deltaSeconds) {
  if (reducedMotion) {
    return;
  }
  for (const particle of ambientParticles) {
    particle.x += particle.speed * deltaSeconds;
    particle.y += Math.sin(particle.phase + particle.x * 0.018) * deltaSeconds * 2;
    if (particle.x > boardWidth + 8) {
      particle.x = -8;
      particle.y = 16 + Math.random() * (boardHeight - 32);
    }
  }
}

function drawAmbientParticles(timeSeconds) {
  for (const particle of ambientParticles) {
    const shimmer = reducedMotion ? 0.35 : 0.18 + (Math.sin(timeSeconds * 1.5 + particle.phase) + 1) * 0.11;
    effectsContext.beginPath();
    effectsContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    effectsContext.fillStyle = `rgba(183, 241, 231, ${shimmer})`;
    effectsContext.fill();
  }
}

function drawAmbientGlowAt(x, y, radius, pulse) {
  const glow = effectsContext.createRadialGradient(x, y, 2, x, y, radius);
  glow.addColorStop(0, `rgba(102, 225, 209, ${pulse})`);
  glow.addColorStop(1, "rgba(102, 225, 209, 0)");
  effectsContext.fillStyle = glow;
  effectsContext.beginPath();
  effectsContext.arc(x, y, radius, 0, Math.PI * 2);
  effectsContext.fill();
}

function drawAmbientGlow(timeSeconds) {
  const pulse = reducedMotion ? 0.3 : 0.24 + (Math.sin(timeSeconds * 1.2) + 1) * 0.08;
  drawAmbientGlowAt(80, 170, 42, pulse);
  drawAmbientGlowAt(junctionPosition.x, junctionPosition.y, 36, pulse);
}

function getBeamPath(route) {
  const points = getRoutePoints(route);
  const segmentLengths = [];
  let totalLength = 0;
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const point = points[index];
    const length = Math.hypot(point.x - previous.x, point.y - previous.y);
    segmentLengths.push(length);
    totalLength += length;
  }
  return { points, segmentLengths, totalLength };
}

function getBeamPosition(beam) {
  let remainingDistance = beam.totalLength * Math.min(1, beam.elapsed / beam.duration);

  for (let index = 0; index < beam.segmentLengths.length; index += 1) {
    const length = beam.segmentLengths[index];
    if (remainingDistance <= length || index === beam.segmentLengths.length - 1) {
      const start = beam.points[index];
      const end = beam.points[index + 1];
      const segmentProgress = Math.min(1, remainingDistance / length);
      return {
        x: start.x + (end.x - start.x) * segmentProgress,
        y: start.y + (end.y - start.y) * segmentProgress,
      };
    }
    remainingDistance -= length;
  }
  return beam.points[beam.points.length - 1];
}

function drawBeamSprite(beam, position) {
  const fade = 1 - (beam.elapsed / beam.duration) * 0.35;
  const radius = 23 - beam.focus * 0.11;
  const glow = effectsContext.createRadialGradient(position.x, position.y, 1, position.x, position.y, radius);
  glow.addColorStop(0, beam.color);
  glow.addColorStop(0.22, beam.color);
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");

  effectsContext.save();
  effectsContext.globalAlpha = fade;
  effectsContext.fillStyle = glow;
  effectsContext.beginPath();
  effectsContext.arc(position.x, position.y, radius, 0, Math.PI * 2);
  effectsContext.fill();
  effectsContext.fillStyle = "#ffffff";
  effectsContext.beginPath();
  effectsContext.arc(position.x, position.y, 4.5, 0, Math.PI * 2);
  effectsContext.fill();
  effectsContext.restore();
}

function updatePredatorState(beamPosition, deltaSeconds = 0) {
  if (gameOutcome !== "playing") {
    return;
  }
  let nextState = "dormant";
  let lookX = 0;
  let lookY = 0;

  if (beamPosition) {
    const deltaX = beamPosition.x - predatorPosition.x;
    const deltaY = beamPosition.y - predatorPosition.y;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance <= predatorAlertRadius) {
      nextState = "alert";
      predatorAlertHoldRemaining = 0.75;
    } else if (distance <= predatorDetectionRadius) {
      nextState = predatorState === "alert" ? "alert" : "watch";
    }
    if (distance > 0) {
      lookX = (deltaX / distance) * 1.5;
      lookY = (deltaY / distance) * 1.2;
    }
  }

  if (nextState === "dormant" && predatorAlertHoldRemaining > 0) {
    predatorAlertHoldRemaining = Math.max(0, predatorAlertHoldRemaining - deltaSeconds);
    if (predatorAlertHoldRemaining > 0) {
      nextState = "alert";
    }
  }

  predatorPupils.forEach((pupil) => {
    pupil.setAttribute("cx", String(lookX));
    pupil.setAttribute("cy", String(lookY));
  });

  const maximumAlertReached = nextState === "alert"
    && predatorState !== "alert"
    && currentLevel === 2;
  if (nextState === predatorState) {
    return;
  }
  predatorEyes.classList.remove(predatorState);
  predatorEyes.classList.add(nextState);
  predatorStatus.classList.remove("watch", "alert");
  if (nextState !== "dormant") {
    predatorStatus.classList.add(nextState);
  }
  predatorState = nextState;
  updatePredatorHUD(nextState);

  const messages = {
    dormant: "Canopy quiet. Predator eyes are camouflaged.",
    watch: "Predator watching · the beam entered its detection zone.",
    alert: currentLevel === 1
      ? "Predator alert · it tracked the beam. There is no penalty in this lesson."
      : "Predator alert · maximum level reached.",
  };
  predatorStatus.textContent = messages[nextState];
  if (nextState === "watch") {
    playAudioCue("predator-watch");
  } else if (nextState === "alert") {
    playAudioCue("predator-alert");
  }
  if (maximumAlertReached) {
    finishGame("lost", "Predator alert reached its maximum. Reset to try again.");
  }
}

function gameLoop(timestamp) {
  animationFrameId = null;
  if (gameOutcome !== "playing") {
    return;
  }
  const deltaSeconds = previousFrameTime ? Math.min((timestamp - previousFrameTime) / 1000, 0.05) : 0;
  previousFrameTime = timestamp;

  updateAmbientParticles(deltaSeconds);
  effectsContext.clearRect(0, 0, boardWidth, boardHeight);
  drawAmbientGlow(timestamp / 1000);
  drawAmbientParticles(timestamp / 1000);

  if (gameOutcome === "playing" && jungleLightEnabled && jungleLightStarted) {
    const timerDelta = jungleLightLastTimestamp === null
      ? 0
      : Math.max(0, (timestamp - jungleLightLastTimestamp) / 1000);
    jungleLightLastTimestamp = timestamp;
    jungleLightRemaining = Math.max(0, jungleLightRemaining - timerDelta);
    updateLightCountdown();
    if (jungleLightRemaining <= 0) {
      expireJungleLight();
    }
  }

  let beamPosition = null;
  if (activeBeam) {
    activeBeam.elapsed = Math.min(activeBeam.duration, activeBeam.elapsed + deltaSeconds);
    const progress = activeBeam.elapsed / activeBeam.duration;
    if (!activeBeam.filterProcessed && progress >= 2 / railCount) {
      activeBeam.filterProcessed = true;
      if (activeBeam.filterWasCharged) {
        setNodeCharge(activeBeam.route, false);
      }
    }
    updateBrightness(activeBeam);
    beamPosition = getBeamPosition(activeBeam);
    drawBeamSprite(activeBeam, beamPosition);
    if (activeBeam.elapsed >= activeBeam.duration) {
      finishBeam(activeBeam);
    }
  }

  updatePredatorState(beamPosition, deltaSeconds);
  scheduleGameLoop();
}

function scheduleGameLoop() {
  if (animationFrameId === null && gameOutcome === "playing") {
    animationFrameId = requestAnimationFrame(gameLoop);
  }
}

apertureControls.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-aperture]");
  if (!button) {
    return;
  }
  startLightCountdown();
  selectedAperture = button.dataset.aperture;
  setSelection(apertureControls, "aperture", selectedAperture);
  setFocus(selectedFocus);
  updateLevelCompletion();
});

routeControls.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-route]");
  if (!button) {
    return;
  }
  startLightCountdown();
  selectedRoute = button.dataset.route;
  setSelection(routeControls, "route", selectedRoute);
});

pigmentControls.addEventListener("click", (event) => {
  const chargeButton = event.target.closest("button[data-charge-route]");
  if (chargeButton) {
    startLightCountdown();
    const route = chargeButton.dataset.chargeRoute;
    setNodeCharge(route, !nodeCharges[route]);
    return;
  }

  const button = event.target.closest("button[data-pigment-route]");
  if (!button) {
    return;
  }
  startLightCountdown();
  const route = button.dataset.pigmentRoute;
  pigments[route] = button.dataset.absorbed;
  setPigmentSelection(route, pigments[route]);
  updatePigmentDisplay(route);
});

silhouetteControls.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-silhouette]");
  if (!button) {
    return;
  }
  startLightCountdown();
  selectedSilhouette = button.dataset.silhouette;
  updateSilhouetteState();
});

captureButton.addEventListener("click", captureSilhouette);

focusSlider.addEventListener("input", () => {
  startLightCountdown();
  setFocus(focusSlider.value);
});

focusPresets.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-focus-preset]");
  if (!button) {
    return;
  }
  startLightCountdown();
  setFocus(button.dataset.focusPreset);
});

irisDisplay.addEventListener("pointerdown", (event) => {
  if (gameOutcome !== "playing" || activeBeam) {
    return;
  }
  adjustingFocusWithPointer = true;
  irisDisplay.setPointerCapture(event.pointerId);
  adjustFocusFromPointer(event);
});

irisDisplay.addEventListener("pointermove", (event) => {
  if (adjustingFocusWithPointer) {
    adjustFocusFromPointer(event);
  }
});

irisDisplay.addEventListener("pointerup", () => {
  adjustingFocusWithPointer = false;
});

irisDisplay.addEventListener("pointercancel", () => {
  adjustingFocusWithPointer = false;
});

irisDisplay.addEventListener("mousedown", (event) => {
  if (gameOutcome !== "playing" || activeBeam || event.button !== 0) {
    return;
  }
  event.preventDefault();
  adjustingFocusWithPointer = true;
  adjustFocusFromPointer(event);
});

window.addEventListener("mousemove", (event) => {
  if (adjustingFocusWithPointer) {
    adjustFocusFromPointer(event);
  }
});

window.addEventListener("mouseup", () => {
  adjustingFocusWithPointer = false;
});

junctionNode.addEventListener("keydown", (event) => {
  if (gameOutcome !== "playing" || currentLevel !== 2 || activeBeam) {
    return;
  }

  const step = event.shiftKey ? 25 : 10;
  const nextPosition = { ...junctionPosition };
  if (event.key === "ArrowLeft") {
    nextPosition.x -= step;
  } else if (event.key === "ArrowRight") {
    nextPosition.x += step;
  } else if (event.key === "ArrowUp") {
    nextPosition.y -= step;
  } else if (event.key === "ArrowDown") {
    nextPosition.y += step;
  } else {
    return;
  }

  event.preventDefault();
  startLightCountdown();
  junctionPosition = {
    x: Math.max(160, Math.min(400, nextPosition.x)),
    y: Math.max(90, Math.min(250, nextPosition.y)),
  };
  updateJunctionPosition();
});

launchButton.addEventListener("click", launchBeam);
nextLevelButton.addEventListener("click", () => loadLevel(2));
resetButton.addEventListener("click", resetLevel);
resultRestartButton.addEventListener("click", resetLevel);
soundToggle.addEventListener("click", () => {
  if (audioUnavailable) {
    return;
  }
  soundEnabled = !soundEnabled;
  updateSoundToggle();
  if (soundEnabled) {
    getAudioContext();
  }
});
window.addEventListener("pointerdown", () => getAudioContext(), { once: true });
window.addEventListener("keydown", () => getAudioContext(), { once: true });
window.addEventListener("resize", resizeEffectsCanvas);
updateSoundToggle();
setFocus(selectedFocus);
Object.keys(pigments).forEach((route) => {
  updatePigmentDisplay(route);
  setNodeCharge(route, nodeCharges[route]);
});
updateJunctionPosition();
updateSilhouetteState();
updatePredatorState(null);
resizeEffectsCanvas();
scheduleGameLoop();
