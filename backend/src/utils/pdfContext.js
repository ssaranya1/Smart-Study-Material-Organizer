import mongoose from "mongoose";
import pdfParse from "pdf-parse";
import Material from "../models/Material.js";

const MAX_CONTEXT_CHARS = 10000;
const CHUNK_SIZE = 1200;
const CHUNK_OVERLAP = 200;
const MAX_CHUNKS = 8;
const ignoredTerms = new Set([
  "about", "after", "again", "also", "and", "are", "because", "before", "being",
  "between", "but", "can", "could", "does", "for", "from", "give", "have", "how",
  "into", "its", "more", "most", "not", "our", "please", "should", "some", "than",
  "that", "the", "their", "then", "there", "these", "they", "this", "those", "through",
  "using", "was", "what", "when", "where", "which", "with", "would", "your",
]);

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function termsIn(text) {
  return [...new Set((text.toLowerCase().match(/[a-z0-9]{3,}/g) || [])
    .filter((term) => !ignoredTerms.has(term)))];
}

export function selectRelevantText(text, question) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= MAX_CONTEXT_CHARS) return normalized;

  const chunks = [];
  for (let start = 0; start < normalized.length; start += CHUNK_SIZE - CHUNK_OVERLAP) {
    chunks.push(normalized.slice(start, start + CHUNK_SIZE));
  }

  const queryTerms = termsIn(question);
  const ranked = chunks.map((content, index) => {
    const lower = content.toLowerCase();
    const score = queryTerms.reduce((total, term) => total + (lower.includes(term) ? 1 : 0), 0);
    return { content, index, score };
  }).sort((left, right) => right.score - left.score || left.index - right.index);

  const selected = ranked.filter((chunk) => chunk.score > 0).slice(0, MAX_CHUNKS);
  const passages = selected.length ? selected : chunks.slice(0, MAX_CHUNKS);
  return passages.map((chunk) => chunk.content).join("\n\n").slice(0, MAX_CONTEXT_CHARS);
}

export async function loadPdfContext(ownerId, materialId, question) {
  if (!mongoose.isValidObjectId(materialId)) {
    throw httpError(400, "Select a valid uploaded PDF.");
  }

  const material = await Material.findOne({ _id: materialId, owner: ownerId })
    .select("title subject unit dataBase64")
    .lean();
  if (!material) throw httpError(404, "The selected PDF was not found in your materials.");

  let extracted;
  try {
    extracted = await pdfParse(Buffer.from(material.dataBase64, "base64"));
  } catch (error) {
    console.error(`Could not extract text from PDF "${material.title}":`, error.message);
    throw httpError(422, "Could not read this PDF. Try uploading a valid, text-based PDF.");
  }

  if (!extracted.text?.trim()) {
    throw httpError(422, "This PDF has no selectable text. Scanned PDFs need OCR before they can be used.");
  }

  return {
    title: material.title,
    subject: material.subject,
    unit: material.unit,
    text: selectRelevantText(extracted.text, question),
  };
}
