/**
 * Converts an unknown error type into a consistent string message.
 * This helps ensure that something meaningful is always displayed to the user.
 * @param error - The error caught in a try/catch block.
 * @returns A string representation of the error.
 */
export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  if (error && typeof error === "object") {
    try {
      // Attempt to serialize the object for more detailed error messages.
      return JSON.stringify(error);
    } catch {
      // Fallback for circular structures or other stringify errors.
      return "An un-serializable error object was thrown.";
    }
  }
  return "An unknown error occurred.";
};
