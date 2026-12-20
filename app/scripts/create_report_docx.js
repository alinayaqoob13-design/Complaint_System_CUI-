import fs from 'node:fs'
import path from 'node:path'
import {
  AlignmentType, BookmarkEnd, BookmarkStart, BorderStyle, Document, Footer,
  HeadingLevel, HeightRule, ImageRun, ImportedXmlComponent, LevelFormat,
  PageBreak, PageNumber, Packer, Paragraph, SectionType, ShadingType, Table,
  TableCell, TableLayoutType, TableRow, TextRun, VerticalAlign, WidthType,
} from 'docx'

const outputPath = process.argv[2]
if (!outputPath) throw new Error('Usage: node create_report_docx.js /absolute/path/report.docx')
const outputDir = path.dirname(outputPath)
const content = JSON.parse(fs.readFileSync(path.join(outputDir, 'report-content.json'), 'utf8'))
const pageMapPath = path.join(outputDir, 'report-page-map.json')
const pageMap = fs.existsSync(pageMapPath) ? JSON.parse(fs.readFileSync(pageMapPath, 'utf8')) : {}
const font = { ascii: 'Times New Roman', hAnsi: 'Times New Roman', cs: 'Times New Roman', eastAsia: 'Times New Roman' }
const run = (text, options = {}) => new TextRun({ text, font, size: 22, ...options })
const para = (children, options = {}) => new Paragraph({
  spacing: { after: 140, line: 290 },
  ...options,
  children: Array.isArray(children) ? children : [children],
})
const body = (text) => para(run(text), { alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 360 } })
const xmlEscape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

let bookmarkId = 100
function heading(text, level, chapterStart = false) {
  const id = bookmarkId++
  const headingLevel = level === 1 ? HeadingLevel.HEADING_1 : level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3
  return para([
    new BookmarkStart(`report-section-${id}`, id),
    run(text, { bold: true, color: '000000', size: level === 1 ? 32 : level === 2 ? 27 : 24 }),
    new BookmarkEnd(id),
  ], {
    heading: headingLevel,
    pageBreakBefore: chapterStart,
    keepNext: true,
    spacing: { before: level === 1 ? 0 : 220, after: 150, line: 300 },
  })
}

function cachedLine(title, level = 1, page = '') {
  const indent = Math.max(0, level - 1) * 360
  return `<w:p><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9200"/></w:tabs><w:ind w:left="${indent}"/></w:pPr><w:r><w:t>${xmlEscape(title)}</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>${xmlEscape(page)}</w:t></w:r></w:p>`
}

function toc(entries) {
  const cached = entries.map(({ title, level }) => cachedLine(title, level, pageMap[title] ?? '')).join('')
  return ImportedXmlComponent.fromXmlString(`<w:sdt xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:sdtPr><w:alias w:val="Table of Contents"/></w:sdtPr><w:sdtContent><w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/><w:instrText xml:space="preserve"> TOC \\o &quot;1-3&quot; \\h \\z \\u </w:instrText><w:fldChar w:fldCharType="separate"/></w:r></w:p>${cached}<w:p><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:sdtContent></w:sdt>`).root[0]
}

function cachedList(entries) {
  return entries.map((caption) => ImportedXmlComponent.fromXmlString(cachedLine(caption, 1, pageMap[caption] ?? '')).root[0])
}

const tableWidths = {
  2: [2400, 6960],
  3: [1600, 4000, 3760],
  4: [1350, 2950, 2600, 2460],
  5: [1100, 1700, 1900, 2300, 2360],
}

