// Keep native table layout while giving each Markdown table its own scroll area.
/** @type {import('satteri').HastPluginDefinition} */
const scrollableTables = {
  name: 'scrollable-tables',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      ctx.wrapNode(node, {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['table-scroll'],
          tabIndex: 0,
          role: 'region',
          ariaLabel: 'Scrollable table',
        },
        children: [],
      });
    },
  },
};

export default scrollableTables;
