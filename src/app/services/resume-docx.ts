import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  Packer,
  Paragraph,
  Tab,
  TextRun,
} from 'docx';
import { ResumeBlock, ResumeLayout, ResumeRun } from '../models/resume-layout.model';

/** Draws the resume layout as a Word document. */
export function renderResumeDocx(layout: ResumeLayout): Promise<Blob> {
  const { page } = layout;
  const textWidth = page.width - 2 * page.margin;

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: page.width, height: page.height },
            margin: {
              top: page.margin,
              bottom: page.margin,
              left: page.margin,
              right: page.margin,
              footer: page.footerMargin,
            },
          },
        },
        children: layout.body.map((block) => toParagraph(block, textWidth)),
        footers: {
          default: new Footer({ children: layout.footer.map((block) => toParagraph(block, textWidth)) }),
        },
      },
    ],
    styles: { default: { document: { run: { font: 'Calibri' } } } },
  });

  return Packer.toBlob(doc);
}

function toParagraph(block: ResumeBlock, textWidth: number): Paragraph {
  const children = block.runs.map((run) =>
    run.link ? new ExternalHyperlink({ link: run.link, children: [toTextRun(run)] }) : toTextRun(run)
  );
  if (block.right) {
    const { text, ...style } = block.right;
    children.push(new TextRun({ ...style, children: [new Tab(), text] }));
  }

  return new Paragraph({
    spacing: block.spacing,
    ...(block.indent && { indent: block.indent }),
    ...(block.right && { tabStops: [{ type: 'right' as const, position: textWidth }] }),
    ...(block.centered && { alignment: AlignmentType.CENTER }),
    ...(block.ruleColor && {
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: block.ruleColor, space: 2 } },
    }),
    children,
  });
}

function toTextRun({ link, ...run }: ResumeRun): TextRun {
  return new TextRun({ ...run, ...(link && { underline: {} }) });
}
