import { jsPDF } from 'jspdf';
import { ResumeBlock, ResumeLayout, ResumeRun } from '../models/resume-layout.model';

/**
 * Draws the resume layout as a PDF, always on one page.
 *
 * Every letter is placed here and the fonts are embedded, so the file looks the
 * same in every viewer. Carlito has the same letter widths as Calibri, which
 * the Word version uses, so lines break in the same places in both.
 */

const FONT = 'Carlito';
const FONT_FOLDER = 'fonts/carlito'; // copied there by angular.json
const FONT_FILES = {
  normal: '400Regular/Carlito_400Regular.ttf',
  bold: '700Bold/Carlito_700Bold.ttf',
  italic: '400Regular_Italic/Carlito_400Regular_Italic.ttf',
  bolditalic: '700Bold_Italic/Carlito_700Bold_Italic.ttf',
};
type FontStyle = keyof typeof FONT_FILES;

// Calibri's own proportions, as parts of the font size
const LINE_HEIGHT = 1.2207;
const DESCENT = 0.2690;

const TWIPS = 20; // twentieths of a point, in a point
const RULE_WIDTH = 0.5;
const RULE_GAP = 2;
const MIN_RIGHT_GAP = 6;
const SCALE_STEP = 0.01;
const MIN_SCALE = 0.5;

interface Piece {
  run: ResumeRun;
  text: string;
  width: number;
}

interface Line {
  pieces: Piece[];
  width: number;
  /** The largest font size on the line, in points */
  size: number;
}

export async function renderResumePdf(layout: ResumeLayout): Promise<Blob> {
  const fonts = await loadFonts();

  const { width, height, margin, footerMargin } = layout.page;
  const doc = new jsPDF({ unit: 'pt', format: [width / TWIPS, height / TWIPS], compress: true, putOnlyUsedFonts: true });
  for (const [style, data] of fonts) {
    doc.addFileToVFS(FONT_FILES[style], data);
    doc.addFont(FONT_FILES[style], FONT, style, undefined, 'Identity-H');
  }
  doc.setProperties({ title: layout.title, author: layout.author });

  const top = margin / TWIPS;
  const pageBottom = height / TWIPS;
  const footerHeight = (scale: number) => new Page(doc, layout, scale).draw(layout.footer, 0, false);
  const available = (scale: number) =>
    Math.min(pageBottom - top, pageBottom - footerMargin / TWIPS - footerHeight(scale)) - top;

  // Longer content makes everything slightly smaller instead of starting a second page.
  let scale = 1;
  while (scale > MIN_SCALE && new Page(doc, layout, scale).draw(layout.body, 0, false) > available(scale)) {
    scale -= SCALE_STEP;
  }

  const page = new Page(doc, layout, scale);
  page.draw(layout.body, top, true);
  page.draw(layout.footer, pageBottom - footerMargin / TWIPS - footerHeight(scale), true);
  return doc.output('blob');
}

/** Places blocks below each other. Font sizes and spacing are multiplied by `scale`. */
class Page {
  private readonly left: number;
  private readonly right: number;

  constructor(
    private readonly doc: jsPDF,
    layout: ResumeLayout,
    private readonly scale: number
  ) {
    this.left = layout.page.margin / TWIPS;
    this.right = (layout.page.width - layout.page.margin) / TWIPS;
  }

  /** Returns where the last block ends. With `paint` off, it only measures. */
  draw(blocks: ResumeBlock[], top: number, paint: boolean): number {
    let y = top;
    let previousAfter = 0;
    for (const block of blocks) {
      // Like Word, the larger of two neighboring spaces counts, not their sum.
      y += Math.max(0, this.space(block.spacing.before ?? 0) - previousAfter);
      y = this.drawBlock(block, y, paint);
      previousAfter = this.space(block.spacing.after);
      y += previousAfter;
    }
    return y;
  }

