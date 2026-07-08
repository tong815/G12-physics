const DEFAULT_CHAPTER_URL = "data/chapter-1-kinematics.json";
const CHAPTER_MANIFEST_URL = "data/chapters.json";

const state = {
  chapter: null,
  chapters: [],
  selectedChapterUrl: DEFAULT_CHAPTER_URL,
  activeTab: "teacher",
  selectedConceptId: null
};

const elements = {
  title: document.querySelector("#chapter-title"),
  bigQuestion: document.querySelector("#big-question"),
  meta: document.querySelector("#chapter-meta"),
  tree: document.querySelector("#knowledge-tree"),
  content: document.querySelector("#content"),
  navList: document.querySelector("#section-nav-list"),
  tabButtons: document.querySelectorAll(".tab-button")
};

init();

async function init() {
  bindTabs();
  bindDesignerInteractions();
  bindChapterSelector();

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
    if (!response.ok) {
      throw new Error(`Could not load ${CHAPTER_MANIFEST_URL}`);
    }

    const manifest = await response.json();
    state.chapters = manifest.chapters || [];
    const defaultChapter = state.chapters.find((chapter) => chapter.id === manifest.defaultChapterId) || state.chapters[0];
    state.selectedChapterUrl = defaultChapter?.file || DEFAULT_CHAPTER_URL;
  } catch (error) {
    console.warn(`Chapter manifest unavailable; falling back to ${DEFAULT_CHAPTER_URL}.`, error);
    state.chapters = [{ id: "chapter-1", title: "Kinematics", file: DEFAULT_CHAPTER_URL }];
    state.selectedChapterUrl = DEFAULT_CHAPTER_URL;
  }
}

