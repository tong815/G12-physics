const DEFAULT_CHAPTER_URL = "data/chapter-1-kinematics.json";
const CHAPTER_MANIFEST_URL = "data/chapters.json";
const LANGUAGE_MODES = ["en", "zh", "bilingual"];

const state = {
  chapter: null,
  chapters: [],
  uiLabels: {},
  selectedChapterUrl: DEFAULT_CHAPTER_URL,
  activeTab: "teacher",
  selectedConceptId: null,
  languageMode: "bilingual"
};

const elements = {
  title: document.querySelector("#chapter-title"),
  bigQuestion: document.querySelector("#big-question"),
  meta: document.querySelector("#chapter-meta"),
  tree: document.querySelector("#knowledge-tree"),
  content: document.querySelector("#content"),
  navList: document.querySelector("#section-nav-list"),
  tabButtons: document.querySelectorAll(".tab-button"),
  treeEyebrow: document.querySelector("[data-ui-label='knowledgeTree']"),
  treeTitle: document.querySelector("[data-ui-label='conceptFlow']"),
  navTitle: document.querySelector("[data-ui-label='sections']")
};

init();

async function init() {
  bindTabs();
  bindDesignerInteractions();
  bindActivityInteractions();
  bindHeaderControls();

  try {
    await loadChapterManifest();
    state.chapter = await fetchChapter(state.selectedChapterUrl);
    validateChapterData(state.chapter);
    renderShell();
    renderActiveTab();
  } catch (error) {
    renderLoadError(error);
  }
}

async function loadChapterManifest() {
  try {
    const response = await fetch(CHAPTER_MANIFEST_URL);
    if (!response.ok) throw new Error(`Could not load ${CHAPTER_MANIFEST_URL}`);

    const manifest = await response.json();
    state.chapters = manifest.chapters || [];
    state.uiLabels = manifest.uiLabels || {};
    state.languageMode = manifest.defaultLanguageMode || "bilingual";
    const defaultChapter = state.chapters.find((chapter) => chapter.id === manifest.defaultChapterId) || state.chapters[0];
    state.selectedChapterUrl = defaultChapter?.file || DEFAULT_CHAPTER_URL;
  } catch (error) {
    console.warn(`Chapter manifest unavailable; falling back to ${DEFAULT_CHAPTER_URL}.`, error);
    state.chapters = [{ id: "chapter-1", title: { en: "Kinematics", zh: "运动学" }, file: DEFAULT_CHAPTER_URL }];
    state.uiLabels = {};
    state.languageMode = "bilingual";
    state.selectedChapterUrl = DEFAULT_CHAPTER_URL;
  }
}

async function fetchChapter(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  return response.json();
}

function bindTabs() {
  elements.tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.activeTab = button.dataset.tab;
      elements.tabButtons.forEach((tab) => tab.classList.toggle("active", tab === button));
      renderActiveTab();
    });
  });
}

function bindHeaderControls() {
  elements.meta.addEventListener("change", async (event) => {
    if (event.target.id === "language-mode") {
      state.languageMode = event.target.value;
      renderShell();
      renderActiveTab();
      return;
    }

    if (event.target.id !== "chapter-select") return;
    state.selectedChapterUrl = event.target.value;
    state.selectedConceptId = null;

    try {
      state.chapter = await fetchChapter(state.selectedChapterUrl);
      validateChapterData(state.chapter);
      renderShell();
      renderActiveTab();
    } catch (error) {
      renderLoadError(error);
    }
  });
}

function bindDesignerInteractions() {
  elements.content.addEventListener("click", (event) => {
    const conceptButton = event.target.closest("[data-concept-id]");
    if (!conceptButton || state.activeTab !== "designer") return;
    state.selectedConceptId = conceptButton.dataset.conceptId;
    renderActiveTab();
  });
}

function bindActivityInteractions() {
  elements.content.addEventListener("input", (event) => {
    if (!event.target.matches("[data-projectile-input]")) return;
    const activityId = event.target.closest("[data-activity-id]")?.dataset.activityId;
    if (activityId) drawProjectileActivity(activityId);
  });

  elements.content.addEventListener("click", (event) => {
    const resetButton = event.target.closest("[data-projectile-reset]");
    if (!resetButton) return;
    const activityId = resetButton.closest("[data-activity-id]")?.dataset.activityId;
    const activity = getActivityById(activityId);
    if (!activity) return;

    Object.entries(activity.defaults || {}).forEach(([key, value]) => {
      const input = elements.content.querySelector(`[data-activity-id="${cssEscape(activityId)}"] [data-projectile-input="${cssEscape(key)}"]`);
      if (input) input.value = value;
    });
    drawProjectileActivity(activityId);
  });
}

