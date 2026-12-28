export function answer(
  method: string,
  path: string,
  params: URLSearchParams,
  sent?: unknown,
): { body: unknown; delay: number };
