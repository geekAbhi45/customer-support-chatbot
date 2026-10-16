
function chunkText(text, chunkSize = 1200, overlap = 200) {
  const normalized = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();

  if (!normalized) {
    return [];
  }

  const chunks = [];
  let start = 0;

  while (start < normalized.length) {
    let end = Math.min(start + chunkSize, normalized.length);

    // Prefer ending at a word boundary.
    if (end < normalized.length) {
      const boundary = normalized.lastIndexOf(" ", end);

      if (boundary > start + chunkSize * 0.6) {
        end = boundary;
      }
    }

    const chunk = normalized.slice(start, end).trim();

    if (chunk) {
      chunks.push(chunk);
    }

    if (end >= normalized.length) {
      break;
    }

    // Keep some text from the previous chunk for context.
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}

export default chunkText