async function fetchChapter(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${url}`);
  }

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

function bindChapterSelector() {
  elements.meta.addEventListener("change", async (event) => {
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

function renderShell() {
  const chapter = state.chapter;
  const conceptCount = chapter.concepts?.length || 0;
  elements.title.textContent = `${chapter.chapterId.toUpperCase()}: ${chapter.chapterTitle}`;
  elements.bigQuestion.textContent = chapter.bigQuestion;
  elements.meta.innerHTML = `
    <label class="chapter-select-label" for="chapter-select">Chapter</label>
    <select id="chapter-select" class="chapter-select">
      ${state.chapters.map((item) => `<option value="${escapeHtml(item.file)}" ${item.file === state.selectedChapterUrl ? "selected" : ""}>${escapeHtml(item.id)}: ${escapeHtml(item.title)}</option>`).join("")}
    </select>
    <div>${chapter.sourceScope.length} source sections</div>
    <div>${conceptCount} concept IDs</div>
    <div>${chapter.lessonScript.durationMinutes} min lesson script</div>
  `;

  elements.tree.innerHTML = chapter.knowledgeTree
    .map((node, index) => {
      const arrow = index < chapter.knowledgeTree.length - 1 ? `<span class="tree-arrow">-></span>` : "";
      return `<span class="tree-node">${escapeHtml(node)}</span>${arrow}`;
    })
    .join("");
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
}

function renderSectionNav(sections) {
  elements.navList.innerHTML = sections
    .map((section) => `<button class="nav-link" type="button" data-target="${section.id}">${escapeHtml(section.title)}</button>`)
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
    section("teacher-big-idea", "Chapter Big Idea", bilingualCallout(teacher.chapterBigIdea)),
    section("teacher-core-concepts", "Core Concepts", cardGrid(teacher.coreConcepts.map((item) => bilingualCard(item.title, item.english, item.chinese)))),
    section("teacher-definitions", "Definitions", definitionTable(teacher.definitions)),
    section("teacher-connections", "Connections Between Concepts", connectionTable(teacher.connections)),
    section("teacher-math", "Mathematical Intuition", mathTable(teacher.mathematicalIntuition)),
    section("teacher-physical", "Physical Intuition", cardGrid(teacher.physicalIntuition.map((item) => bilingualCard("Physical Idea", item.english, item.chinese)))),
    section("teacher-formulas", "Formula Map", formulaGroups(teacher.formulaMap, true)),
    section("teacher-problems", "Typical Problem Types", problemTable(teacher.typicalProblems)),
    section("teacher-mistakes", "Common Student Mistakes", mistakeTable(teacher.commonMistakes)),
    section("teacher-questions", "Teaching Questions", cardGrid(teacher.teachingQuestions.map((item) => bilingualCard(item.question, item.purpose, item.chinese)))),
    section("teacher-demos", "Suggested Demonstrations", demonstrationCards(teacher.demonstrations)),
    section("teacher-extensions", "Extension Ideas", cardGrid(teacher.extensionIdeas.map((item) => bilingualCard("Extension", item.english, item.chinese)))),
    section("teacher-assessment", "Assessment Suggestions", assessmentTable(teacher.assessmentSuggestions))
  ];
}

function renderStudentVersion() {
  const student = state.chapter.studentVersion;

  return [
    section("student-question", "Chapter Big Question", `<div class="callout">${escapeHtml(student.chapterBigQuestion)}</div>`),
    section("student-tree", "Knowledge Tree", pillList(student.knowledgeTree)),
    section("student-vocab", "Key Vocabulary", simpleTable(student.keyVocabulary, ["term", "meaning"], ["Term", "Meaning"])),
    section("student-formulas", "Formula Map", formulaGroups(student.formulaMap, false)),
    section("student-ideas", "Core Ideas", numberedList(student.coreIdeas)),
    section("student-choose", "How to Choose a Formula", numberedList(student.howToChooseFormula)),
    section("student-mistakes", "Common Mistakes", numberedList(student.commonMistakes)),
    section("student-practice", "Mini Practice Questions", numberedList(student.miniPracticeQuestions))
  ];
}

function renderLessonScript() {
  const script = state.chapter.lessonScript;

  return [
    section("script-overview", "Lesson Overview", `
      <div class="callout">
        <h3>${escapeHtml(script.title)}</h3>
        <p>Lesson ID: ${escapeHtml(script.lessonId)}</p>
        <p>Suggested duration: ${script.durationMinutes} minutes</p>
      </div>
    `),
    section("script-diagnostic", "First Lesson Diagnostic Plan", diagnosticCards(script.diagnosticPlan)),
    section("script-opening", "Opening Questions", numberedList(script.openingQuestions)),
    section("script-board", "Board Writing Sequence", boardSequence(script.boardWritingSequence)),
    section("script-dialogue", "Sample Teacher Dialogue", dialogueCards(script.teacherDialogue)),
    section("script-checkpoints", "Student Checkpoints", numberedList(script.studentCheckpoints)),
    section("script-examples", "Example Problems", exampleCards(script.exampleProblems)),
    section("script-exit", "Exit Ticket", numberedList(script.exitTicket)),
    section("script-homework", "Homework Suggestions", numberedList(script.homework))
  ];
}

function renderCurriculumDesigner() {
  const concepts = state.chapter.concepts || [];
  if (!concepts.length) {
    return [section("designer-empty", "Curriculum Designer", '<div class="error-box"><h2>No concepts found</h2><p>Add a concepts array to the chapter JSON.</p></div>')];
  }

  if (!state.selectedConceptId || !getConceptById(state.selectedConceptId)) {
    state.selectedConceptId = concepts[0].id;
  }

  return [
    section("designer-path", "Course -> Unit -> Chapter -> Concepts", renderCoursePath()),
    section("designer-map", "Dependency Map", renderDependencyMap()),
    section("designer-concepts", "Concept Cards", renderConceptCards()),
    section("designer-detail", "Selected Concept Detail", renderConceptDetail(state.selectedConceptId))
  ];
}

function renderCoursePath() {
  const chapter = state.chapter;
  const course = chapter.course || { code: "SPH4U", title: "Physics 12", unit: "Kinematics" };

  return `
    <div class="curriculum-path" aria-label="Curriculum hierarchy">
      <div class="path-card"><span>Course</span><strong>${escapeHtml(course.code)} ${escapeHtml(course.title)}</strong></div>
      <div class="path-arrow">-></div>
      <div class="path-card"><span>Unit</span><strong>${escapeHtml(course.unit)}</strong></div>
      <div class="path-arrow">-></div>
      <div class="path-card"><span>Chapter</span><strong>${escapeHtml(chapter.chapterId)}: ${escapeHtml(chapter.chapterTitle)}</strong></div>
      <div class="path-arrow">-></div>
      <div class="path-card"><span>Concepts</span><strong>${chapter.concepts.length} mapped concepts</strong></div>
    </div>
  `;
}

function renderDependencyMap() {
  const graph = state.chapter.dependencyGraph || { nodes: [], edges: [] };
  const conceptsById = new Map((state.chapter.concepts || []).map((concept) => [concept.id, concept]));

  return `
    <div class="dependency-map">
      ${graph.nodes.map((node) => {
        const concept = conceptsById.get(node.id);
        const outgoing = graph.edges.filter((edge) => edge.from === node.id);
        const incoming = graph.edges.filter((edge) => edge.to === node.id);
        const isActive = node.id === state.selectedConceptId;

        return `
          <button class="dependency-node ${isActive ? "active" : ""}" type="button" data-concept-id="${escapeHtml(node.id)}">
            <span class="concept-id">${escapeHtml(node.id)}</span>
            <strong>${escapeHtml(node.label)}</strong>
            <span>${escapeHtml(node.type)}</span>
            <small>${incoming.length} dependencies -> ${outgoing.length} used by</small>
            ${concept ? `<small>${escapeHtml(concept.chapterSection)} | ${escapeHtml(concept.category)}</small>` : ""}
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function renderConceptCards() {
  return `<div class="card-grid concept-card-grid">
    ${state.chapter.concepts.map((concept) => {
      const isActive = concept.id === state.selectedConceptId;
      return `
        <button class="concept-card ${isActive ? "active" : ""}" type="button" data-concept-id="${escapeHtml(concept.id)}">
          <span class="concept-id">${escapeHtml(concept.id)}</span>
          <strong>${escapeHtml(concept.title)}</strong>
          <span>${escapeHtml(concept.shortDefinition)}</span>
        </button>
      `;
    }).join("")}
  </div>`;
}

function renderConceptDetail(conceptId) {
  const concept = getConceptById(conceptId);
  if (!concept) {
    return '<div class="error-box"><h2>Concept not found</h2><p>The selected concept ID is missing from the JSON.</p></div>';
  }

  return `
    <div class="concept-detail">
      <div class="callout">
        <p class="eyebrow">${escapeHtml(concept.id)}</p>
        <h3>${escapeHtml(concept.title)}</h3>
        <p>${escapeHtml(concept.shortDefinition)}</p>
      </div>
      <div class="two-column">
        <div class="card">
          <h3>Depends On</h3>
          ${relationshipList(concept.dependsOn)}
        </div>
        <div class="card">
          <h3>Used By</h3>
          ${relationshipList(concept.usedBy)}
        </div>
      </div>
      <div class="two-column">
        <div class="card">
          <h3>Chapter Section</h3>
          <p>${escapeHtml(concept.chapterSection)}</p>
        </div>
        <div class="card">
          <h3>Category</h3>
          <p>${escapeHtml(concept.category)}</p>
        </div>
      </div>
      <div class="card">
        <h3>Teaching Note</h3>
        <p>${escapeHtml(concept.teachingNote || "Add a teaching note for this concept in the JSON.")}</p>
      </div>
    </div>
  `;
}

function relationshipList(ids) {
  if (!ids || !ids.length) return '<p class="muted-text">None listed.</p>';

  return `<ul class="plain-list">
    ${ids.map((id) => {
      const concept = getConceptById(id);
      const label = concept ? `${id} ${concept.title}` : `${id} (missing)`;
      return `<li>${escapeHtml(label)}</li>`;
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
      if (!conceptIds.has(dependencyId)) {
        console.warn(`Missing dependency concept: ${concept.id} depends on ${dependencyId}`);
      }
    });

    (concept.usedBy || []).forEach((usedById) => {
      if (!conceptIds.has(usedById)) {
        console.warn(`Missing usedBy concept: ${concept.id} is used by ${usedById}`);
      }
    });
  });

  const graph = chapter.dependencyGraph || { nodes: [], edges: [] };
  const nodeIds = new Set((graph.nodes || []).map((node) => node.id));

  (graph.edges || []).forEach((edge) => {
    if (!nodeIds.has(edge.from)) {
      console.warn(`Missing dependency graph node: edge from ${edge.from} to ${edge.to}`);
    }

    if (!nodeIds.has(edge.to)) {
      console.warn(`Missing dependency graph node: edge from ${edge.from} to ${edge.to}`);
    }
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
            <p class="eyebrow">${escapeHtml(state.chapter.chapterTitle)}</p>
            <h2>${escapeHtml(title)}</h2>
          </div>
        </div>
        ${html}
      </article>
    `
  };
}

function bilingualCallout(item) {
  return `
    <div class="callout">
      <p>${escapeHtml(item.english)}</p>
      <p class="translation"><span class="translation-label">Chinese Translation:</span>${escapeHtml(item.chinese)}</p>
    </div>
  `;
}

function bilingualCard(title, english, chinese) {
  return `
    <div class="card">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(english)}</p>
      <p class="translation"><span class="translation-label">Chinese Translation:</span>${escapeHtml(chinese)}</p>
    </div>
  `;
}

function cardGrid(cards) {
  return `<div class="card-grid">${cards.join("")}</div>`;
}

function definitionTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${escapeHtml(item.term)}</strong></td>
      <td>${escapeHtml(item.english)}</td>
      <td>${escapeHtml(item.chinese)}</td>
    </tr>
  `).join("");

  return table(["Term", "English", "Chinese Translation"], rows);
}

function connectionTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${escapeHtml(item.from)}</strong> -> <strong>${escapeHtml(item.to)}</strong></td>
      <td>${escapeHtml(item.english)}</td>
      <td>${escapeHtml(item.chinese)}</td>
    </tr>
  `).join("");

  return table(["Connection", "English", "Chinese Translation"], rows);
}

function mathTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${escapeHtml(item.idea)}</strong></td>
      <td>${escapeHtml(item.meaning)}</td>
      <td>${escapeHtml(item.chinese)}</td>
    </tr>
  `).join("");

  return table(["Mathematical Idea", "Physics Meaning", "Chinese Translation"], rows);
}

