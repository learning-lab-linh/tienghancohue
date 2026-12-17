import fs from "node:fs/promises";

const [legacyPath, structuredPath, outputPath] = process.argv.slice(2);
if (!legacyPath || !structuredPath || !outputPath) {
  console.error("Usage: node scripts/import-structured-questions.mjs <legacy.json> <ocr-review.json> <output.json>");
  process.exit(1);
}

const legacy = JSON.parse(await fs.readFile(legacyPath, "utf8"));
const structured = JSON.parse(await fs.readFile(structuredPath, "utf8"));
const legacyQuestions = Array.isArray(legacy) ? legacy : legacy.questions;
const structuredQuestions = Array.isArray(structured) ? structured : structured.questions;
if (!Array.isArray(legacyQuestions) || !Array.isArray(structuredQuestions)) throw new Error("Both files must contain questions[]");

const byId = new Map(structuredQuestions.map((question) => [String(question.id ?? question.question_id), question]));
const questions = legacyQuestions.map((legacyQuestion, index) => {
  const id = String(legacyQuestion.id ?? legacyQuestion.question_id ?? index + 1);
  const reviewed = byId.get(id);
  if (!reviewed) return { ...legacyQuestion, sourceImageUrl: legacyQuestion.content || "", ocrStatus: "legacy" };
  return {
    ...legacyQuestion,
    ...reviewed,
    id,
    sourceImageUrl: reviewed.sourceImageUrl || reviewed.source_image_url || legacyQuestion.content || "",
    ocrStatus: reviewed.ocrStatus || "review",
  };
});

await fs.writeFile(outputPath, `${JSON.stringify({ ...legacy, questions }, null, 2)}\n`);
console.log(`Merged ${questions.length} questions. Original images were preserved in sourceImageUrl.`);