function dataTable(block) {
  const count = block.headers.length
  const widths = tableWidths[count] || Array.from({ length: count }, () => Math.floor(9360 / count))
  const makeCell = (text, index, header = false) => new TableCell({
    width: { size: widths[index], type: WidthType.DXA },
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    shading: header ? { type: ShadingType.CLEAR, fill: 'F2F2F2' } : undefined,
    children: [para(run(text, { bold: header, size: 18 }), { spacing: { after: 0, line: 240 } })],
  })
  return [
    para(run(block.caption, { bold: true, size: 20 }), { keepNext: true, spacing: { before: 160, after: 80 } }),
    new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: widths,
      layout: TableLayoutType.FIXED,
      borders: {
        top: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
        bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
        left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 3, color: '777777' },
        insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      },
      rows: [
        new TableRow({ tableHeader: true, cantSplit: true, children: block.headers.map((text, index) => makeCell(text, index, true)) }),
        ...block.rows.map((row) => new TableRow({ cantSplit: true, children: row.map((text, index) => makeCell(text, index)) })),
      ],
    }),
  ]
}

let orderedInstance = 1
function listBlock(block) {
  const ordered = block.type === 'ol'
  const instance = orderedInstance++
  return block.items.map((item) => para(run(item), {
    alignment: AlignmentType.JUSTIFIED,
    numbering: { reference: ordered ? 'ordered-items' : 'bullet-items', level: 0, ...(ordered ? { instance } : {}) },
  }))
}

function figureBlock(block) {
  const extension = path.extname(block.src).slice(1).toLowerCase()
  const type = extension === 'jpg' ? 'jpg' : extension === 'jpeg' ? 'jpeg' : 'png'
  const aspect = block.naturalHeight / block.naturalWidth
  const width = aspect > 1.2 ? 145 : 560
  const height = Math.round(width * aspect)
  const file = path.join(outputDir, block.src)
  const id = bookmarkId++
  return [
    para([
      new BookmarkStart(`report-figure-${id}`, id),
      new ImageRun({ type, data: fs.readFileSync(file), transformation: { width, height }, altText: { title: block.alt, description: block.alt, name: path.basename(file) } }),
      new BookmarkEnd(id),
    ], { alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 140, after: 60 } }),
    para(run(block.caption, { size: 19 }), { keepNext: false, spacing: { after: 180, line: 250 } }),
  ]
}

const coverLogo = path.join(outputDir, 'report-assets', 'comsats-logo.png')
const details = [
  ['Submitted To:', 'Mr. Bilal Shabbir'],
  ['Submitted By:', 'Alina Yaqqoob'],
  ['Section:', '(A)'],
  ['Department:', 'BS(SE)'],
  ['Roll No:', 'FA23-BSE-013'],
]
const detailTable = new Table({
  width: { size: 7600, type: WidthType.DXA },
  columnWidths: [2200, 5400],
  layout: TableLayoutType.FIXED,
  borders: {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  },
  rows: details.map(([label, value]) => new TableRow({ children: [
    new TableCell({ width: { size: 2200, type: WidthType.DXA }, children: [para(run(label, { bold: true, size: 24 }), { spacing: { after: 200 } })] }),
    new TableCell({ width: { size: 5400, type: WidthType.DXA }, children: [para(run(value, { size: 24 }), { spacing: { after: 200 } })] }),
  ] })),
})

const coverTable = new Table({
  width: { size: 10000, type: WidthType.DXA },
  columnWidths: [10000],
  alignment: AlignmentType.CENTER,
  layout: TableLayoutType.FIXED,
  borders: {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.SINGLE, size: 5, color: '000000' },
    right: { style: BorderStyle.SINGLE, size: 5, color: '000000' },
    insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  },
  rows: [new TableRow({
    height: { value: 14200, rule: HeightRule.EXACTLY },
    cantSplit: true,
    children: [new TableCell({
      width: { size: 10000, type: WidthType.DXA },
      verticalAlign: VerticalAlign.TOP,
      children: [
        para(new ImageRun({ type: 'png', data: fs.readFileSync(coverLogo), transformation: { width: 280, height: 213 }, altText: { title: 'COMSATS University Islamabad', description: 'COMSATS University Islamabad logo', name: 'COMSATS logo' } }), { alignment: AlignmentType.CENTER, spacing: { before: 500, after: 650 } }),
        para(run('LAB FINAL', { bold: true, size: 32 }), {
          alignment: AlignmentType.CENTER,
          border: { top: { style: BorderStyle.SINGLE, size: 5, color: '000000', space: 12 }, bottom: { style: BorderStyle.SINGLE, size: 5, color: '000000', space: 12 } },
          spacing: { before: 200, after: 500 },
        }),
        detailTable,
      ],
    })],
  })],
})

