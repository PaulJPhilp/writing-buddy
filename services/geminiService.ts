import type { Content, GenerationConfig } from "@google/generative-ai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import type { EditorialChange, TrackedChange, Workflow } from "../types";
import { getArticle } from "./notionService";

dotenv.config();

let API_KEY =
  process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || "";
let genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;
let modelName = "gemini-1.5-pro-latest";

export function setApiKey(apiKey: string) {
  API_KEY = apiKey;
  genAI = new GoogleGenerativeAI(API_KEY);
}

export function setModel(model: string) {
  modelName = model;
}

export async function callGemini(
  prompt: string,
  generationConfig: GenerationConfig
) {
  if (!genAI) {
    throw new Error(
      "Gemini API key not configured. Please set it in the settings menu."
    );
  }
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig,
  });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function callGeminiWithPrompts(
  prompts: string[],
  generationConfig: GenerationConfig
) {
  if (!genAI) {
    throw new Error(
      "Gemini API key not configured. Please set it in the settings menu."
    );
  }
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig,
  });
  const responses: string[] = [];
  for (const prompt of prompts) {
    const result = await model.generateContent(prompt);
    responses.push(result.response.text());
  }
  return responses;
}

export async function callGeminiWithContent(
  content: Content[],
  generationConfig: GenerationConfig
) {
  if (!genAI) {
    throw new Error(
      "Gemini API key not configured. Please set it in the settings menu."
    );
  }
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig,
  });
  const result = await model.generateContent({
    contents: content,
  });
  return result.response.text();
}

export async function getChanges(
  pageId: string,
  workflow: Workflow
): Promise<TrackedChange[]> {
  if (!genAI) {
    throw new Error(
      "Gemini API key not configured. Please set it in the settings menu."
    );
  }

  const articleData = await getArticle(
    "articles",
    pageId,
    "https://effect-notion.vercel.app"
  );
  const prompt = `
    You are an expert copywriter. Your job is to edit the following article
    to fit the style of a given publication. The article is in markdown format.
    You will be given a workflow object that contains the publication's style guide.
    You will return a list of changes in JSON format.
    Each change should have a "summary" and "text" property.
    The "summary" property should be a short summary of the change.
    The "text" property should be the full text of the change.
    Here is the article:
    ${JSON.stringify(articleData)}
    Here is the workflow:
    ${JSON.stringify(workflow)}
    `;
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: "application/json",
    },
  });
  const result = await model.generateContent(prompt);
  const changes = JSON.parse(result.response.text());
  return changes;
}

export async function copyeditText(
  text: string,
  targetAudience?: string,
  goal?: string
): Promise<{ editorialChanges: EditorialChange[]; finalText: string }> {
  if (!genAI) {
    throw new Error(
      "Gemini API key not configured. Please set it in the settings menu."
    );
  }

  const audienceContext = targetAudience
    ? `\nTarget Audience: ${targetAudience}`
    : "";
  const goalContext = goal ? `\nGoal: ${goal}` : "";

  const prompt = `You are an expert AP Style copyeditor. Review the following text and provide editorial changes.${audienceContext}${goalContext}

Text to edit:
${text}

Return a JSON object with:
1. "editorialChanges": An array of objects, each with "originalPhrase", "suggestedChange", and "reason"
2. "finalText": The complete edited text with all changes applied

Be thorough but conservative. Only suggest changes that improve clarity, correctness, or AP Style compliance.`;

  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const result = await model.generateContent(prompt);
  return JSON.parse(result.response.text());
}

export async function adjustReadingGrade(
  text: string,
  targetGrade: string
): Promise<{ editorialChanges: EditorialChange[]; finalText: string }> {
  if (!genAI) {
    throw new Error(
      "Gemini API key not configured. Please set it in the settings menu."
    );
  }

  const prompt = `You are an expert editor specializing in readability. Adjust the following text to be appropriate for a ${targetGrade} reading level.

Text to adjust:
${text}

Return a JSON object with:
1. "editorialChanges": An array of objects, each with "originalPhrase", "suggestedChange", and "reason"
2. "finalText": The complete adjusted text

Focus on sentence structure, word choice, and overall comprehension for the target reading level.`;

  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const result = await model.generateContent(prompt);
  return JSON.parse(result.response.text());
}

export async function calculateReadingGrade(text: string): Promise<string> {
  if (!genAI) {
    throw new Error(
      "Gemini API key not configured. Please set it in the settings menu."
    );
  }

  const prompt = `Analyze the reading level of the following text and return ONLY the grade level (e.g., "8th Grade", "College Level", "6th Grade").

Text to analyze:
${text}

Return only the grade level, nothing else.`;

  const model = genAI.getGenerativeModel({
    model: modelName,
  });

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}

export async function editorInChiefReview(
  text: string,
  targetAudience?: string,
  goal?: string
): Promise<{ editorialChanges: EditorialChange[]; finalText: string }> {
  if (!genAI) {
    throw new Error(
      "Gemini API key not configured. Please set it in the settings menu."
    );
  }

  const audienceContext = targetAudience
    ? `\nTarget Audience: ${targetAudience}`
    : "";
  const goalContext = goal ? `\nGoal: ${goal}` : "";

  const prompt = `You are an Editor-in-Chief performing a final review. Check for overall quality, consistency, tone, and ensure the piece achieves its goal.${audienceContext}${goalContext}

Text to review:
${text}

Return a JSON object with:
1. "editorialChanges": An array of objects, each with "originalPhrase", "suggestedChange", and "reason"
2. "finalText": The complete reviewed text with all changes applied

Focus on big-picture improvements: flow, coherence, impact, and alignment with goals.`;

  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const result = await model.generateContent(prompt);
  return JSON.parse(result.response.text());
}
