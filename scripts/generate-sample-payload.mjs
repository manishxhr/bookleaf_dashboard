/**
 * Build a sample n8n webhook payload from the JSON dataset (for local testing).
 * Run: npm run generate:payload AUTH003
 */
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const authorId = process.argv[2] || "AUTH003";

const raw = readFileSync(join(root, "data", "bookleaf_sample_data.json"), "utf-8");
const { authors } = JSON.parse(raw);
const author = authors.find((a) => a.author_id === authorId);

if (!author) {
  console.error(`Author ${authorId} not found`);
  process.exit(1);
}

const published = author.books.filter((b) => b.status.includes("Published"));
const inProduction = author.books.filter((b) => b.status.includes("In Production"));

const totals = published.reduce(
  (acc, b) => ({
    earned: acc.earned + (b.total_royalty_earned || 0),
    paid: acc.paid + (b.royalty_paid || 0),
    pending: acc.pending + (b.royalty_pending || 0),
  }),
  { earned: 0, paid: 0, pending: 0 }
);

const payload = {
  author_id: author.author_id,
  notification_log_id: "sample-log-id-replace-in-bubble",
  idempotency_key: `${author.author_id}-sample`,
  secret: "REPLACE_WITH_SHARED_SECRET",
  author: {
    name: author.name,
    email: author.email,
    city: author.city,
    joined_date: author.joined_date,
  },
  books: author.books,
  summary: totals,
  in_production_count: inProduction.length,
};

console.log(JSON.stringify(payload, null, 2));
