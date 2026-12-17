import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

/** Show errors that came back from the server next to the matching form fields. */
export function applyFieldErrors<T extends FieldValues>(
  setError: UseFormSetError<T>,
  fieldErrors?: Record<string, string[] | undefined>
) {
  if (!fieldErrors) return;
  for (const [field, messages] of Object.entries(fieldErrors)) {
    const message = messages?.[0];
    if (message) setError(field as Path<T>, { type: "server", message });
  }
}
