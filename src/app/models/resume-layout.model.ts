/**
 * The exported resume as plain data: what is on the page and how it is spaced.
 *
 * `ResumeExportService` builds this once, and both file formats are drawn from
 * it (`resume-docx.ts` and `resume-pdf.ts`), so they always match. Units are
 * Word's: font sizes in half-points, distances in twentieths of a point.
 */
export interface ResumeRun {
  text: string;
  size: number;
  /** Hex color without the # */
  color: string;
  bold?: boolean;
  italics?: boolean;
  /** Extra space after every character */
  characterSpacing?: number;
  /** Makes the text an underlined link to this URL */
  link?: string;
}

export interface ResumeBlock {
  runs: ResumeRun[];
  /** Text at the right edge of the same line, such as dates */
  right?: ResumeRun;
  spacing: {
    before?: number;
    after: number;
    /** Line height in 240ths of the font's own; 240 (single) if left out */
    line?: number;
  };
  indent?: { left: number; hanging: number };
  /** Draws a line of this color under the block */
  ruleColor?: string;
  centered?: boolean;
}

export interface ResumeLayout {
  page: { width: number; height: number; margin: number; footerMargin: number };
  title: string;
  author: string;
  body: ResumeBlock[];
  footer: ResumeBlock[];
}
