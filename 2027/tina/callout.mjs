/** @type {import('@tinacms/schema-tools').RichTextTemplate} */
export const calloutTemplate = {
  name: 'Callout',
  label: 'Callout',
  match: { start: '{{', end: '}}' },
  fields: [
    {
      type: 'string',
      name: 'text',
      label: 'Text',
      required: true,
      ui: { component: 'textarea' },
    },
  ],
};

// Keep custom blocks visible beside the text style menu instead of in overflow.
/** @type {import('@tinacms/schema-tools').ToolbarOverrideType[]} */
export const pageContentToolbar = [
  'heading', 'embed', 'bold', 'italic', 'link', 'image', 'quote', 'ul', 'ol',
  'strikethrough', 'highlight', 'textColor', 'code', 'codeBlock', 'mermaid', 'table', 'raw',
];
