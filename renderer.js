window.addEventListener('error', (e) => console.error('renderer error:', e.message, e.filename, e.lineno));
const { defineBlocks } = window.DuckyBlocks;
const { createGenerator } = window.DuckyGenerator;
const { importScript } = window.DuckyParser;

defineBlocks(Blockly);
const duckyGenerator = createGenerator(Blockly);

const toolbox = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category', name: 'DuckyScript', colour: '160',
      contents: [
        { kind: 'block', type: 'ducky_rem' },
        { kind: 'block', type: 'ducky_string' },
        { kind: 'block', type: 'ducky_stringln' },
        { kind: 'block', type: 'ducky_string_delay' },
        { kind: 'block', type: 'ducky_delay' },
        { kind: 'block', type: 'ducky_default_delay' },
        { kind: 'block', type: 'ducky_key_single' },
        { kind: 'block', type: 'ducky_key_combo' },
        { kind: 'block', type: 'ducky_attackmode' },
        { kind: 'block', type: 'ducky_raw' },
        { kind: 'block', type: 'ducky_raw_value' },
      ],
    },
    {
      kind: 'category', name: 'Logic', colour: '210',
      contents: [
        { kind: 'block', type: 'controls_if' },
        { kind: 'block', type: 'logic_compare' },
        { kind: 'block', type: 'logic_operation' },
        { kind: 'block', type: 'logic_negate' },
        { kind: 'block', type: 'logic_boolean' },
      ],
    },
    {
      kind: 'category', name: 'Loops', colour: '120',
      contents: [
        { kind: 'block', type: 'controls_whileUntil' },
        {
          kind: 'block', type: 'controls_repeat_ext',
          inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 10 } } } },
        },
      ],
    },
    {
      kind: 'category', name: 'Math', colour: '230',
      contents: [
        { kind: 'block', type: 'math_number' },
        { kind: 'block', type: 'math_arithmetic' },
      ],
    },
    {
      kind: 'category', name: 'Text', colour: '160',
      contents: [{ kind: 'block', type: 'text' }],
    },
    { kind: 'category', name: 'Variables', colour: '330', custom: 'VARIABLE' },
    { kind: 'category', name: 'Functions', colour: '290', custom: 'PROCEDURE' },
  ],
};

const workspace = Blockly.inject('workspaceArea', {
  toolbox,
  media: 'node_modules/blockly/media/',
  trashcan: true,
  zoom: { controls: true, wheel: true, startScale: 0.9 },
  grid: { spacing: 20, length: 3, colour: '#333', snap: true },
});

// Seed a fresh project with the start hat so users have a place to snap blocks onto.
function seedStart() {
  const start = workspace.newBlock('ducky_start');
  start.initSvg();
  start.render();
  start.moveBy(30, 30);
}
seedStart();

window.addEventListener('resize', () => Blockly.svgResize(workspace));
Blockly.svgResize(workspace);

// Keep the toolbox flyout at a fixed size regardless of main-canvas zoom.
// Blockly's default flyout scale mirrors the target workspace's zoom
// (so a dragged-out block doesn't visually jump size), which makes the
// sidebar balloon along with the canvas. Pin it instead.
const FLYOUT_SCALE = 0.9;
const flyout = workspace.getFlyout();
if (flyout) flyout.getFlyoutScale = () => FLYOUT_SCALE;

// The flyout's SVG group paints before (underneath) the workspace's own
// background rect in DOM order, so our themed background fill is drawn but
// invisible. Move it to the end of its parent so it paints on top instead.
document.querySelectorAll('.blocklyFlyout').forEach((el) => el.parentNode.appendChild(el));

// show() reflows once immediately, before all block content is measured, so
// the background is sized too small and later blocks render past its edge.
// Reflow again once the frame settles.
if (flyout) {
  const originalShow = flyout.show.bind(flyout);
  flyout.show = (def) => {
    originalShow(def);
    requestAnimationFrame(() => flyout.reflow());
  };
}

function updatePreview() {
  let code = '';
  try {
    code = duckyGenerator.workspaceToCode(workspace);
  } catch (err) {
    code = `# generator error: ${err.message}`;
  }
  document.getElementById('previewCode').textContent = code;
  return code;
}

workspace.addChangeListener((e) => {
  if (e.isUiEvent) return;
  updatePreview();
});
updatePreview();

document.getElementById('btnSaveScript').addEventListener('click', async () => {
  const code = updatePreview();
  const res = await window.scrucky.saveScript(code);
  if (res.ok) console.log('Saved to', res.filePath);
});

document.getElementById('btnOpenScript').addEventListener('click', async () => {
  const res = await window.scrucky.openScript();
  if (res.ok) {
    importScript(workspace, Blockly, res.content);
    workspace.cleanUp();
    updatePreview();
  }
});

document.getElementById('btnSaveWorkspace').addEventListener('click', async () => {
  const dom = Blockly.Xml.workspaceToDom(workspace);
  const xml = Blockly.Xml.domToPrettyText(dom);
  const res = await window.scrucky.saveWorkspace(xml);
  if (res.ok) console.log('Saved project to', res.filePath);
});

document.getElementById('btnOpenWorkspace').addEventListener('click', async () => {
  const res = await window.scrucky.openWorkspace();
  if (res.ok) {
    workspace.clear();
    const dom = Blockly.utils.xml.textToDom(res.content);
    Blockly.Xml.domToWorkspace(dom, workspace);
    updatePreview();
  }
});
