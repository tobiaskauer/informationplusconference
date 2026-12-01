import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { parseMDX, serializeMDX } from '@tinacms/mdx';
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import { calloutTemplate } from '../tina/callout.mjs';
import callouts from './callouts.mjs';

const field = { type: 'rich-text', name: 'body', isBody: true, parser: { type: 'mdx' }, templates: [calloutTemplate] };
const renderer = await createSatteriMarkdownProcessor({ mdastPlugins: [callouts], syntaxHighlight: false });

test('Tina callouts survive editing and render safely with punctuation and line breaks', async () => {
  const text = 'A "quote", an ampersand & <script>alert(1)</script>, *stars*\nand a second line.';
  const document = {
    type: 'root',
    children: [{ type: 'mdxJsxFlowElement', name: 'Callout', props: { text }, children: [{ type: 'text', text: '' }] }],
  };
  const markdown = serializeMDX(document, field, (url) => url);
  assert.equal(typeof markdown, 'string');
  const parsed = parseMDX(markdown, field, (url) => url);
  assert.equal(parsed.children[0].name, 'Callout');
  assert.equal(parsed.children[0].props.text, text);

  const { code } = await renderer.render(markdown);
  assert.match(code, /<aside class="callout" role="note">/);
  assert.match(code, /&lt;script&gt;/);
  assert.doesNotMatch(code, /<script>/);
  assert.match(code, /\*stars\*/);
  assert.match(code, /second line/);
});

test('quotes and shortcode examples in code remain ordinary content', async () => {
  const { code } = await renderer.render('> An ordinary quotation.\n\n```text\n{{ Callout text="Example" }}\n```');
  assert.match(code, /<blockquote>/);
  assert.match(code, /<pre>/);
  assert.doesNotMatch(code, /<aside/);
});

test('malformed callouts report an editing instruction', async () => {
  await assert.rejects(renderer.render('{{ Callout wrong="Missing text" }}'), /Embed → Callout/);
});

test('all Page content documents parse in the editor and Registration keeps its tables', () => {
  const paths = [
    'src/content/registration-page/main.md',
    ...readdirSync('src/content/calls').filter((file) => file.endsWith('.md')).map((file) => `src/content/calls/${file}`),
  ];
  for (const path of paths) {
    const markdown = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/^---[\s\S]*?---\s*/, '');
    const ast = parseMDX(markdown, field, (url) => url);
    assert.doesNotMatch(JSON.stringify(ast), /invalid_markdown/, path);
    const saved = serializeMDX(ast, field, (url) => url);
    const reparsed = parseMDX(saved, field, (url) => url);
    assert.doesNotMatch(JSON.stringify(reparsed), /invalid_markdown/, path);
    if (path.includes('registration-page')) {
      assert.equal(reparsed.children[0].name, 'Callout');
      assert.equal(reparsed.children.filter((node) => node.type === 'table').length, 3);
    }
  }
});
