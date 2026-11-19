// DuckyScript text -> Blockly blocks. Best-effort import: control-flow
// conditions/expressions round-trip through a verbatim "expr" block rather
// than being decomposed into logic/math blocks, since re-deriving those from
// arbitrary text is out of scope — the exported script is still correct.

(() => {
const { SPECIAL_KEYS } = window.DuckyBlocks;

const SPECIAL_KEY_SET = new Set(SPECIAL_KEYS.map(([, v]) => v));
const MODIFIER_MAP = { GUI: 'GUI', WINDOWS: 'GUI', CTRL: 'CTRL', CONTROL: 'CTRL', ALT: 'ALT', SHIFT: 'SHIFT' };

function stripComment(line) {
  return line.replace(/\r$/, '');
}

function classify(rawLine) {
  const line = stripComment(rawLine).trim();
  if (line === '') return null;

  let m;
  if ((m = /^REM\s+(.*)$/i.exec(line))) return { type: 'ducky_rem', TEXT: m[1] };
  if ((m = /^STRINGLN\s+(.*)$/i.exec(line))) return { type: 'ducky_stringln', TEXT: m[1] };
  if ((m = /^STRING_DELAY\s+(.*)\s+(\d+)$/i.exec(line))) {
    return { type: 'ducky_string_delay', TEXT: m[1], MS: m[2] };
  }
  if ((m = /^STRING\s+(.*)$/i.exec(line))) return { type: 'ducky_string', TEXT: m[1] };
  if ((m = /^DEFAULT_DELAY\s+(\d+)$/i.exec(line))) return { type: 'ducky_default_delay', MS: m[1] };
  if ((m = /^DELAY\s+(\d+)$/i.exec(line))) return { type: 'ducky_delay', MS: m[1] };
  if ((m = /^ATTACKMODE\s+(.+)$/i.exec(line))) return { type: 'ducky_attackmode', MODE: m[1].trim().toUpperCase() };
  if ((m = /^VAR\s+\$(\w+)\s*=\s*(.+)$/i.exec(line))) return { type: 'variables_set', VAR: m[1], EXPR: m[2] };
  // Reassignment (`$x = ...`), as emitted for a variable's 2nd+ assignment and
  // for "change by". Imported as a set block; the generator re-emits it as a
  // reassignment because the variable is already declared.
  if ((m = /^\$(\w+)\s*=\s*(.+)$/.exec(line))) return { type: 'variables_set', VAR: m[1], EXPR: m[2] };
  if ((m = /^IF\s*\((.*)\)\s*THEN$/i.exec(line))) return { type: 'if', COND: m[1] };
  if ((m = /^ELSE\s+IF\s*\((.*)\)\s*THEN$/i.exec(line))) return { type: 'elseif', COND: m[1] };
  if (/^ELSE$/i.test(line)) return { type: 'else' };
  if (/^END_IF$/i.test(line)) return { type: 'end_if' };
  if ((m = /^WHILE\s*\((.*)\)$/i.exec(line))) return { type: 'while', COND: m[1] };
  if (/^END_WHILE$/i.test(line)) return { type: 'end_while' };
  if ((m = /^FUNCTION\s+(\w+)\s*\(\s*\)$/i.exec(line))) return { type: 'function', NAME: m[1] };
  if (/^END_FUNCTION$/i.test(line)) return { type: 'end_function' };
  if ((m = /^(\w+)\(\)$/.exec(line))) return { type: 'call', NAME: m[1] };

  const tokens = line.split(/\s+/);
  if (tokens.length === 1 && SPECIAL_KEY_SET.has(tokens[0].toUpperCase())) {
    return { type: 'ducky_key_single', KEY: tokens[0].toUpperCase() };
  }
  if (tokens.length >= 2) {
    const mods = tokens.slice(0, -1).map((t) => MODIFIER_MAP[t.toUpperCase()]);
    if (mods.every(Boolean)) {
      const modSet = new Set(mods);
      return {
        type: 'ducky_key_combo',
        GUI: modSet.has('GUI'), CTRL: modSet.has('CTRL'), ALT: modSet.has('ALT'), SHIFT: modSet.has('SHIFT'),
        KEY: tokens[tokens.length - 1],
      };
    }
  }
  return { type: 'ducky_raw', TEXT: line };
}

// Recursive-descent over the flat classified-line list, stopping at any
// terminator/else token. Returns { nodes, next } where nodes is the parsed
// statement list for this block and next is the index of the terminator.
function parseStatements(items, start) {
  const nodes = [];
  let i = start;
  while (i < items.length) {
    const item = items[i];
    if (['else', 'elseif', 'end_if', 'end_while', 'end_function'].includes(item.type)) break;

    if (item.type === 'if') {
      const branches = [{ cond: item.COND, body: null }];
      let elseBody = null;
      let j = i + 1;
      let res = parseStatements(items, j);
      branches[0].body = res.nodes;
      j = res.next;
      while (items[j] && items[j].type === 'elseif') {
        const cond = items[j].COND;
        res = parseStatements(items, j + 1);
        branches.push({ cond, body: res.nodes });
        j = res.next;
      }
      if (items[j] && items[j].type === 'else') {
        res = parseStatements(items, j + 1);
        elseBody = res.nodes;
        j = res.next;
      }
      if (items[j] && items[j].type === 'end_if') j++;
      nodes.push({ type: 'if', branches, elseBody });
      i = j;
      continue;
    }

    if (item.type === 'while') {
      const res = parseStatements(items, i + 1);
      let j = res.next;
      if (items[j] && items[j].type === 'end_while') j++;
      nodes.push({ type: 'while', cond: item.COND, body: res.nodes });
      i = j;
      continue;
    }

    if (item.type === 'function') {
      const res = parseStatements(items, i + 1);
      let j = res.next;
      if (items[j] && items[j].type === 'end_function') j++;
      nodes.push({ type: 'function', name: item.NAME, body: res.nodes });
      i = j;
      continue;
    }

    nodes.push(item);
    i++;
  }
  return { nodes, next: i };
}

function chain(workspace, Blockly, blocks) {
  for (let k = 0; k < blocks.length - 1; k++) {
    blocks[k].nextConnection.connect(blocks[k + 1].previousConnection);
  }
  return blocks[0] || null;
}

// Function-definition blocks have no previous/next connection in Blockly —
// like Scratch's hat blocks, they float independently on the canvas rather
// than chaining inline — so they're built separately from the main stack.
function splitFloaters(nodes) {
  const floaters = nodes.filter((n) => n.type === 'function');
  const chainable = nodes.filter((n) => n.type !== 'function');
  return { floaters, chainable };
}

function attachStatements(workspace, Blockly, containerBlock, inputName, nodes) {
  const { floaters, chainable } = splitFloaters(nodes);
  const built = chainable.map((n) => buildNode(workspace, Blockly, n)).filter(Boolean);
  if (built.length > 0) {
    const head = chain(workspace, Blockly, built);
    containerBlock.getInput(inputName).connection.connect(head.previousConnection);
  }
  floaters.forEach((n, idx) => {
    const b = buildNode(workspace, Blockly, n);
    if (b) b.moveBy(420, idx * 160);
  });
}

function newExprBlock(workspace, Blockly, text) {
  const b = workspace.newBlock('ducky_raw_value');
  b.getField('TEXT').setValue(text == null ? '' : text);
  b.initSvg();
  b.render();
  return b;
}

function buildNode(workspace, Blockly, node) {
  switch (node.type) {
    case 'ducky_rem':
    case 'ducky_string':
    case 'ducky_stringln': {
      const b = workspace.newBlock(node.type);
      b.getField('TEXT').setValue(node.TEXT);
      b.initSvg();
      b.render();
      return b;
    }
    case 'ducky_string_delay': {
      const b = workspace.newBlock('ducky_string_delay');
      b.getField('TEXT').setValue(node.TEXT);
      b.getField('MS').setValue(Number(node.MS));
      b.initSvg();
      b.render();
      return b;
    }
    case 'ducky_delay':
    case 'ducky_default_delay': {
      const b = workspace.newBlock(node.type);
      b.getField('MS').setValue(Number(node.MS));
      b.initSvg();
      b.render();
      return b;
    }
    case 'ducky_attackmode': {
      const b = workspace.newBlock('ducky_attackmode');
      const valid = ['HID', 'STORAGE', 'HID STORAGE', 'OFF'];
      b.getField('MODE').setValue(valid.includes(node.MODE) ? node.MODE : 'HID');
      if (!valid.includes(node.MODE)) return buildNode(workspace, Blockly, { type: 'ducky_raw', TEXT: `ATTACKMODE ${node.MODE}` });
      b.initSvg();
      b.render();
      return b;
    }
    case 'ducky_key_single': {
      const b = workspace.newBlock('ducky_key_single');
      b.getField('KEY').setValue(node.KEY);
      b.initSvg();
      b.render();
      return b;
    }
    case 'ducky_key_combo': {
      const b = workspace.newBlock('ducky_key_combo');
      b.getField('GUI').setValue(node.GUI ? 'TRUE' : 'FALSE');
      b.getField('CTRL').setValue(node.CTRL ? 'TRUE' : 'FALSE');
      b.getField('ALT').setValue(node.ALT ? 'TRUE' : 'FALSE');
      b.getField('SHIFT').setValue(node.SHIFT ? 'TRUE' : 'FALSE');
      b.getField('KEY').setValue(node.KEY);
      b.initSvg();
      b.render();
      return b;
    }
    case 'ducky_raw': {
      const b = workspace.newBlock('ducky_raw');
      b.getField('TEXT').setValue(node.TEXT);
      b.initSvg();
      b.render();
      return b;
    }
    case 'variables_set': {
      const varMap = workspace.getVariableMap();
      const variable = varMap.getVariable(node.VAR) || varMap.createVariable(node.VAR);
      const b = workspace.newBlock('variables_set');
      b.initSvg();
      b.getField('VAR').setValue(variable.getId());
      const exprBlock = newExprBlock(workspace, Blockly, node.EXPR);
      b.getInput('VALUE').connection.connect(exprBlock.outputConnection);
      b.render();
      return b;
    }
    case 'call': {
      const b = workspace.newBlock('procedures_callnoreturn');
      b.initSvg();
      if (typeof b.setProcedureParameters === 'function') {
        b.setProcedureParameters([], []);
      }
      b.getField('NAME') && b.getField('NAME').setValue(node.NAME);
      if (typeof b.loadExtraState === 'function') {
        try { b.loadExtraState({ name: node.NAME, params: [] }); } catch (e) { /* best effort */ }
      }
      b.render();
      return b;
    }
    case 'if': {
      const b = workspace.newBlock('controls_if');
      const elseIfCount = node.branches.length - 1;
      const hasElse = !!node.elseBody;
      if (typeof b.loadExtraState === 'function') {
        b.loadExtraState({ elseIfCount, hasElse });
      }
      b.initSvg();
      node.branches.forEach((br, idx) => {
        const cond = newExprBlock(workspace, Blockly, br.cond);
        b.getInput('IF' + idx).connection.connect(cond.outputConnection);
        attachStatements(workspace, Blockly, b, 'DO' + idx, br.body);
      });
      if (hasElse) attachStatements(workspace, Blockly, b, 'ELSE', node.elseBody);
      b.render();
      return b;
    }
    case 'while': {
      const b = workspace.newBlock('controls_whileUntil');
      b.initSvg();
      b.getField('MODE').setValue('WHILE');
      const cond = newExprBlock(workspace, Blockly, node.cond);
      b.getInput('BOOL').connection.connect(cond.outputConnection);
      attachStatements(workspace, Blockly, b, 'DO', node.body);
      b.render();
      return b;
    }
    case 'function': {
      const b = workspace.newBlock('procedures_defnoreturn');
      b.initSvg();
      b.getField('NAME').setValue(node.name);
      attachStatements(workspace, Blockly, b, 'STACK', node.body);
      b.render();
      return b;
    }
    default:
      return null;
  }
}

function importScript(workspace, Blockly, text) {
  workspace.clear();
  const lines = text.split('\n');
  const items = lines.map(classify).filter(Boolean);
  const { nodes } = parseStatements(items, 0);

  const start = workspace.newBlock('ducky_start');
  start.initSvg();
  start.render();
  start.moveBy(30, 30);

  const { floaters, chainable } = splitFloaters(nodes);
  const built = chainable.map((n) => buildNode(workspace, Blockly, n)).filter(Boolean);
  if (built.length > 0) {
    start.nextConnection.connect(built[0].previousConnection);
    chain(workspace, Blockly, built);
  }
  floaters.forEach((n, idx) => {
    const b = buildNode(workspace, Blockly, n);
    if (b) b.moveBy(450, 30 + idx * 160);
  });
}

window.DuckyParser = { importScript, classify, parseStatements };
})();
