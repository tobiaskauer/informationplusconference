import { parseEntities } from 'parse-entities';

// Match Tina's Callout shortcode before Markdown typography can alter its quotes.
/** @type {import('satteri').MdastPluginDefinition} */
const callouts = {
  name: 'callouts',
  options: { position: true },
  paragraph(node, ctx) {
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    if (start === undefined || end === undefined) return;
    const source = ctx.source.slice(start, end).trim();
    if (!/^{{\s*Callout\b/.test(source)) return;
    const match = /^{{\s*Callout\s+text=(['"])([\s\S]*?)\1\s*}}$/.exec(source);
    if (!match) throw new Error('Invalid Callout. Edit it using Embed → Callout in Page content.');

    ctx.replaceNode(node, {
      type: 'blockquote',
      data: { hName: 'aside', hProperties: { className: ['callout'], role: 'note' } },
      children: [{
        type: 'paragraph',
        children: [{ type: 'text', value: parseEntities(match[2]) }],
      }],
    });
  },
};

export default callouts;