function renderShell() {
  const chapter = state.chapter;
  const conceptCount = chapter.concepts?.length || 0;
  updateStaticLabels();
  elements.title.innerHTML = `${escapeHtml(chapter.chapterId.toUpperCase())}: ${renderLocalized(chapter.chapterTitle, { inline: true })}`;
  elements.bigQuestion.innerHTML = renderLocalized(chapter.bigQuestion);
  elements.meta.innerHTML = `
    <label class="chapter-select-label" for="language-mode">${uiText("languageMode")}</label>
    <select id="language-mode" class="chapter-select">
      ${LANGUAGE_MODES.map((mode) => `<option value="${mode}" ${mode === state.languageMode ? "selected" : ""}>${uiText(`language_${mode}`)}</option>`).join("")}
    </select>
    <label class="chapter-select-label" for="chapter-select">${uiText("chapter")}</label>
    <select id="chapter-select" class="chapter-select">
      ${state.chapters.map((item) => `<option value="${escapeHtml(item.file)}" ${item.file === state.selectedChapterUrl ? "selected" : ""}>${escapeHtml(item.id)}: ${renderLocalized(item.title, { inline: true })}</option>`).join("")}
    </select>
    <div>${escapeHtml(chapter.sourceScope?.length || 0)} ${uiText("sourceSections")}</div>
    <div>${escapeHtml(conceptCount)} ${uiText("conceptIds")}</div>
    <div>${escapeHtml(chapter.lessonScript?.durationMinutes || 0)} ${uiText("minutes")}</div>
  `;

  elements.tree.innerHTML = (chapter.knowledgeTree || [])
    .map((node, index) => {
      const arrow = index < chapter.knowledgeTree.length - 1 ? `<span class="tree-arrow">-></span>` : "";
      return `<span class="tree-node">${renderLocalized(node, { inline: true })}</span>${arrow}`;
    })
    .join("");
}

function updateStaticLabels() {
  document.documentElement.lang = state.languageMode === "zh" ? "zh-Hans" : "en";
  document.querySelectorAll("[data-tab-label]").forEach((button) => {
    button.textContent = uiText(button.dataset.tabLabel);
  });
  if (elements.treeEyebrow) elements.treeEyebrow.textContent = uiText("knowledgeTree");
  if (elements.treeTitle) elements.treeTitle.textContent = uiText("conceptFlow");
  if (elements.navTitle) elements.navTitle.textContent = uiText("sections");
}

function renderActiveTab() {
  if (!state.chapter) return;

  const renderers = {
    teacher: renderTeacherVersion,
    student: renderStudentVersion,
    script: renderLessonScript,
    designer: renderCurriculumDesigner
  };

  const sections = renderers[state.activeTab]();
  elements.content.innerHTML = sections.map((section) => section.html).join("");
  renderSectionNav(sections);
  initializeActivities();
}

