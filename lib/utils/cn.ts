/**
 * Minimal className combiner — joins truthy class values with spaces.
 * Avoids pulling in clsx/tailwind-merge for this small project.
 */
export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}
