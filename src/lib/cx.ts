/** Joins class names. For components on every page: unlike `cn` it does not resolve conflicting Tailwind classes, so it costs nothing to start. */
export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