  private drawBlock(block: ResumeBlock, top: number, paint: boolean): number {
    const indent = this.left + (block.indent?.left ?? 0) / TWIPS;
    const firstIndent = indent - (block.indent?.hanging ?? 0) / TWIPS;
    const lines = this.breakLines(block.runs, this.right - firstIndent, this.right - indent);

    const rightWidth = block.right ? this.measure(block.right, block.right.text) : 0;
    const last = lines[lines.length - 1];
    if (block.right && last.width + MIN_RIGHT_GAP + rightWidth > this.right - this.left) {
      lines.push({ pieces: [], width: 0, size: this.size(block.right) });
    }

    let y = top;
    lines.forEach((line, i) => {
      y += line.size * LINE_HEIGHT * ((block.spacing.line ?? 240) / 240);
      if (!paint) return;
      const baseline = y - line.size * DESCENT;
      let x = i === 0 ? firstIndent : indent;
      if (block.centered) x = (this.left + this.right - line.width) / 2;
      for (const piece of line.pieces) {
        this.paint(piece, x, baseline);
        x += piece.width;
      }
      if (block.right && i === lines.length - 1) {
        const { right } = block;
        this.paint({ run: right, text: right.text, width: rightWidth }, this.right - rightWidth, baseline);
      }
    });

    if (block.ruleColor) {
      y += RULE_GAP + RULE_WIDTH;
      if (paint) {
        this.doc.setDrawColor(`#${block.ruleColor}`);
        this.doc.setLineWidth(RULE_WIDTH);
        this.doc.line(this.left, y - RULE_WIDTH / 2, this.right, y - RULE_WIDTH / 2);
      }
    }
    return y;
  }

  /** Breaks after spaces and hyphens. Spaces at the end of a line may stick out, as in Word. */
  private breakLines(runs: ResumeRun[], firstWidth: number, width: number): Line[] {
    const lines: Line[] = [{ pieces: [], width: 0, size: 0 }];

    // A word can span several runs, so collect whole words before placing them.
    let word: Piece[] = [];
    const placeWord = () => {
      if (!word.length) return;
      const lastPiece = word[word.length - 1];
      const visible =
        word.slice(0, -1).reduce((sum, p) => sum + p.width, 0) +
        this.measure(lastPiece.run, lastPiece.text.trimEnd());
      let line = lines[lines.length - 1];
      if (line.pieces.length && line.width + visible > (lines.length === 1 ? firstWidth : width)) {
        line = { pieces: [], width: 0, size: 0 };
        lines.push(line);
      }
      for (const piece of word) {
        const previous = line.pieces[line.pieces.length - 1];
        if (previous?.run === piece.run) {
          previous.text += piece.text;
          previous.width += piece.width;
        } else {
          line.pieces.push({ ...piece });
        }
        line.width += piece.width;
        line.size = Math.max(line.size, this.size(piece.run));
      }
      word = [];
    };

    for (const run of runs) {
      for (const text of run.text.match(/[^\s-]*(?:-+\s*|\s+)|[^\s-]+/g) ?? []) {
        word.push({ run, text, width: this.measure(run, text) });
        if (/[\s-]$/.test(text)) placeWord();
      }
    }
    placeWord();
    return lines;
  }

  private paint({ run, text, width }: Piece, x: number, baseline: number): void {
    const size = this.size(run);
    this.useFont(run);
    this.doc.setTextColor(`#${run.color}`);
    this.doc.text(text, x, baseline, { charSpace: this.characterSpacing(run) });
    if (run.link) {
      this.doc.setDrawColor(`#${run.color}`);
      this.doc.setLineWidth(size * 0.06);
      this.doc.line(x, baseline + size * 0.13, x + width, baseline + size * 0.13);
      this.doc.link(x, baseline - size * 0.8, width, size * 1.1, { url: run.link });
    }
  }

  private measure(run: ResumeRun, text: string): number {
    this.useFont(run);
    return this.doc.getStringUnitWidth(text) * this.size(run) + text.length * this.characterSpacing(run);
  }

  private useFont(run: ResumeRun): void {
    const style = `${run.bold ? 'bold' : ''}${run.italics ? 'italic' : ''}` || 'normal';
    this.doc.setFont(FONT, style);
    this.doc.setFontSize(this.size(run));
  }

  private size(run: ResumeRun): number {
    return (run.size / 2) * this.scale;
  }

  private space(twips: number): number {
    return (twips / TWIPS) * this.scale;
  }

  private characterSpacing(run: ResumeRun): number {
    return this.space(run.characterSpacing ?? 0);
  }
}

/** Every font file as base64, which is what jsPDF takes. */
function loadFonts(): Promise<[FontStyle, string][]> {
  return Promise.all(
    (Object.keys(FONT_FILES) as FontStyle[]).map(async (style): Promise<[FontStyle, string]> => {
      const response = await fetch(`${FONT_FOLDER}/${FONT_FILES[style]}`);
      if (!response.ok) throw new Error(`Could not load ${FONT_FILES[style]} (${response.status})`);
      return [style, toBase64(new Uint8Array(await response.arrayBuffer()))];
    })
  );
}

function toBase64(bytes: Uint8Array): string {
  const CHUNK = 0x8000; // String.fromCharCode takes a limited number of arguments
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}
