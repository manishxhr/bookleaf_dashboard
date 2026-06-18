/**
 * Flatten bookleaf_sample_data.json into Bubble-friendly CSV files.
 * Run: npm run generate:csv
 */
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const sourcePath =
  process.argv[2] ||
  join(root, "data", "bookleaf_sample_data.json");

const raw = readFileSync(sourcePath, "utf-8");
const { authors } = JSON.parse(raw);

function escapeCsv(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function row(values) {
  return values.map(escapeCsv).join(",");
}

const authorHeaders = [
  "author_id",
  "name",
  "email",
  "phone",
  "city",
  "joined_date",
];

const bookHeaders = [
  "book_id",
  "author_id",
  "title",
  "isbn",
  "genre",
  "status",
  "publication_date",
  "mrp",
  "author_royalty_per_copy",
  "total_copies_sold",
  "total_royalty_earned",
  "royalty_paid",
  "royalty_pending",
  "last_royalty_payout_date",
  "print_partner",
  "available_on",
];

const authorRows = [row(authorHeaders)];
const bookRows = [row(bookHeaders)];

for (const author of authors) {
  authorRows.push(
    row([
      author.author_id,
      author.name,
      author.email,
      author.phone,
      author.city,
      author.joined_date,
    ])
  );

  for (const book of author.books) {
    bookRows.push(
      row([
        book.book_id,
        author.author_id,
        book.title,
        book.isbn,
        book.genre,
        book.status,
        book.publication_date ?? "",
        book.mrp ?? "",
        book.author_royalty_per_copy ?? "",
        book.total_copies_sold ?? 0,
        book.total_royalty_earned ?? 0,
        book.royalty_paid ?? 0,
        book.royalty_pending ?? 0,
        book.last_royalty_payout_date ?? "",
        book.print_partner ?? "",
        (book.available_on || []).join("; "),
      ])
    );
  }
}

const outDir = join(root, "data", "import");
mkdirSync(outDir, { recursive: true });

writeFileSync(join(outDir, "authors.csv"), authorRows.join("\n"), "utf-8");
writeFileSync(join(outDir, "books.csv"), bookRows.join("\n"), "utf-8");

console.log(`Wrote ${authorRows.length - 1} authors → data/import/authors.csv`);
console.log(`Wrote ${bookRows.length - 1} books → data/import/books.csv`);