function renderSectionNav(sections) {
  elements.navList.innerHTML = sections
    .map((section) => `<button class="nav-link" type="button" data-target="${section.id}">${escapeHtml(displayText(section.title))}</button>`)
    .join("");

  elements.navList.querySelectorAll(".nav-link").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector(`#${button.dataset.target}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderTeacherVersion() {
  const teacher = state.chapter.teacherVersion;

  return [
    section("teacher-big-idea", label("chapterBigIdea"), localizedCallout(teacher.chapterBigIdea)),
    section("teacher-core-concepts", label("coreConcepts"), cardGrid((teacher.coreConcepts || []).map((item) => localizedCard(item.title, item.english || item.text || item.meaning)))),
    section("teacher-definitions", label("definitions"), definitionTable(teacher.definitions || [])),
    section("teacher-connections", label("connections"), connectionTable(teacher.connections || [])),
    section("teacher-math", label("mathematicalIntuition"), mathTable(teacher.mathematicalIntuition || [])),
    section("teacher-physical", label("physicalIntuition"), cardGrid((teacher.physicalIntuition || []).map((item) => localizedCard(label("physicalIdea"), item.english || item.text)))),
    section("teacher-formulas", label("formulaMap"), formulaGroups(teacher.formulaMap || [], true)),
    section("teacher-problems", label("typicalProblems"), problemTable(teacher.typicalProblems || [])),
    section("teacher-mistakes", label("commonStudentMistakes"), mistakeTable(teacher.commonMistakes || [])),
    section("teacher-questions", label("teachingQuestions"), cardGrid((teacher.teachingQuestions || []).map((item) => localizedCard(item.question, item.purpose || item.english || item.text)))),
    section("teacher-demos", label("suggestedDemonstrations"), demonstrationCards(teacher.demonstrations || [])),
    section("teacher-extensions", label("extensionIdeas"), cardGrid((teacher.extensionIdeas || []).map((item) => localizedCard(label("extension"), item.english || item.text)))),
    section("teacher-assessment", label("assessmentSuggestions"), assessmentTable(teacher.assessmentSuggestions || []))
  ];
}

function renderStudentVersion() {
  const student = state.chapter.studentVersion;
  const activitySections = renderActivitySections(state.chapter.activities || []);

  return [
    section("student-question", label("chapterBigQuestion"), `<div class="callout">${renderLocalized(student.chapterBigQuestion)}</div>`),
    section("student-tree", label("knowledgeTree"), pillList(student.knowledgeTree || [])),
    section("student-vocab", label("keyVocabulary"), vocabularyTable(student.keyVocabulary || [])),
    section("student-formulas", label("formulaMap"), formulaGroups(student.formulaMap || [], false)),
    section("student-ideas", label("coreIdeas"), numberedList(student.coreIdeas || [])),
    section("student-choose", label("howToChooseFormula"), numberedList(student.howToChooseFormula || [])),
    section("student-mistakes", label("commonMistakes"), numberedList(student.commonMistakes || [])),
    section("student-practice", label("miniPracticeQuestions"), numberedList(student.miniPracticeQuestions || [])),
    ...activitySections
  ];
}

function renderActivitySections(activities) {
  return activities
    .filter((activity) => activity.type === "projectile_2d")
    .map((activity) => section(`activity-${activity.id}`, activity.title, renderProjectileActivity(activity)));
}

function renderProjectileActivity(activity) {
  const defaults = activity.defaults || {};
  const units = activity.units || {};
  const formula = activity.equations || {};
  const controls = [
    { key: "x0", label: { en: "Initial x position", zh: "\u521d\u59cb x \u4f4d\u7f6e" } },
    { key: "y0", label: { en: "Initial y position", zh: "\u521d\u59cb y \u4f4d\u7f6e" } },
    { key: "vx0", label: { en: "Initial x velocity", zh: "\u521d\u59cb x \u901f\u5ea6" } },
    { key: "vy0", label: { en: "Initial y velocity", zh: "\u521d\u59cb y \u901f\u5ea6" } }
  ];

  return `
    <div class="projectile-activity" data-activity-id="${escapeHtml(activity.id)}">
      <div class="activity-intro callout">
        <p>${renderLocalized(activity.studentExplanation || activity.explanation)}</p>
        <p><span class="formula">${formatFormula(formula.x || "x(t) = x0 + vx0 * t")}</span></p>
        <p><span class="formula">${formatFormula(formula.y || "y(t) = y0 + vy0 * t - 0.5 * g * t^2")}</span></p>
      </div>
      <div class="projectile-layout">
        <div class="projectile-controls card">
          <h3>${renderLocalized({ en: "Inputs", zh: "\u8f93\u5165\u503c" }, { inline: true })}</h3>
          <div class="projectile-input-grid">
            ${controls.map((control) => `
              <label>
                <span>${renderLocalized(control.label, { inline: true })}</span>
                <input type="number" step="0.5" value="${escapeHtml(defaults[control.key] ?? 0)}" data-projectile-input="${escapeHtml(control.key)}">
                <small>${escapeHtml(units[control.key] || "")}</small>
              </label>
            `).join("")}
            <label>
              <span>${renderLocalized({ en: "Gravity", zh: "\u91cd\u529b\u52a0\u901f\u5ea6" }, { inline: true })}</span>
              <input type="number" value="${escapeHtml(defaults.g ?? 10)}" data-projectile-input="g" readonly>
              <small>${escapeHtml(units.g || "m/s^2")}</small>
            </label>
          </div>
          <button class="secondary-button" type="button" data-projectile-reset>${renderLocalized({ en: "Reset defaults", zh: "\u6062\u590d\u9ed8\u8ba4\u503c" }, { inline: true })}</button>
          <div class="projectile-status" data-projectile-status></div>
        </div>
        <div class="projectile-graph card">
          <canvas width="840" height="480" data-projectile-canvas aria-label="${escapeHtml(displayText(activity.title))}"></canvas>
          <div class="graph-legend">
            <span><i class="legend-trajectory"></i>${renderLocalized({ en: "Trajectory", zh: "\u8f68\u8ff9" }, { inline: true })}</span>
            <span><i class="legend-start"></i>${renderLocalized({ en: "Starting point", zh: "\u8d77\u70b9" }, { inline: true })}</span>
            <span><i class="legend-vector"></i>${renderLocalized({ en: "Initial velocity", zh: "\u521d\u901f\u5ea6" }, { inline: true })}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function initializeActivities() {
  (state.chapter.activities || [])
    .filter((activity) => activity.type === "projectile_2d")
    .forEach((activity) => drawProjectileActivity(activity.id));
}

function getActivityById(activityId) {
  return (state.chapter.activities || []).find((activity) => activity.id === activityId);
}

function drawProjectileActivity(activityId) {
  const activity = getActivityById(activityId);
  const root = elements.content.querySelector(`[data-activity-id="${cssEscape(activityId)}"]`);
  const canvas = root?.querySelector("[data-projectile-canvas]");
  if (!activity || !root || !canvas) return;

  const values = readProjectileInputs(root, activity.defaults || {});
  const settings = activity.display || {};
  const points = calculateProjectilePoints(values, settings);
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const padding = { left: 64, right: 24, top: 24, bottom: 54 };
  const bounds = getProjectileBounds(points, values, settings);
  const xScale = (width - padding.left - padding.right) / Math.max(bounds.xMax - bounds.xMin, 1);
  const yScale = (height - padding.top - padding.bottom) / Math.max(bounds.yMax - bounds.yMin, 1);
  const toCanvas = (point) => ({
    x: padding.left + (point.x - bounds.xMin) * xScale,
    y: height - padding.bottom - (point.y - bounds.yMin) * yScale
  });

  ctx.clearRect(0, 0, width, height);
  drawProjectileGrid(ctx, width, height, padding, bounds, toCanvas, activity.display || {});
  drawTrajectory(ctx, points, toCanvas);
  drawStartAndVelocity(ctx, values, toCanvas, xScale, yScale);
  updateProjectileStatus(root, points);
}

function readProjectileInputs(root, defaults) {
  const result = { ...defaults };
  root.querySelectorAll("[data-projectile-input]").forEach((input) => {
    result[input.dataset.projectileInput] = Number(input.value);
  });
  return result;
}

function calculateProjectilePoints(values, settings) {
  const g = Number(values.g ?? 10);
  const dt = Number(settings.dt ?? 0.1);
  const maxTime = Number(settings.timeRange?.max ?? 5);
  const stopAtGround = settings.stopAtGround !== false;
  const points = [];
  let previous = null;

  for (let t = 0; t <= maxTime + 1e-9; t += dt) {
    const point = {
      t,
      x: values.x0 + values.vx0 * t,
      y: values.y0 + values.vy0 * t - 0.5 * g * t * t
    };

    if (stopAtGround && previous && previous.y >= 0 && point.y < 0) {
      const ratio = previous.y / (previous.y - point.y);
      points.push({
        t: previous.t + (point.t - previous.t) * ratio,
        x: previous.x + (point.x - previous.x) * ratio,
        y: 0,
        groundContact: true
      });
      break;
    }

    points.push(point);
    if (stopAtGround && point.y <= 0 && t > 0) break;
    previous = point;
  }

  return points;
}

function getProjectileBounds(points, values, settings) {
  const xValues = points.map((point) => point.x).concat([0, values.x0]);
  const yValues = points.map((point) => point.y).concat([0, values.y0]);
  const xMin = Math.min(settings.axis?.xMin ?? Infinity, ...xValues);
  const xMax = Math.max(settings.axis?.xMax ?? -Infinity, ...xValues);
  const yMin = Math.min(settings.axis?.yMin ?? Infinity, ...yValues);
  const yMax = Math.max(settings.axis?.yMax ?? -Infinity, ...yValues);
  const padX = Math.max((xMax - xMin) * 0.08, 2);
  const padY = Math.max((yMax - yMin) * 0.12, 2);

  return {
    xMin: Math.min(xMin, 0) - padX,
    xMax: Math.max(xMax, 1) + padX,
    yMin: Math.min(yMin, 0),
    yMax: Math.max(yMax, 1) + padY
  };
}

function drawProjectileGrid(ctx, width, height, padding, bounds, toCanvas, display) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#e2ded3";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 6; i += 1) {
    const x = padding.left + i * (width - padding.left - padding.right) / 6;
    ctx.beginPath();
    ctx.moveTo(x, padding.top);
    ctx.lineTo(x, height - padding.bottom);
    ctx.stroke();
  }

  for (let i = 0; i <= 5; i += 1) {
    const y = padding.top + i * (height - padding.top - padding.bottom) / 5;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
  }

  const origin = toCanvas({ x: 0, y: 0 });
  ctx.strokeStyle = "#68717c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padding.left, origin.y);
  ctx.lineTo(width - padding.right, origin.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(origin.x, padding.top);
  ctx.lineTo(origin.x, height - padding.bottom);
  ctx.stroke();

  ctx.fillStyle = "#68717c";
  ctx.font = "14px Segoe UI, Arial, sans-serif";
  ctx.fillText(display.axisLabels?.x || "x (m)", width - padding.right - 54, height - 18);
  ctx.save();
  ctx.translate(18, padding.top + 68);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(display.axisLabels?.y || "y (m)", 0, 0);
  ctx.restore();
}

function drawTrajectory(ctx, points, toCanvas) {
  if (!points.length) return;
  ctx.strokeStyle = "#1f6f78";
  ctx.lineWidth = 3;
  ctx.beginPath();
  points.forEach((point, index) => {
    const canvasPoint = toCanvas(point);
    if (index === 0) ctx.moveTo(canvasPoint.x, canvasPoint.y);
    else ctx.lineTo(canvasPoint.x, canvasPoint.y);
  });
  ctx.stroke();

  const last = toCanvas(points[points.length - 1]);
  ctx.fillStyle = points[points.length - 1].groundContact ? "#a7444f" : "#1f6f78";
  ctx.beginPath();
  ctx.arc(last.x, last.y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawStartAndVelocity(ctx, values, toCanvas, xScale, yScale) {
  const start = toCanvas({ x: values.x0, y: values.y0 });
  ctx.fillStyle = "#c88419";
  ctx.beginPath();
  ctx.arc(start.x, start.y, 7, 0, Math.PI * 2);
  ctx.fill();

  const vectorScale = 0.18;
  const end = {
    x: start.x + values.vx0 * xScale * vectorScale,
    y: start.y - values.vy0 * yScale * vectorScale
  };
  drawArrow(ctx, start.x, start.y, end.x, end.y, "#a7444f");
}

function drawArrow(ctx, x1, y1, x2, y2, color) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = 10;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - size * Math.cos(angle - Math.PI / 6), y2 - size * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - size * Math.cos(angle + Math.PI / 6), y2 - size * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

function updateProjectileStatus(root, points) {
  const status = root.querySelector("[data-projectile-status]");
  if (!status || !points.length) return;
  const last = points[points.length - 1];
  const contact = last.groundContact || Math.abs(last.y) < 1e-9;
  status.innerHTML = contact
    ? `${renderLocalized({ en: "Ground contact", zh: "\u63a5\u89e6\u5730\u9762" }, { inline: true })}: t = ${last.t.toFixed(2)} s, x = ${last.x.toFixed(2)} m`
    : `${renderLocalized({ en: "Last plotted point", zh: "\u6700\u540e\u7ed8\u5236\u70b9" }, { inline: true })}: t = ${last.t.toFixed(2)} s, y = ${last.y.toFixed(2)} m`;
}

function cssEscape(value) {
  if (typeof window !== "undefined" && window.CSS?.escape) return window.CSS.escape(value);
  return String(value).replace(/[^a-zA-Z0-9_-]/g, "\\$&");
}
function renderLessonScript() {
  const script = state.chapter.lessonScript;

  return [
    section("script-overview", label("lessonOverview"), `
      <div class="callout">
        <h3>${renderLocalized(script.title, { inline: true })}</h3>
        <p>${uiText("lessonId")}: ${escapeHtml(script.lessonId)}</p>
        <p>${uiText("suggestedDuration")}: ${escapeHtml(script.durationMinutes)} ${uiText("minutes")}</p>
      </div>
    `),
    section("script-diagnostic", label("diagnosticPlan"), diagnosticCards(script.diagnosticPlan || [])),
    section("script-opening", label("openingQuestions"), numberedList(script.openingQuestions || [])),
    section("script-board", label("boardWritingSequence"), boardSequence(script.boardWritingSequence || [])),
    section("script-dialogue", label("teacherDialogue"), dialogueCards(script.teacherDialogue || [])),
    section("script-checkpoints", label("studentCheckpoints"), numberedList(script.studentCheckpoints || [])),
    section("script-examples", label("exampleProblems"), exampleCards(script.exampleProblems || [])),
    section("script-exit", label("exitTicket"), numberedList(script.exitTicket || [])),
    section("script-homework", label("homework"), numberedList(script.homework || []))
  ];
}

function renderCurriculumDesigner() {
  const concepts = state.chapter.concepts || [];
  if (!concepts.length) {
    return [section("designer-empty", label("curriculumDesigner"), `<div class="error-box"><h2>${uiText("noConcepts")}</h2><p>${uiText("addConcepts")}</p></div>`)];
  }

  if (!state.selectedConceptId || !getConceptById(state.selectedConceptId)) {
    state.selectedConceptId = concepts[0].id;
  }

  return [
    section("designer-path", label("coursePath"), renderCoursePath()),
    section("designer-map", label("dependencyMap"), renderDependencyMap()),
    section("designer-concepts", label("conceptCards"), renderConceptCards()),
    section("designer-detail", label("selectedConceptDetail"), renderConceptDetail(state.selectedConceptId))
  ];
}

function renderCoursePath() {
  const chapter = state.chapter;
  const course = chapter.course || { code: "SPH4U", title: { en: "Physics 12", zh: "12年级物理" }, unit: chapter.chapterTitle };

  return `
    <div class="curriculum-path" aria-label="${uiText("curriculumHierarchy")}">
      <div class="path-card"><span>${uiText("course")}</span><strong>${escapeHtml(course.code)} ${renderLocalized(course.title, { inline: true })}</strong></div>
      <div class="path-arrow">-></div>
      <div class="path-card"><span>${uiText("unit")}</span><strong>${renderLocalized(course.unit, { inline: true })}</strong></div>
      <div class="path-arrow">-></div>
      <div class="path-card"><span>${uiText("chapter")}</span><strong>${escapeHtml(chapter.chapterId)}: ${renderLocalized(chapter.chapterTitle, { inline: true })}</strong></div>
      <div class="path-arrow">-></div>
      <div class="path-card"><span>${uiText("concepts")}</span><strong>${escapeHtml(chapter.concepts.length)} ${uiText("mappedConcepts")}</strong></div>
    </div>
  `;
}

function renderDependencyMap() {
  const graph = state.chapter.dependencyGraph || { nodes: [], edges: [] };
  const conceptsById = new Map((state.chapter.concepts || []).map((concept) => [concept.id, concept]));

  return `
    <div class="dependency-map">
      ${(graph.nodes || []).map((node) => {
        const concept = conceptsById.get(node.id);
        const outgoing = (graph.edges || []).filter((edge) => edge.from === node.id);
        const incoming = (graph.edges || []).filter((edge) => edge.to === node.id);
        const isActive = node.id === state.selectedConceptId;

        return `
          <button class="dependency-node ${isActive ? "active" : ""}" type="button" data-concept-id="${escapeHtml(node.id)}">
            <span class="concept-id">${escapeHtml(node.id)}</span>
            <strong>${renderLocalized(node.label || concept?.title || node.id, { inline: true })}</strong>
            <span>${renderLocalized(node.type || "concept", { inline: true })}</span>
            <small>${escapeHtml(incoming.length)} ${uiText("dependencies")} -> ${escapeHtml(outgoing.length)} ${uiText("usedBy")}</small>
            ${concept ? `<small>${renderLocalized(concept.chapterSection, { inline: true })} | ${renderLocalized(concept.category, { inline: true })}</small>` : ""}
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function renderConceptCards() {
  return `<div class="card-grid concept-card-grid">
    ${(state.chapter.concepts || []).map((concept) => {
      const isActive = concept.id === state.selectedConceptId;
      return `
        <button class="concept-card ${isActive ? "active" : ""}" type="button" data-concept-id="${escapeHtml(concept.id)}">
          <span class="concept-id">${escapeHtml(concept.id)}</span>
          <strong>${renderLocalized(concept.title, { inline: true })}</strong>
          <span>${renderLocalized(concept.shortDefinition, { inline: true })}</span>
        </button>
      `;
    }).join("")}
  </div>`;
}

function renderConceptDetail(conceptId) {
  const concept = getConceptById(conceptId);
  if (!concept) {
    return `<div class="error-box"><h2>${uiText("conceptNotFound")}</h2><p>${uiText("selectedConceptMissing")}</p></div>`;
  }

  return `
    <div class="concept-detail">
      <div class="callout">
        <p class="eyebrow">${escapeHtml(concept.id)}</p>
        <h3>${renderLocalized(concept.title, { inline: true })}</h3>
        <p>${renderLocalized(concept.shortDefinition)}</p>
      </div>
      <div class="two-column">
        <div class="card">
          <h3>${uiText("dependsOn")}</h3>
          ${relationshipList(concept.dependsOn)}
        </div>
        <div class="card">
          <h3>${uiText("usedBy")}</h3>
          ${relationshipList(concept.usedBy)}
        </div>
      </div>
      <div class="two-column">
        <div class="card">
          <h3>${uiText("chapterSection")}</h3>
          <p>${renderLocalized(concept.chapterSection)}</p>
        </div>
        <div class="card">
          <h3>${uiText("category")}</h3>
          <p>${renderLocalized(concept.category)}</p>
        </div>
      </div>
      <div class="card">
        <h3>${uiText("teachingNote")}</h3>
        <p>${renderLocalized(concept.teachingNote || { en: "Add a teaching note for this concept in the JSON.", zh: "请在 JSON 中为这个概念添加教学备注。" })}</p>
      </div>
    </div>
  `;
}

function relationshipList(ids) {
  if (!ids || !ids.length) return `<p class="muted-text">${uiText("noneListed")}</p>`;

  return `<ul class="plain-list">
    ${ids.map((id) => {
      const concept = getConceptById(id);
      const labelText = concept ? `${id} ${displayText(concept.title)}` : `${id} (${displayText(fallbackUiLabel("missing"))})`;
      return `<li>${escapeHtml(labelText)}</li>`;
    }).join("")}
  </ul>`;
}

function getConceptById(id) {
  return (state.chapter.concepts || []).find((concept) => concept.id === id);
}

function validateChapterData(chapter) {
  const concepts = chapter.concepts || [];
  const conceptIds = new Set(concepts.map((concept) => concept.id));

  concepts.forEach((concept) => {
    (concept.dependsOn || []).forEach((dependencyId) => {
      if (!conceptIds.has(dependencyId)) console.warn(`Missing dependency concept: ${concept.id} depends on ${dependencyId}`);
    });

    (concept.usedBy || []).forEach((usedById) => {
      if (!conceptIds.has(usedById)) console.warn(`Missing usedBy concept: ${concept.id} is used by ${usedById}`);
    });
  });

  const graph = chapter.dependencyGraph || { nodes: [], edges: [] };
  const nodeIds = new Set((graph.nodes || []).map((node) => node.id));

  (graph.edges || []).forEach((edge) => {
    if (!nodeIds.has(edge.from)) console.warn(`Missing dependency graph node: edge from ${edge.from} to ${edge.to}`);
    if (!nodeIds.has(edge.to)) console.warn(`Missing dependency graph node: edge from ${edge.from} to ${edge.to}`);
  });
}

function section(id, title, html) {
  return {
    id,
    title,
    html: `
      <article class="section-block" id="${id}">
        <div class="section-heading">
          <div>
            <p class="eyebrow">${renderLocalized(state.chapter.chapterTitle, { inline: true })}</p>
            <h2>${renderLocalized(title, { inline: true })}</h2>
          </div>
        </div>
        ${html}
      </article>
    `
  };
}

function localizedCallout(item) {
  return `<div class="callout">${renderLocalized(item.english || item.text || item)}</div>`;
}

function localizedCard(title, body) {
  return `
    <div class="card">
      <h3>${renderLocalized(title, { inline: true })}</h3>
      <p>${renderLocalized(body)}</p>
    </div>
  `;
}

function cardGrid(cards) {
  return `<div class="card-grid">${cards.join("")}</div>`;
}

function definitionTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${renderLocalized(item.term, { inline: true })}</strong></td>
      <td>${renderLocalized(item.english || item.meaning || item.definition)}</td>
    </tr>
  `).join("");
  return table([label("term"), label("meaning")], rows);
}

function connectionTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${renderLocalized(item.from, { inline: true })}</strong> -> <strong>${renderLocalized(item.to, { inline: true })}</strong></td>
      <td>${renderLocalized(item.english || item.explanation || item.meaning)}</td>
    </tr>
  `).join("");
  return table([label("connection"), label("meaning")], rows);
}

function mathTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${renderLocalized(item.idea, { inline: true })}</strong></td>
      <td>${renderLocalized(item.meaning || item.english)}</td>
    </tr>
  `).join("");
  return table([label("mathematicalIdea"), label("physicsMeaning")], rows);
}

function formulaGroups(groups, includeTeacherColumns) {
  return groups.map((group) => {
    const rows = (group.items || []).map((item) => `
      <tr>
        <td><span class="formula">${formatFormula(item.formula)}</span></td>
        ${includeTeacherColumns
          ? `<td>${renderLocalized(item.meaning)}</td><td>${renderLocalized(item.whenToUse || item.use)}</td>`
          : `<td>${renderLocalized(item.use || item.meaning)}</td>`}
      </tr>
    `).join("");

    const headers = includeTeacherColumns ? [label("formula"), label("meaning"), label("useWhen")] : [label("formula"), label("use")];

    return `
      <div class="section-block nested-section">
        <h3>${renderLocalized(group.group, { inline: true })}</h3>
        ${table(headers, rows)}
      </div>
    `;
  }).join("");
}

function problemTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${renderLocalized(item.type, { inline: true })}</strong></td>
      <td>${renderLocalized(item.strategy || item.english)}</td>
    </tr>
  `).join("");
  return table([label("problemType"), label("studentStrategy")], rows);
}

function mistakeTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${renderLocalized(item.mistake, { inline: true })}</strong></td>
      <td>${renderLocalized(item.teacherResponse || item.response)}</td>
    </tr>
  `).join("");
  return table([label("mistake"), label("teacherResponse")], rows);
}

function demonstrationCards(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${renderLocalized(item.title, { inline: true })}</h3>
      <p>${renderLocalized(item.description)}</p>
      <p><strong>${uiText("teachingPoint")}:</strong> ${renderLocalized(item.teachingPoint)}</p>
    </div>
  `));
}

function assessmentTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${renderLocalized(item.target, { inline: true })}</strong></td>
      <td>${renderLocalized(item.prompt)}</td>
    </tr>
  `).join("");
  return table([label("target"), label("prompt")], rows);
}

function diagnosticCards(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${renderLocalized(item.prompt, { inline: true })}</h3>
      <p><strong>${uiText("lookFor")}:</strong> ${renderLocalized(item.lookFor)}</p>
    </div>
  `));
}

function boardSequence(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${renderLocalized(item.title, { inline: true })}</h3>
      <ul class="plain-list">
        ${(item.boardText || []).map((line) => `<li>${renderLocalized(line)}</li>`).join("")}
      </ul>
      <p><strong>${uiText("teacherMove")}:</strong> ${renderLocalized(item.teacherMove)}</p>
    </div>
  `));
}

function dialogueCards(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${renderLocalized(item.moment, { inline: true })}</h3>
      <p><strong>${uiText("teacher")}:</strong> ${renderLocalized(item.teacher)}</p>
      <p><strong>${uiText("studentGoal")}:</strong> ${renderLocalized(item.studentGoal)}</p>
    </div>
  `));
}