function formulaGroups(groups, includeChinese) {
  return groups.map((group) => {
    const rows = group.items.map((item) => `
      <tr>
        <td><span class="formula">${formatFormula(item.formula)}</span></td>
        ${
          includeChinese
            ? `
              <td>${escapeHtml(item.meaning || "")}</td>
              <td>${escapeHtml(item.whenToUse || "")}</td>
              <td>${escapeHtml(item.chinese || "")}</td>
            `
            : `<td>${escapeHtml(item.use || item.meaning || "")}</td>`
        }
      </tr>
    `).join("");

    const headers = includeChinese
      ? ["Formula", "Meaning", "Use When", "Chinese Translation"]
      : ["Formula", "Use"];

    return `
      <div class="section-block">
        <h3>${escapeHtml(group.group)}</h3>
        ${table(headers, rows)}
      </div>
    `;
  }).join("");
}

function problemTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${escapeHtml(item.type)}</strong></td>
      <td>${escapeHtml(item.strategy)}</td>
      <td>${escapeHtml(item.chinese)}</td>
    </tr>
  `).join("");

  return table(["Problem Type", "Student Strategy", "Chinese Translation"], rows);
}

function mistakeTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${escapeHtml(item.mistake)}</strong></td>
      <td>${escapeHtml(item.teacherResponse)}</td>
      <td>${escapeHtml(item.chinese)}</td>
    </tr>
  `).join("");

  return table(["Mistake", "Teacher Response", "Chinese Translation"], rows);
}

