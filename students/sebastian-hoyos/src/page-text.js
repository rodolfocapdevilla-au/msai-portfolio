// Turns my page (index.html) into plain text for the chat assistant.
// It drops the parts a visitor does not read (styles, scripts, the contact form,
// the chat box, comments) and keeps the words, with real links written out.

export function pageToText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<head[\s\S]*?<\/head>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<form[\s\S]*?<\/form>/gi, " ")
    // The chat box is the last thing on the page, after the footer: cut from there to the end.
    .replace(/<div class="chat-box">[\s\S]*$/i, " ")
    // Links to other sites: keep the address, e.g. "LinkedIn profile (https://...)".
    .replace(/<a\b[^>]*href="(https:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, "$2 ($1)")
    // Headings, paragraphs and list items start a new line.
    .replace(/<\/?(h[1-6]|p|li|div|article|section|footer|nav|aside|main|ul|br)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}
