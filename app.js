const DATA_URL = "data/chapter-1-kinematics.json";

const state = {
  chapter: null,
  activeTab: "teacher"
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

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Could not load ${DATA_URL}`);
    }

    state.chapter = await response.json();
    renderShell();
    renderActiveTab();
  } catch (error) {
    renderLoadError(error);
  }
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

function renderShell() {
  const chapter = state.chapter;
  elements.title.textContent = `${chapter.chapterId.toUpperCase()}: ${chapter.chapterTitle}`;
  elements.bigQuestion.textContent = chapter.bigQuestion;
  elements.meta.innerHTML = `
    <div>${chapter.sourceScope.length} source sections</div>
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
    script: renderLessonScript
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
        <td><span class="formula">${escapeHtml(item.formula)}</span></td>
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

function renderLoadError(error) {
  elements.title.textContent = "Unable to load chapter";
  elements.bigQuestion.textContent = "The dashboard could not read the JSON data file.";
  elements.content.innerHTML = `
    <div class="error-box">
      <h2>JSON Load Error</h2>
      <p>${escapeHtml(error.message)}</p>
      <p>Serve this folder over local HTTP so the browser can fetch <span class="formula">${DATA_URL}</span>.</p>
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

