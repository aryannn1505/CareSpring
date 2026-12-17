// Every Server Action returns this shape, so the UI can handle results the same way.
export type ActionFailure = {
  success: false;
  error: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type ActionSuccess<T> = {
  success: true;
  message?: string;
  data?: T;
};

export type ActionResult<T = undefined> = ActionSuccess<T> | ActionFailure;
