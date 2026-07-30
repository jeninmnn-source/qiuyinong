import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const migrationDirectory = join(root, "drizzle");
const outputPath = join(root, "public", "bootstrap.json");
const database = new DatabaseSync(":memory:");

const migrationFiles = readdirSync(migrationDirectory)
  .filter((file) => /^\d{4}_.+\.sql$/.test(file))
  .sort((left, right) => left.localeCompare(right));

for (const file of migrationFiles) {
  const sql = readFileSync(join(migrationDirectory, file), "utf8");
  const statements = sql
    .split("--> statement-breakpoint")
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    database.exec(statement);
  }
}

const all = (sql) => database.prepare(sql).all();
const data = {
  session: { email: "public@anonymous", role: "viewer" },
  cards: all(
    "SELECT * FROM card_profiles WHERE status != 'deleted' ORDER BY updated_at DESC",
  ),
  research: all(
    "SELECT * FROM bin_research_results ORDER BY retrieved_at DESC LIMIT 200",
  ),
  internalAttributes: all(
    "SELECT * FROM internal_card_attributes ORDER BY provided_at DESC",
  ),
  knowledge: all(
    "SELECT knowledge.* FROM internal_card_knowledge knowledge INNER JOIN card_profiles cards ON cards.id = knowledge.card_profile_id WHERE cards.status != 'deleted' ORDER BY knowledge.provided_at DESC LIMIT 200",
  ),
  evidence: all(
    "SELECT * FROM external_evidence ORDER BY retrieved_at DESC LIMIT 200",
  ),
  findings: all(
    "SELECT * FROM card_usage_findings ORDER BY last_verified_at DESC LIMIT 200",
  ),
  history: all(
    "SELECT * FROM change_history ORDER BY created_at DESC LIMIT 100",
  ),
  fieldValues: all(
    "SELECT * FROM card_field_values ORDER BY updated_at DESC",
  ),
  fieldEvidence: all(
    "SELECT * FROM card_field_evidence ORDER BY retrieved_at DESC LIMIT 500",
  ),
  researchRuns: all(
    "SELECT * FROM research_runs ORDER BY started_at DESC LIMIT 100",
  ),
  failures: all(
    "SELECT * FROM provider_failures ORDER BY occurred_at DESC LIMIT 100",
  ),
};

if (data.cards.length !== 52) {
  throw new Error(`Expected 52 public cards, received ${data.cards.length}`);
}
if (!data.cards.some((card) => card.internal_card_code === "E39")) {
  throw new Error("The E39 profile is missing from the public snapshot");
}
if (data.cards.some((card) => card.internal_card_code === "UNASSIGNED")) {
  throw new Error("The UNASSIGNED placeholder must not be published");
}
if (data.knowledge.length !== 124) {
  throw new Error(
    `Expected 124 public knowledge records, received ${data.knowledge.length}`,
  );
}

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");

console.log(
  `Generated public/bootstrap.json with ${data.cards.length} cards and ${data.knowledge.length} knowledge records.`,
);