function exampleCards(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${renderLocalized(item.title, { inline: true })}</h3>
      <p>${renderLocalized(item.problem)}</p>
      <p><strong>${uiText("teachingPurpose")}:</strong> ${renderLocalized(item.teachingPurpose)}</p>
    </div>
  `));
}

function vocabularyTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${renderLocalized(item.term || item.title, { inline: true })}</strong></td>
      <td>${renderLocalized(item.meaning || item.shortDefinition)}</td>
    </tr>
  `).join("");
  return table([label("term"), label("meaning")], rows);
}

function table(headers, rows) {
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>${headers.map((header) => `<th>${renderLocalized(header, { inline: true })}</th>`).join("")}</tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function pillList(items) {
  return `<ul class="pill-list">${items.map((item) => `<li>${renderLocalized(item, { inline: true })}</li>`).join("")}</ul>`;
}

function numberedList(items) {
  return `<ol class="number-list">${items.map((item) => `<li>${renderLocalized(item)}</li>`).join("")}</ol>`;
}

function formatFormula(formula) {
  const safeFormula = escapeHtml(formula);
  return safeFormula.replace(
    /([A-Za-z\u0370-\u03ff\u2206][A-Za-z0-9\u0370-\u03ff\u2206]*?)_([A-Za-z0-9]+(?:_[A-Za-z0-9]+)*)/g,
    (_match, base, subscript) => `${base}<sub>${subscript.replaceAll("_", "")}</sub>`
  );
}

function renderLocalized(value, options = {}) {
  const localized = getLocalizedParts(value);
  const en = localized.en || localized.zh || "";
  const zh = localized.zh || localized.en || "";

  if (state.languageMode === "en") return escapeHtml(en);
  if (state.languageMode === "zh") return escapeHtml(zh);
  if (!zh || zh === en) return escapeHtml(en);

  if (options.inline) {
    return `<span class="lang-inline"><span>${escapeHtml(en)}</span><span class="lang-zh-inline">${escapeHtml(zh)}</span></span>`;
  }

  return `<span class="lang-block"><span class="lang-en">${escapeHtml(en)}</span><span class="lang-zh">${escapeHtml(zh)}</span></span>`;
}

function displayText(value) {
  const localized = getLocalizedParts(value);
  if (state.languageMode === "zh") return localized.zh || localized.en || "";
  return localized.en || localized.zh || "";
}

function getLocalizedParts(value) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    if (value.en !== undefined || value.zh !== undefined) {
      return { en: String(value.en ?? value.zh ?? ""), zh: String(value.zh ?? value.en ?? "") };
    }
    if (value.english !== undefined || value.chinese !== undefined) {
      return { en: String(value.english ?? value.chinese ?? ""), zh: String(value.chinese ?? value.english ?? "") };
    }
  }
  return { en: String(value ?? ""), zh: String(value ?? "") };
}

