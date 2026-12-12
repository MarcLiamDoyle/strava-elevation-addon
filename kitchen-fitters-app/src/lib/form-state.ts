export type FormState = {
  status: "idle" | "ok" | "error";
  message?: string;
  /** Values to put back into the form after an error, so nothing typed is lost. */
  fields?: Record<string, string>;
  /** Changes on every submission; the forms use it as their key so they remount. */
  key: number;
};

export const initialFormState: FormState = { status: "idle", key: 0 };