const tocEntries = [
  { title: 'Table of Contents', level: 1 },
  { title: 'List of Tables', level: 1 },
  { title: 'List of Figures', level: 1 },
]
for (const chapter of content.chapters) {
  tocEntries.push({ title: chapter.title, level: 1 })
  for (const section of chapter.sections) {
    if (section.title) tocEntries.push({ title: section.title, level: 2 })
  }
}
const tableCaptions = []
const figureCaptions = []
for (const chapter of content.chapters) {
  for (const section of chapter.sections) {
    for (const block of section.blocks) {
      if (block.type === 'table') tableCaptions.push(block.caption)
      if (block.type === 'figure') figureCaptions.push(block.caption)
    }
  }
}

const bodyChildren = [
  para(run('Table of Contents', { bold: true, size: 32 }), { alignment: AlignmentType.CENTER, spacing: { after: 300 } }),
  toc(tocEntries),
  new Paragraph({ children: [new PageBreak()] }),
  para(run('List of Tables', { bold: true, size: 32 }), { alignment: AlignmentType.CENTER, spacing: { after: 300 } }),
  ...cachedList(tableCaptions),
  new Paragraph({ children: [new PageBreak()] }),
  para(run('List of Figures', { bold: true, size: 32 }), { alignment: AlignmentType.CENTER, spacing: { after: 300 } }),
  ...cachedList(figureCaptions),
]

for (const chapter of content.chapters) {
  bodyChildren.push(heading(chapter.title, 1, true))
  for (const section of chapter.sections) {
    if (section.title) bodyChildren.push(heading(section.title, 2))
    for (const block of section.blocks) {
      if (block.type === 'p') bodyChildren.push(body(block.text))
      if (block.type === 'ul' || block.type === 'ol') bodyChildren.push(...listBlock(block))
      if (block.type === 'table') bodyChildren.push(...dataTable(block))
      if (block.type === 'figure') bodyChildren.push(...figureBlock(block))
    }
  }
}

const doc = new Document({
  features: { updateFields: true },
  creator: 'Alina Yaqqoob',
  title: 'CampusCare — Campus Complaint and Maintenance Management System',
  description: 'CSE-494 Lab Final Project Management Report',
  styles: {
    default: { document: { run: { font, size: 22 }, paragraph: { spacing: { after: 140, line: 290 } } } },
    paragraphStyles: [
      { id: 'TOC1', name: 'TOC 1', basedOn: 'Normal', next: 'Normal', run: { font, size: 22, bold: true }, paragraph: { spacing: { after: 90, line: 260 } } },
      { id: 'TOC2', name: 'TOC 2', basedOn: 'Normal', next: 'Normal', run: { font, size: 22 }, paragraph: { indent: { left: 360 }, spacing: { after: 90, line: 260 } } },
    ],
  },
  numbering: {
    config: [
      { reference: 'bullet-items', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.START, style: { paragraph: { indent: { left: 480, hanging: 240 } } } }] },
      { reference: 'ordered-items', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.START, style: { paragraph: { indent: { left: 480, hanging: 240 } } } }] },
    ],
  },
  sections: [
    {
      properties: { type: SectionType.NEXT_PAGE, page: { margin: { top: 500, bottom: 500, left: 500, right: 500 } } },
      children: [coverTable],
    },
    {
      properties: { type: SectionType.NEXT_PAGE, page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      footers: { default: new Footer({ children: [para(new TextRun({ children: [PageNumber.CURRENT], font, size: 18 }), { alignment: AlignmentType.CENTER })] }) },
      children: bodyChildren,
    },
  ],
})

fs.writeFileSync(outputPath, await Packer.toBuffer(doc))
console.log(`Created editable Word report: ${outputPath}`)
