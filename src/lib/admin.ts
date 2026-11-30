// Whether the current visitor can manage monitors and see Settings.
// For now this is only true in local development. GitHub sign-in will
// replace this check, so every admin-only feature should go through it.
export function isAdmin(): boolean {
  return process.env.NODE_ENV === "development";
}
