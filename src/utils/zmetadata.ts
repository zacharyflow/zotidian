interface SynthesisSection {
  heading: string;
  viewName: string;
  level: string;
  itemTypes?: ReadonlyArray<string>;
}

interface VenueFieldSpec {
  yamlKey: string;
  fields: ReadonlyArray<_ZoteroTypes.Item.ItemField>;
  includeBaseMapped?: boolean;
}

const KNOWLEDGE_SYNTHESIS_SECTIONS: ReadonlyArray<SynthesisSection> = [
  { heading: "🌱Questions", viewName: "Questions", level: "question" },
  { heading: "📢Claims", viewName: "Claims", level: "claim" },
  { heading: "🔍Evidence", viewName: "Evidence", level: "evidence" },
  { heading: "📝Remarks", viewName: "Remarks", level: "remark" },
  { heading: "🔖Quotes", viewName: "Quotes", level: "quote" },
  {
    heading: "📒Exercises",
    viewName: "Exercises",
    level: "exercise",
    itemTypes: ["book"],
  },
];

const VENUE_FIELD_MAPPINGS: Record<string, ReadonlyArray<VenueFieldSpec>> = {
  journalArticle: [{ yamlKey: "journal", fields: ["publicationTitle"] }],
  magazineArticle: [{ yamlKey: "magazine", fields: ["publicationTitle"] }],
  newspaperArticle: [{ yamlKey: "newspaper", fields: ["publicationTitle"] }],
  conferencePaper: [
    { yamlKey: "conference", fields: ["proceedingsTitle", "conferenceName"] },
    { yamlKey: "publisher", fields: ["publisher"] },
  ],
  book: [{ yamlKey: "publisher", fields: ["publisher"] }],
  bookSection: [
    { yamlKey: "book-title", fields: ["bookTitle"] },
    { yamlKey: "publisher", fields: ["publisher"] },
  ],
  encyclopediaArticle: [
    { yamlKey: "encyclopedia", fields: ["encyclopediaTitle"] },
    { yamlKey: "publisher", fields: ["publisher"] },
  ],
  dictionaryEntry: [
    { yamlKey: "dictionary", fields: ["dictionaryTitle"] },
    { yamlKey: "publisher", fields: ["publisher"] },
  ],
  thesis: [{ yamlKey: "university", fields: ["university"] }],
  report: [{ yamlKey: "institution", fields: ["institution"] }],
  preprint: [{ yamlKey: "repository", fields: ["repository"] }],
  document: [{ yamlKey: "publisher", fields: ["publisher"] }],
  standard: [
    { yamlKey: "publisher", fields: ["publisher"], includeBaseMapped: true },
  ],
  webpage: [{ yamlKey: "website", fields: ["websiteTitle"] }],
  blogPost: [{ yamlKey: "blog", fields: ["blogTitle"] }],
  forumPost: [{ yamlKey: "forum", fields: ["forumTitle"] }],
  presentation: [{ yamlKey: "meeting", fields: ["meetingName"] }],
  patent: [
    { yamlKey: "assignee", fields: ["assignee"] },
    { yamlKey: "patent-number", fields: ["patentNumber"] },
  ],
  computerProgram: [{ yamlKey: "company", fields: ["company"] }],
  dataset: [{ yamlKey: "repository", fields: ["repository"] }],
  podcast: [{ yamlKey: "series", fields: ["seriesTitle"] }],
  film: [{ yamlKey: "distributor", fields: ["distributor"] }],
  videoRecording: [{ yamlKey: "studio", fields: ["studio"] }],
  audioRecording: [{ yamlKey: "label", fields: ["label"] }],
};

function toYamlString(value: string): string {
  return JSON.stringify(value);
}

