// Small pieces shared by the forms: the error shape of the API and the field helpers
export type ApiError = { error: string; fields?: Record<string, string> };

export const inputClass = "mt-1 block w-full rounded border px-3 py-2 bg-transparent";
export const primaryButton =
  "rounded bg-zinc-900 px-4 py-2 font-semibold text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900";
export const secondaryButton = "rounded border px-3 py-1 text-sm disabled:opacity-60";

// The API answers JSON for every error; a proxy or a crash may not
export async function readError(res: Response): Promise<ApiError> {
  try {
    return (await res.json()) as ApiError;
  } catch {
    return { error: `The server answered ${res.status}` };
  }
}

export function fieldProps(name: string, fields: Record<string, string>, idPrefix = "") {
  const id = `${idPrefix}${name}`;
  return {
    id,
    name,
    "aria-invalid": Boolean(fields[name]),
    "aria-describedby": fields[name] ? `${id}-error` : undefined,
  };
}

export function FieldError({
  name,
  fields,
  idPrefix = "",
}: {
  name: string;
  fields: Record<string, string>;
  idPrefix?: string;
}) {
  if (!fields[name]) return null;
  return (
    <p id={`${idPrefix}${name}-error`} className="mt-1 text-sm text-red-700 dark:text-red-400">
      {fields[name]}
    </p>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-red-700 dark:text-red-400">
      {message}
    </p>
  );
}
