import { Prisma } from "@prisma/client";
import type { ActionFailure } from "@/types";

/**
 * Turns database errors into friendly messages.
 * uniqueMessages maps a column name to the message to show if it is duplicated,
 * e.g. { email: "A patient with this email already exists" }
 */
export function handleDatabaseError(
  error: unknown,
  uniqueMessages: Record<string, string> = {}
): ActionFailure {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // P2002 = unique constraint failed (e.g. duplicate email)
    if (error.code === "P2002") {
      const target = error.meta?.target;
      const column = Array.isArray(target) ? String(target[0]) : String(target ?? "");
      const message = uniqueMessages[column] ?? "This record already exists.";
      return { success: false, error: message, fieldErrors: { [column]: [message] } };
    }
    // P2025 = record not found (e.g. it was already deleted)
    if (error.code === "P2025") {
      return { success: false, error: "That record no longer exists. Refresh the page and try again." };
    }
  }
  console.error(error);
  return { success: false, error: "Something went wrong. Please try again." };
}