function sanitizeFileName(raw: string, fallback: string): string {
  const withoutControl = Array.from(raw, (ch) =>
    ch.charCodeAt(0) < 0x20 ? "_" : ch,
  ).join("");
  let sanitized = withoutControl
    .replace(/[/\\:*?"<>|#^[\]]+/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/, "");

  if (!sanitized) {
    return fallback;
  }
  if (/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(sanitized)) {
    sanitized = `_${sanitized}`;
  }
  return sanitized;
}

function sanitizeWikilinkTarget(raw: string): string {
  return raw
    .replace(/[[\]|#^\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSynthesisSectionsForItem(
  item: Zotero.Item,
): ReadonlyArray<SynthesisSection> {
  return KNOWLEDGE_SYNTHESIS_SECTIONS.filter(
    (section) =>
      !section.itemTypes || section.itemTypes.includes(item.itemType),
  );
}

function appendVenueFields(item: Zotero.Item, lines: string[]): void {
  const specs = VENUE_FIELD_MAPPINGS[item.itemType];
  if (!specs) {
    return;
  }
  for (const spec of specs) {
    for (const field of spec.fields) {
      const value = item
        .getField(field, false, Boolean(spec.includeBaseMapped))
        .trim();
      if (value) {
        lines.push(`${spec.yamlKey}: ${toYamlString(value)}`);
        break;
      }
    }
  }
}

function getItemType(item: Zotero.Item): string {
  const typeMap = {
    artwork: "Artwork",
    audioRecording: "Audio Recording",
    bill: "Bill",
    blogPost: "Blog Post",
    book: "Book",
    bookSection: "Book Section",
    case: "Case",
    conferencePaper: "Conference Paper",
    dataset: "Dataset",
    dictionaryEntry: "Dictionary Entry",
    document: "Document",
    email: "Email",
    encyclopediaArticle: "Encyclopaedia Article",
    film: "Film",
    forumPost: "Forum Post",
    hearing: "Hearing",
    instantMessage: "Instant Message",
    interview: "Interview",
    journalArticle: "Journal Article",
    letter: "Letter",
    magazineArticle: "Magazine Article",
    manuscript: "Manuscript",
    map: "Map",
    newspaperArticle: "Newspaper Article",
    patent: "Patent",
    podcast: "Podcast",
    preprint: "Preprint",
    presentation: "Presentation",
    radioBroadcast: "Radio Broadcast",
    report: "Report",
    computerProgram: "Software",
    standard: "Standard",
    statute: "Statute",
    thesis: "Thesis",
    tvBroadcast: "TV Broadcast",
    videoRecording: "Video Recording",
    webpage: "Web Page",
  };

  const zoteroType = item.itemType;
  return typeMap[zoteroType as keyof typeof typeMap] ?? zoteroType;
}

function getTitle(item: Zotero.Item): string {
  const title = item.getField("title").trim();
  return title || `Untitled Zotero Item ${item.key}`;
}

function getAuthors(item: Zotero.Item): string[] {
  const creators = item.getCreators();
  const primaryID = Zotero.CreatorTypes.getPrimaryIDForType(item.itemTypeID);
  const targetCreators =
    primaryID !== false && creators.some((c) => c.creatorTypeID === primaryID)
      ? creators.filter((c) => c.creatorTypeID === primaryID)
      : creators;

  const authors: string[] = [];
  for (const creator of targetCreators) {
    const fullName =
      creator.fieldMode === 1
        ? creator.lastName.trim()
        : [creator.firstName.trim(), creator.lastName.trim()]
            .filter(Boolean)
            .join(" ");
    const cleanName = sanitizeWikilinkTarget(fullName);
    if (cleanName) {
      authors.push(cleanName);
    }
  }
  return authors;
}

function getPdfLinks(item: Zotero.Item): string[] {
  const pdfLinks: string[] = [];
  for (const id of item.getAttachments()) {
    const attachment = Zotero.Items.get(id);
    if (attachment && attachment.attachmentContentType === "application/pdf") {
      const isGroup =
        Zotero.Libraries.getType(attachment.libraryID) === "group";
      const attachmentLink = isGroup
        ? `zotero://open-pdf/groups/${Zotero.Groups.getGroupIDFromLibraryID(attachment.libraryID)}/items/${attachment.key}`
        : `zotero://open-pdf/library/items/${attachment.key}`;
      pdfLinks.push(attachmentLink);
    }
  }
  return pdfLinks;
}

function getItemFileBaseName(item: Zotero.Item): string {
  const fallback = `ZoteroItem-${item.key}`;
  const citationKey = item.getField("citationKey").trim();
  return citationKey ? sanitizeFileName(citationKey, fallback) : fallback;
}

export function getItemObsidianNoteFileName(item: Zotero.Item): string {
  return getItemFileBaseName(item);
}

export function getItemObsidianBaseFileName(item: Zotero.Item): string {
  return getItemFileBaseName(item);
}

export function getItemObsidianNoteFileContent(item: Zotero.Item): string {
  const fileContentArray: string[] = [];
  const noteFileName = getItemObsidianNoteFileName(item);
  const baseFileName = getItemObsidianBaseFileName(item);
  const sections = getSynthesisSectionsForItem(item);

  fileContentArray.push("---");

  // Item type
  fileContentArray.push(`zotero-item-type: ${toYamlString(getItemType(item))}`);

  // Title
  fileContentArray.push(`title: ${toYamlString(getTitle(item))}`);

  // Authors
  const authors = getAuthors(item);
  if (authors.length > 0) {
    fileContentArray.push("authors:");
    for (const author of authors) {
      fileContentArray.push(`  - ${toYamlString(`[[${author}]]`)}`);
    }
  } else {
    fileContentArray.push("authors: []");
  }

  // Publication / venue fields
  appendVenueFields(item, fileContentArray);

  // Date
  const rawDate = item.getField("date").trim();
  if (rawDate) {
    const isoDate = Zotero.Date.strToISO(rawDate);
    const finalDate = isoDate || rawDate;
    if (/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(finalDate)) {
      fileContentArray.push(`date: ${finalDate}`);
    } else {
      fileContentArray.push(`date: ${toYamlString(finalDate)}`);
    }
  }

  // DOI
  const rawDOI = item.getField("DOI").trim();
  if (rawDOI) {
    const cleanDOI = rawDOI
      .replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "")
      .trim();
    if (cleanDOI) {
      fileContentArray.push(
        `DOI: ${toYamlString(`https://doi.org/${cleanDOI}`)}`,
      );
    }
  }

  // URL
  const url = item.getField("url").trim();
  if (url) {
    fileContentArray.push(`URL: ${toYamlString(url)}`);
  }

  // Tags
  const tagSet = new Set<string>(["Zotero", "literature-notes", "reference"]);
  for (const tag of item.getTags()) {
    const tagStr = tag.tag
      .trim()
      .replace(/^#+/, "")
      .replace(/\s+/g, "-")
      .trim();
    if (tagStr) {
      tagSet.add(tagStr);
    }
  }
  fileContentArray.push("tags:");
  for (const tagStr of tagSet) {
    fileContentArray.push(`  - ${toYamlString(tagStr)}`);
  }

  // Citation key
  const citationKey = item.getField("citationKey").trim();
  if (citationKey) {
    fileContentArray.push(
      `zotero-citation-key: ${toYamlString(`[[${noteFileName}]]`)}`,
    );
  }

  // PDF attachments
  const pdfLinks = getPdfLinks(item);
  if (pdfLinks.length > 0) {
    fileContentArray.push("zotero-pdf:");
    for (const attachmentLink of pdfLinks) {
      fileContentArray.push(`  - ${toYamlString(attachmentLink)}`);
    }
  }

  // Related Obsidian Base
  fileContentArray.push("obsidian-base:");
  fileContentArray.push(`  - ${toYamlString(`[[${baseFileName}.base]]`)}`);

  fileContentArray.push("---");

  // Body content
  fileContentArray.push("# Knowledge synthesis");
  fileContentArray.push("");

  for (const section of sections) {
    fileContentArray.push(`## ${section.heading}`);
    fileContentArray.push(`![[${baseFileName}.base#${section.viewName}]]`);
    fileContentArray.push("");
  }

  return fileContentArray.join("\n");
}

export function getItemObsidianBaseFileContent(item: Zotero.Item): string {
  const fileContentArray: string[] = [];
  const noteFileName = getItemObsidianNoteFileName(item);
  const sections = getSynthesisSectionsForItem(item);
  const sourceFilter =
    `source == link(${JSON.stringify(noteFileName)})`.replaceAll("'", "''");

  // Properties
  fileContentArray.push("properties:");
  fileContentArray.push("  note.title:");
  fileContentArray.push("    displayName: Title");
  fileContentArray.push("  file.tags:");
  fileContentArray.push("    displayName: Tags");
  fileContentArray.push("  file.name:");
  fileContentArray.push("    displayName: Note");

  // Views
  fileContentArray.push("views:");

  for (const section of sections) {
    fileContentArray.push("  - type: table");
    fileContentArray.push(`    name: ${section.viewName}`);
    fileContentArray.push("    filters:");
    fileContentArray.push("      and:");
    fileContentArray.push(
      `        - note["knowledge-synthesis-level"] == ${JSON.stringify(section.level)}`,
    );
    fileContentArray.push(`        - '${sourceFilter}'`);
    fileContentArray.push("    order:");
    fileContentArray.push("      - title");
    fileContentArray.push("      - file.name");
    fileContentArray.push("    columnSize:");
    fileContentArray.push("      note.title: 800");
  }

  return fileContentArray.join("\n");
}
