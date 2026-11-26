import { readFileSync } from "node:fs";

const path = process.argv[2] ?? ".git/COMMIT_EDITMSG";
const message = readFileSync(path, "utf8").trim();
const pattern = /^(feat|fix|chore|docs|refactor|test|build|ci|perf|revert)(\(.+\))?!?: .+/;

if (!pattern.test(message)) {
  console.error("Use a conventional commit message, e.g. feat(api): add health route");
  process.exit(1);
}
