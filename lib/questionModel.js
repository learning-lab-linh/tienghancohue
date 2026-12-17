const IMAGE_PATTERN = /^(?:https?:\/\/|\/|data:image\/)/i;

export function isImageSource(value) {
  return typeof value === "string" && IMAGE_PATTERN.test(value.trim());
}

export function normalizeQuestion(raw, index = 0) {
  const source = raw && typeof raw === "object" ? raw : {};
  const options = Array.isArray(source.options) ? source.options : [];
  return {
    id: String(source.id ?? source.question_id ?? index + 1),
    number: Number(source.number ?? source.id ?? source.question_id ?? index + 1),
    type: String(source.type ?? ""),
    instruction: String(source.instruction ?? source.type ?? ""),
    prompt: String(source.prompt ?? source.question ?? ""),
    content: typeof source.content === "string" ? source.content : "",
    passage: source.passage ?? source.context ?? "",
    groupKey: source.groupKey ?? source.group_key ?? source.group?.key ?? null,
    groupTitle: source.groupTitle ?? source.group?.title ?? source.groupHeader ?? "",
    blocks: Array.isArray(source.blocks) ? source.blocks : [],
    table: source.table ?? null,
    image: source.image ?? null,
    sourceImageUrl: source.sourceImageUrl ?? source.source_image_url ?? "",
    ocrStatus: source.ocrStatus ?? source.ocr_status ?? "legacy",
    published: source.published !== false,
    options: options.map((option) => (typeof option === "string" ? option : option)),
    solution: String(source.solution ?? ""),
  };
}

export function normalizeQuestionSet(rows) {
  return (Array.isArray(rows) ? rows : []).map(normalizeQuestion);
}

export function groupQuestions(questions) {
  const groups = [];
  const byKey = new Map();
  let activeKey = null;
  for (const question of questions) {
    if (question.groupKey) activeKey = question.groupKey;
    else if (question.groupTitle) activeKey = `group-${question.groupTitle}`;
    const key = question.groupKey || activeKey || `question-${question.id}`;
    let group = byKey.get(key);
    if (!group) {
      group = { key, title: question.groupTitle, passage: question.passage, questions: [] };
      byKey.set(key, group);
      groups.push(group);
    }
    if (!group.title && question.groupTitle) group.title = question.groupTitle;
    group.questions.push(question);
  }
  return groups;
}

export function scoreQuestions(questions, answers, answerKey) {
  const answered = questions.filter((question) => answers[question.id] != null);
  const correct = answerKey
    ? questions.filter((question) => String(answers[question.id]) === String(answerKey[question.id])).length
    : 0;
  return { correct, wrong: answered.length - correct, unanswered: questions.length - answered.length };
}

