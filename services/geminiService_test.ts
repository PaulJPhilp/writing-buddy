import { describe, it, expect, beforeEach, jest } from "bun:test";
import { copyeditText } from "./geminiService";
import type { CopyeditResponse } from "../types";
import { GoogleGenAI } from "@google/genai";

// Mock the '@google/genai' library
const mockGenerateContent = jest.fn();
jest.mock("@google/genai", () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
    },
  })),
  Type: {
    // Need to mock the enum used in the schema
    OBJECT: "OBJECT",
    ARRAY: "ARRAY",
    STRING: "STRING",
  },
}));

describe("geminiService", () => {
  beforeEach(() => {
    // Reset mocks before each test
    mockGenerateContent.mockReset();
  });

  it("should call the Gemini API and return parsed data on success", async () => {
    const mockApiResponse: CopyeditResponse = {
      editorialChanges: [
        {
          originalPhrase: "test phrase",
          suggestedChange: "tested phrase",
          reason: "for testing",
        },
      ],
      finalText: "This is the tested phrase.",
    };

    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify(mockApiResponse),
    });

    const textToEdit = "This is a test phrase.";
    const targetAudience = "Engineers";
    const goal = "To inform";
    const result = await copyeditText(textToEdit, targetAudience, goal);

    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    const callArgs = mockGenerateContent.mock.calls[0][0];
    expect(callArgs.model).toBe("gemini-2.5-flash");
    expect(callArgs.contents).toBe(textToEdit);
    expect(callArgs.config.systemInstruction).toContain(targetAudience);
    expect(callArgs.config.systemInstruction).toContain(goal);
    expect(callArgs.config.responseMimeType).toBe("application/json");

    expect(result).toEqual(mockApiResponse);
  });

  it("should throw an error if the API call fails", async () => {
    const apiError = new Error("API is down");
    mockGenerateContent.mockRejectedValue(apiError);

    const textToEdit = "This will fail.";

    await expect(copyeditText(textToEdit, "", "")).rejects.toThrow(
      `Failed to get a valid response from the AI model: ${apiError.message}`
    );
  });

  it("should throw an error if the API returns an empty response", async () => {
    mockGenerateContent.mockResolvedValue({ text: "" });

    const textToEdit = "Empty response test.";

    await expect(copyeditText(textToEdit, "", "")).rejects.toThrow(
      "Received an empty response from the AI model."
    );
  });

  it("should throw an error if the response is not valid JSON", async () => {
    const invalidJson = "This is not JSON";
    mockGenerateContent.mockResolvedValue({ text: invalidJson });
    const textToEdit = "Invalid JSON test.";

    let expectedError: Error;
    try {
      JSON.parse(invalidJson);
      expectedError = new Error(
        "Test setup failed: Invalid JSON did not throw"
      );
    } catch (e) {
      expectedError = e as Error;
    }

    await expect(copyeditText(textToEdit, "", "")).rejects.toThrow(
      `Failed to get a valid response from the AI model: ${expectedError.message}`
    );
  });

  it("should throw an error if the response JSON has an invalid structure", async () => {
    const malformedResponse = {
      editorialChanges: [],
      // Missing finalText
    };

    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify(malformedResponse),
    });

    const textToEdit = "Malformed structure test.";

    await expect(copyeditText(textToEdit, "", "")).rejects.toThrow(
      "Invalid response structure from AI model."
    );
  });
});
