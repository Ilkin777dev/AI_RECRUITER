// src/api/groq.js

import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
  maxRetries: 0,
});

const MODEL = "openai/gpt-oss-20b";

const TOTAL_QUESTIONS = 10;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isRateLimitError(error) {
  return (
    error?.status === 429 ||
    error?.response?.status === 429 ||
    String(error?.message || "").includes("429") ||
    String(error?.message || "")
      .toLowerCase()
      .includes("rate limit")
  );
}

function getRetryDelay(error) {
  const retryAfter =
    error?.headers?.["retry-after"] ||
    error?.response?.headers?.["retry-after"];

  const seconds = Number(retryAfter);

  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(seconds * 1000, 10000);
  }

  return 4000;
}

async function createCompletion(payload) {
  try {
    return await groq.chat.completions.create(payload);
  } catch (error) {
    if (!isRateLimitError(error)) {
      throw error;
    }

    const delay = getRetryDelay(error);

    console.warn(`Groq rate limit. Retry after ${delay}ms`);

    await sleep(delay);

    return await groq.chat.completions.create(payload);
  }
}

function parseJsonResponse(completion) {
  const content = completion?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Groq boş cavab qaytardı.");
  }

  let cleaned = content.trim();

  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");

    const lastBrace = cleaned.lastIndexOf("}");

    if (firstBrace !== -1 && lastBrace !== -1) {
      const jsonPart = cleaned.slice(firstBrace, lastBrace + 1);

      try {
        return JSON.parse(jsonPart);
      } catch {
        // Continue below.
      }
    }

    throw new Error("Groq düzgün JSON qaytarmadı.");
  }
}

function prepareSolanaContext(solanaData) {
  if (!solanaData) {
    return "Solana məlumatı mövcud deyil.";
  }

  try {
    const serialized = JSON.stringify(solanaData);

    /*
     * Keep this VERY small.
     *
     * Sending huge Solana JSON makes Groq
     * slower and consumes TPM much faster.
     */
    return serialized.length > 1200
      ? `${serialized.slice(0, 1200)}...`
      : serialized;
  } catch {
    return "Solana məlumatı mövcud deyil.";
  }
}

function validateQuiz(questions) {
  if (!Array.isArray(questions) || questions.length !== TOTAL_QUESTIONS) {
    return false;
  }

  const difficultyCount = {
    easy: 0,
    medium: 0,
    hard: 0,
  };

  const typeCount = {
    multiple_choice: 0,
    open: 0,
  };

  const ids = new Set();

  for (const question of questions) {
    if (
      !question ||
      !question.id ||
      !question.question ||
      !question.type ||
      !question.difficulty
    ) {
      return false;
    }

    if (ids.has(question.id)) {
      return false;
    }

    ids.add(question.id);

    if (!["easy", "medium", "hard"].includes(question.difficulty)) {
      return false;
    }

    if (!["multiple_choice", "open"].includes(question.type)) {
      return false;
    }

    difficultyCount[question.difficulty] += 1;

    typeCount[question.type] += 1;

    if (question.type === "multiple_choice") {
      if (!Array.isArray(question.options) || question.options.length !== 4) {
        return false;
      }

      const optionIds = question.options.map((option) => option?.id);

      if (!["A", "B", "C", "D"].every((id) => optionIds.includes(id))) {
        return false;
      }

      if (
        question.options.some(
          (option) => !option?.text || typeof option.text !== "string",
        )
      ) {
        return false;
      }

      if (!["A", "B", "C", "D"].includes(question.correctAnswer)) {
        return false;
      }
    }

    if (question.type === "open") {
      if (!Array.isArray(question.options)) {
        return false;
      }

      if (
        typeof question.correctAnswer !== "string" ||
        !question.correctAnswer.trim()
      ) {
        return false;
      }
    }
  }

  return (
    difficultyCount.easy === 4 &&
    difficultyCount.medium === 4 &&
    difficultyCount.hard === 2 &&
    typeCount.multiple_choice === 8 &&
    typeCount.open === 2
  );
}