function demonstrationCards(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.description)}</p>
      <p><strong>Teaching point:</strong> ${escapeHtml(item.teachingPoint)}</p>
      <p class="translation"><span class="translation-label">Chinese Translation:</span>${escapeHtml(item.chinese)}</p>
    </div>
  `));
}

function assessmentTable(items) {
  const rows = items.map((item) => `
    <tr>
      <td><strong>${escapeHtml(item.target)}</strong></td>
      <td>${escapeHtml(item.prompt)}</td>
      <td>${escapeHtml(item.chinese)}</td>
    </tr>
  `).join("");

  return table(["Target", "Prompt", "Chinese Translation"], rows);
}

function diagnosticCards(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${escapeHtml(item.prompt)}</h3>
      <p><strong>Look for:</strong> ${escapeHtml(item.lookFor)}</p>
    </div>
  `));
}

function boardSequence(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${escapeHtml(item.title)}</h3>
      <ul class="plain-list">
        ${item.boardText.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
      </ul>
      <p><strong>Teacher move:</strong> ${escapeHtml(item.teacherMove)}</p>
    </div>
  `));
}

function dialogueCards(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${escapeHtml(item.moment)}</h3>
      <p><strong>Teacher:</strong> ${escapeHtml(item.teacher)}</p>
      <p><strong>Student goal:</strong> ${escapeHtml(item.studentGoal)}</p>
    </div>
  `));
}

function exampleCards(items) {
  return cardGrid(items.map((item) => `
    <div class="card">
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.problem)}</p>
      <p><strong>Teaching purpose:</strong> ${escapeHtml(item.teachingPurpose)}</p>
    </div>
  `));
}

function simpleTable(items, keys, headers) {
  const rows = items.map((item) => `
    <tr>
      ${keys.map((key) => `<td>${escapeHtml(item[key])}</td>`).join("")}
    </tr>
  `).join("");

  return table(headers, rows);
}

function table(headers, rows) {
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function pillList(items) {
  return `<ul class="pill-list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function numberedList(items) {
  return `<ol class="number-list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>`;
}

function formatFormula(formula) {
  const safeFormula = escapeHtml(formula);
  return safeFormula.replace(
    /([A-Za-z\u0370-\u03ff\u2206][A-Za-z0-9\u0370-\u03ff\u2206]*?)_([A-Za-z0-9]+(?:_[A-Za-z0-9]+)*)/g,
    (_match, base, subscript) => `${base}<sub>${subscript.replaceAll("_", "")}</sub>`
  );
}
function renderLoadError(error) {
  elements.title.textContent = "Unable to load chapter";
  elements.bigQuestion.textContent = "The dashboard could not read the JSON data file.";
  elements.content.innerHTML = `
    <div class="error-box">
      <h2>JSON Load Error</h2>
      <p>${escapeHtml(error.message)}</p>
      <p>Serve this folder over local HTTP so the browser can fetch <span class="formula">${state.selectedChapterUrl || DEFAULT_CHAPTER_URL}</span>.</p>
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