function label(key) {
  return state.uiLabels?.sectionLabels?.[key] || key;
}

function uiText(key) {
  return escapeHtml(displayText(state.uiLabels?.[key] || state.uiLabels?.sectionLabels?.[key] || fallbackUiLabel(key)));
}

function fallbackUiLabel(key) {
  const labels = {
    teacher: { en: "Teacher Version", zh: "教师版" },
    student: { en: "Student Version", zh: "学生版" },
    script: { en: "Lesson Script", zh: "课堂脚本" },
    designer: { en: "Curriculum Designer", zh: "课程设计" },
    languageMode: { en: "Language Mode", zh: "语言模式" },
    language_en: { en: "English only", zh: "仅英文" },
    language_zh: { en: "Chinese only", zh: "仅中文" },
    language_bilingual: { en: "Bilingual", zh: "双语" },
    chapter: { en: "Chapter", zh: "章节" },
    sourceSections: { en: "source sections", zh: "来源小节" },
    conceptIds: { en: "concept IDs", zh: "概念编号" },
    minutes: { en: "min", zh: "分钟" },
    knowledgeTree: { en: "Knowledge Tree", zh: "知识树" },
    conceptFlow: { en: "Concept Flow", zh: "概念流程" },
    sections: { en: "Sections", zh: "章节导航" },
    missing: { en: "missing", zh: "缺失" }
  };
  return labels[key] || { en: key, zh: key };
}

function renderLoadError(error) {
  updateStaticLabels();
  elements.title.textContent = "Unable to load chapter";
  elements.bigQuestion.textContent = "The dashboard could not read the JSON data file.";
  elements.content.innerHTML = `
    <div class="error-box">
      <h2>JSON Load Error</h2>
      <p>${escapeHtml(error.message)}</p>
      <p>Serve this folder over local HTTP so the browser can fetch <span class="formula">${escapeHtml(state.selectedChapterUrl || DEFAULT_CHAPTER_URL)}</span>.</p>
    </div>
  `;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
