const fs = require("fs");
const path = require("path");

const root = process.cwd();
const manifestPath = path.join(root, "data", "chapters.json");
const requiredChapterFields = ["chapterId", "chapterTitle", "bigQuestion", "sourceScope", "knowledgeTree", "teacherVersion", "studentVersion", "lessonScript"];

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, ""));
  } catch (error) {
    throw new Error(`Failed to parse ${path.relative(root, filePath)}: ${error.message}`);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function isLocalizedText(value) {
  return typeof value === "string" || Boolean(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      (value.en !== undefined || value.zh !== undefined || value.english !== undefined || value.chinese !== undefined)
  );
}

function assertLocalized(value, message) {
  assert(isLocalizedText(value), message);
  if (value && typeof value === "object" && !Array.isArray(value) && (value.en !== undefined || value.zh !== undefined)) {
    assert(typeof value.en === "string", `${message} en must be a string`);
    assert(typeof value.zh === "string", `${message} zh must be a string`);
  }
}

function validateChapter(chapter, filePath) {
  const label = path.relative(root, filePath);

  requiredChapterFields.forEach((field) => {
    assert(chapter[field] !== undefined, `${label} missing required field: ${field}`);
  });

  assertLocalized(chapter.chapterTitle, `${label} chapterTitle must be localized text`);
  assertLocalized(chapter.bigQuestion, `${label} bigQuestion must be localized text`);

  assert(Array.isArray(chapter.knowledgeTree), `${label} knowledgeTree must be an array`);
  chapter.knowledgeTree.forEach((item, index) => {
    assertLocalized(item, `${label} knowledgeTree item ${index + 1} must be localized text`);
  });

  if (chapter.sections !== undefined) {
    assert(Array.isArray(chapter.sections), `${label} sections must be an array`);
    chapter.sections.forEach((section, index) => {
      assert(section.id, `${label} section ${index + 1} missing id`);
      assert(section.title, `${label} section ${section.id} missing title`);
      assertLocalized(section.title, `${label} section ${section.id} title must be localized text`);
      assert(section.summary || section.coreIdeas, `${label} section ${section.id} needs summary or coreIdeas`);
      if (section.coreIdeas !== undefined) {
        assert(Array.isArray(section.coreIdeas), `${label} section ${section.id} coreIdeas must be an array`);
      }
    });
  }

  if (chapter.concepts !== undefined) {
    assert(Array.isArray(chapter.concepts), `${label} concepts must be an array`);
    const conceptIds = new Set(chapter.concepts.map((concept) => concept.id));
    chapter.concepts.forEach((concept) => {
      ["id", "title", "shortDefinition", "dependsOn", "usedBy", "chapterSection", "category"].forEach((field) => {
        assert(concept[field] !== undefined, `${label} concept missing ${field}`);
      });
      assertLocalized(concept.title, `${label} concept ${concept.id} title must be localized text`);
      assertLocalized(concept.shortDefinition, `${label} concept ${concept.id} shortDefinition must be localized text`);
      (concept.dependsOn || []).forEach((dependencyId) => {
        assert(conceptIds.has(dependencyId), `${label} concept ${concept.id} depends on missing ${dependencyId}`);
      });
      (concept.usedBy || []).forEach((usedById) => {
        assert(conceptIds.has(usedById), `${label} concept ${concept.id} usedBy missing ${usedById}`);
      });
    });
  }

  if (chapter.dependencyGraph !== undefined) {
    const nodes = chapter.dependencyGraph.nodes || [];
    const edges = chapter.dependencyGraph.edges || [];
    const nodeIds = new Set(nodes.map((node) => node.id));
    nodes.forEach((node) => {
      assertLocalized(node.label, `${label} dependency node ${node.id} label must be localized text`);
    });
    edges.forEach((edge) => {
      assert(nodeIds.has(edge.from), `${label} dependency edge has missing from node ${edge.from}`);
      assert(nodeIds.has(edge.to), `${label} dependency edge has missing to node ${edge.to}`);
    });
  }
}

function main() {
  assert(fs.existsSync(manifestPath), "data/chapters.json does not exist");
  const manifest = readJson(manifestPath);
  assert(Array.isArray(manifest.chapters), "data/chapters.json missing chapters array");
  assert(manifest.chapters.length > 0, "data/chapters.json has no chapters");
  assert(manifest.defaultLanguageMode === "bilingual", "data/chapters.json defaultLanguageMode should be bilingual");

  const chapter2 = manifest.chapters.find((chapter) => chapter.id === "chapter-2");
  assert(chapter2, "Chapter 2 is not listed in data/chapters.json");

  manifest.chapters.forEach((entry) => {
    assert(entry.id, "chapter manifest entry missing id");
    assert(entry.title, `chapter manifest entry ${entry.id} missing title`);
    assertLocalized(entry.title, `chapter manifest entry ${entry.id} title must be localized text`);
    assert(entry.file, `chapter manifest entry ${entry.id} missing file`);
    const filePath = path.join(root, entry.file);
    assert(fs.existsSync(filePath), `${entry.file} does not exist`);
    validateChapter(readJson(filePath), filePath);
  });

  console.log(`Validated ${manifest.chapters.length} multilingual chapter data files. Chapter 2 is locatable at ${chapter2.file}.`);
}

main();
