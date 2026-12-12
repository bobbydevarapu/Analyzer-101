type Draft = { email: string; password: string };

let draft: Draft | undefined;
let expiry: ReturnType<typeof setTimeout> | undefined;

export function stageSignupDraft(value: Draft) {
  clearTimeout(expiry);
  draft = value;
  expiry = setTimeout(() => { draft = undefined; }, 10_000);
}

export function takeSignupDraft() {
  clearTimeout(expiry);
  const value = draft;
  draft = undefined;
  return value;
}
