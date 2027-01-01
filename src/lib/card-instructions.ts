const COLUMNS_PER_LINE = 30;
const LINES_PER_CARD = 6;

/** Keep every character while reserving generous space for printed card text. */
export function paginateCardInstructions(value?: string): string[] {
  const text = value?.replace(/\r\n?/g, "\n").trim() || "No special instructions noted.";
  const pages: string[] = [];
  let page = "";
  let line = 1;
  let column = 0;

  const nextLine = () => {
    if (line === LINES_PER_CARD) {
      pages.push(page);
      page = "";
      line = 1;
    } else line += 1;
    column = 0;
  };

  for (const token of text.match(/\S+|\s+/gu) || []) {
    if (/^\s+$/u.test(token)) {
      for (const character of token) {
        page += character;
        if (character === "\n") nextLine();
        else {
          column += 1;
          if (column === COLUMNS_PER_LINE) nextLine();
        }
      }
      continue;
    }

    if (column > 0 && column + [...token].length > COLUMNS_PER_LINE) nextLine();
    for (const character of token) {
      if (column === COLUMNS_PER_LINE) nextLine();
      page += character;
      column += 1;
    }
  }
  if (page) pages.push(page);
  return pages;
}
