// Pre-written AI disclosure templates for the article editor.
// Picking one fills the article's AI disclosure field; the text can then be
// edited to say exactly how AI was used in that article. Blank lines separate
// paragraphs when the disclosure is shown on the article page.

export interface AIDisclosureTemplate {
  id: string;
  label: string;
  text: string;
}

export const AI_DISCLOSURE_TEMPLATES: AIDisclosureTemplate[] = [
  {
    id: 'none',
    label: 'No AI use',
    text: 'No AI tools were used to research, write, edit or illustrate this article. All of it is the author\'s own work.',
  },
  {
    id: 'revision',
    label: 'AI for revision and editing',
    text: 'The author wrote this article. An AI assistant was used to suggest edits for grammar, clarity and length. The author reviewed every suggestion and decided what to keep.\n\nAI did not write any of the analysis, arguments or conclusions.',
  },
  {
    id: 'research',
    label: 'AI for research assistance',
    text: 'An AI assistant was used to help find and summarize sources such as legislation, reports and data. The author read the original sources and checked every fact, figure and citation in this article against them.\n\nThe analysis and writing are the author\'s own.',
  },
  {
    id: 'charts',
    label: 'AI for charts and data visualizations',
    text: 'An AI assistant was used to help build the charts in this article from publicly available data. The author chose the data, checked the figures against the original sources and reviewed each chart for accuracy.\n\nThe text of the article was written without AI.',
  },
  {
    id: 'drafting',
    label: 'AI for drafting',
    text: 'An AI assistant was used to produce an early draft of parts of this article from the author\'s outline and notes. The author rewrote and fact-checked the draft, and the final analysis and conclusions are the author\'s own.',
  },
];