function buildGenerationPrompt({ position, solanaContext }) {
  return `
Texniki müsahibə üçün EXACTLY 10 sual yarat.

Vəzifə:
${position || "Software Engineer"}

Solana konteksti:
${solanaContext}

MƏCBURİ STRUKTUR:

10 sual.

ÇƏTİNLİK:
- 4 easy
- 4 medium
- 2 hard

TİP:
- 8 multiple_choice
- 2 open

SIRALAMA DƏQİQ BELƏ OLSUN:

q1 = easy + multiple_choice
q2 = easy + multiple_choice
q3 = easy + multiple_choice
q4 = easy + multiple_choice


q5 = medium + multiple_choice
q6 = medium + multiple_choice
q7 = medium + multiple_choice
q8 = medium + multiple_choice


q9 = hard + open
q10 = hard + open


MULTIPLE_CHOICE:
- exactly 4 options
- option IDs: A, B, C, D
- correctAnswer: A/B/C/D

OPEN:
- options: []
- correctAnswer: ideal/reference technical answer

Bütün suallar Azərbaycan dilində olsun.

YALNIZ JSON QAYTAR.

FORMAT:

{
  "questions": [
    {
      "id": "q1",
      "type": "multiple_choice",
      "difficulty": "easy",
      "question": "Sual",
      "options": [
        {
          "id": "A",
          "text": "Variant"
        },
        {
          "id": "B",
          "text": "Variant"
        },
        {
          "id": "C",
          "text": "Variant"
        },
        {
          "id": "D",
          "text": "Variant"
        }
      ],
      "correctAnswer": "A"
    },
    {
      "id": "q9",
      "type": "open",
      "difficulty": "hard",
      "question": "Sual",
      "options": [],
      "correctAnswer": "İdeal cavab"
    }
  ]
}

IMPORTANT:
"questions" array EXACTLY 10 element olmalıdır.
`;
}

export async function generateQuiz({ position = "", solanaData = null } = {}) {
  const solanaContext = prepareSolanaContext(solanaData);

  const prompt = buildGenerationPrompt({
    position,
    solanaContext,
  });

  /*
   * Only ONE AI generation request.
   *
   * This is intentional:
   * multiple automatic retries make the UI
   * much slower and increase rate-limit problems.
   */
  const completion = await createCompletion({
    model: MODEL,

    messages: [
      {
        role: "system",
        content: "Yalnız düzgün JSON qaytar. Texniki müsahibə generatorusan.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],

    temperature: 0.1,
    reasoning_effort: "low",

    /*
     * Keep output small.
     */
    max_tokens: 2800,

    response_format: {
      type: "json_object",
    },
  });

  const parsed = parseJsonResponse(completion);

  const questions = Array.isArray(parsed) ? parsed : parsed?.questions;

  if (!validateQuiz(questions)) {
    console.error("Groq returned invalid quiz:", parsed);

    throw new Error("AI 9 sualı düzgün formatda qaytarmadı.");
  }

  return questions;
}

export async function evaluateOpenAnswers({
  questions = [],
  answers = {},
} = {}) {
  if (!questions.length) {
    return {
      results: [],
    };
  }

  const evaluationQuestions = questions.map((question) => ({
    id: question.id,
    question: question.question,
    referenceAnswer: question.correctAnswer,
    candidateAnswer: answers[question.id] || "",
  }));

  const prompt = `
Texniki müsahibədə açıq sualların cavablarını qiymətləndir.

Hər cavaba 0-10 arası bal ver.

0 = cavab yoxdur və ya tamamilə səhv
5 = qismən düzgün
10 = texniki olaraq tam və düzgün cavab

Reference answer yalnız müqayisə meyarıdır.

Azərbaycan dilində qısa feedback yaz.

Suallar:
${JSON.stringify(evaluationQuestions)}

YALNIZ BU JSON FORMATINI QAYTAR:

{
  "results": [
    {
      "questionId": "q3",
      "score": 8,
      "feedback": "Qısa izah"
    }
  ]
}
`;

  const completion = await createCompletion({
    model: MODEL,

    messages: [
      {
        role: "system",
        content:
          "Texniki cavabları 0-10 arası qiymətləndir. Yalnız JSON qaytar.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],

    temperature: 0.1,
    reasoning_effort: "low",
    max_tokens: 1200,

    response_format: {
      type: "json_object",
    },
  });

  const parsed = parseJsonResponse(completion);

  if (!Array.isArray(parsed?.results)) {
    throw new Error("Açıq sualların qiymətləndirilməsi düzgün formatda deyil.");
  }

  return {
    results: parsed.results.map((result) => ({
      questionId: String(result?.questionId || ""),

      score: Math.min(10, Math.max(0, Number(result?.score) || 0)),

      feedback: String(result?.feedback || ""),
    })),
  };
}
