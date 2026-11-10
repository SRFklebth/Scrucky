// Blockly -> DuckyScript 3.0 generator (USB Army Knife / O.MG compatible syntax).

(() => {
function createGenerator(Blockly) {
  const gen = new Blockly.Generator('DuckyScript');

  gen.PRECEDENCE = 0;
  gen.scrub_ = function (block, code, thisOnly) {
    const nextBlock = block.nextConnection && block.nextConnection.targetBlock();
    const nextCode = nextBlock && !thisOnly ? gen.blockToCode(nextBlock) : '';
    return code + nextCode;
  };

  const q = (s) => String(s == null ? '' : s);

  gen.forBlock['ducky_start'] = function (block) {
    return gen.statementToCode(block, 'DO0') || '';
  };
  // ducky_start actually has no statement input defined (nextStatement only);
  // blocks are simply chained below it, so just fall through to the next block.
  gen.forBlock['ducky_start'] = function () {
    return '';
  };

  gen.forBlock['ducky_rem'] = function (block) {
    return `REM ${q(block.getFieldValue('TEXT'))}\n`;
  };

  gen.forBlock['ducky_string'] = function (block) {
    return `STRING ${q(block.getFieldValue('TEXT'))}\n`;
  };

  gen.forBlock['ducky_stringln'] = function (block) {
    return `STRINGLN ${q(block.getFieldValue('TEXT'))}\n`;
  };

  gen.forBlock['ducky_string_delay'] = function (block) {
    return `STRING_DELAY ${q(block.getFieldValue('TEXT'))} ${block.getFieldValue('MS')}\n`;
  };

  gen.forBlock['ducky_delay'] = function (block) {
    return `DELAY ${block.getFieldValue('MS')}\n`;
  };

  gen.forBlock['ducky_default_delay'] = function (block) {
    return `DEFAULT_DELAY ${block.getFieldValue('MS')}\n`;
  };

  gen.forBlock['ducky_key_single'] = function (block) {
    return `${block.getFieldValue('KEY')}\n`;
  };

  gen.forBlock['ducky_key_combo'] = function (block) {
    const mods = [];
    if (block.getFieldValue('GUI') === 'TRUE') mods.push('GUI');
    if (block.getFieldValue('CTRL') === 'TRUE') mods.push('CTRL');
    if (block.getFieldValue('ALT') === 'TRUE') mods.push('ALT');
    if (block.getFieldValue('SHIFT') === 'TRUE') mods.push('SHIFT');
    const key = q(block.getFieldValue('KEY')).trim();
    return `${[...mods, key].filter(Boolean).join(' ')}\n`;
  };

  gen.forBlock['ducky_attackmode'] = function (block) {
    return `ATTACKMODE ${block.getFieldValue('MODE')}\n`;
  };

  gen.forBlock['ducky_raw'] = function (block) {
    return `${q(block.getFieldValue('TEXT'))}\n`;
  };

  gen.forBlock['ducky_raw_value'] = function (block) {
    return [q(block.getFieldValue('TEXT')), 0];
  };

  // ---- Built-in Blockly blocks mapped to DuckyScript 3.0 control flow ----

  gen.forBlock['variables_set'] = function (block) {
    const varName = block.getField('VAR').getText();
    const value = gen.valueToCode(block, 'VALUE', 0) || '0';
    return `VAR $${varName} = ${value}\n`;
  };

  gen.forBlock['variables_get'] = function (block) {
    const varName = block.getField('VAR').getText();
    return [`$${varName}`, 0];
  };

  gen.forBlock['math_number'] = function (block) {
    return [String(block.getFieldValue('NUM')), 0];
  };

  gen.forBlock['text'] = function (block) {
    return [`"${q(block.getFieldValue('TEXT'))}"`, 0];
  };

  const ARITH_OPS = { ADD: '+', MINUS: '-', MULTIPLY: '*', DIVIDE: '/', POWER: '^' };
  gen.forBlock['math_arithmetic'] = function (block) {
    const op = ARITH_OPS[block.getFieldValue('OP')] || '+';
    const a = gen.valueToCode(block, 'A', 0) || '0';
    const b = gen.valueToCode(block, 'B', 0) || '0';
    return [`(${a} ${op} ${b})`, 0];
  };

  const COMPARE_OPS = { EQ: '==', NEQ: '!=', LT: '<', LTE: '<=', GT: '>', GTE: '>=' };
  gen.forBlock['logic_compare'] = function (block) {
    const op = COMPARE_OPS[block.getFieldValue('OP')] || '==';
    const a = gen.valueToCode(block, 'A', 0) || '0';
    const b = gen.valueToCode(block, 'B', 0) || '0';
    return [`(${a} ${op} ${b})`, 0];
  };

  gen.forBlock['logic_operation'] = function (block) {
    const op = block.getFieldValue('OP') === 'AND' ? '&&' : '||';
    const a = gen.valueToCode(block, 'A', 0) || 'true';
    const b = gen.valueToCode(block, 'B', 0) || 'true';
    return [`(${a} ${op} ${b})`, 0];
  };

  gen.forBlock['logic_negate'] = function (block) {
    const a = gen.valueToCode(block, 'BOOL', 0) || 'true';
    return [`!(${a})`, 0];
  };

  gen.forBlock['logic_boolean'] = function (block) {
    return [block.getFieldValue('BOOL') === 'TRUE' ? 'true' : 'false', 0];
  };

  gen.forBlock['controls_if'] = function (block) {
    let code = '';
    let n = 0;
    do {
      const cond = gen.valueToCode(block, 'IF' + n, 0) || 'true';
      const branch = gen.statementToCode(block, 'DO' + n);
      code += `${n === 0 ? 'IF' : 'ELSE IF'} (${cond}) THEN\n${branch}`;
      n++;
    } while (block.getInput('IF' + n));
    if (block.getInput('ELSE')) {
      code += `ELSE\n${gen.statementToCode(block, 'ELSE')}`;
    }
    code += 'END_IF\n';
    return code;
  };

  gen.forBlock['controls_whileUntil'] = function (block) {
    const until = block.getFieldValue('MODE') === 'UNTIL';
    let cond = gen.valueToCode(block, 'BOOL', 0) || 'true';
    if (until) cond = `!(${cond})`;
    const branch = gen.statementToCode(block, 'DO');
    return `WHILE (${cond})\n${branch}END_WHILE\n`;
  };

  // DuckyScript's real REPEAT command only repeats the single previous line,
  // so a repeat-with-body block is transpiled into a counter-based WHILE loop
  // to stay compatible with actual device firmware.
  gen.forBlock['controls_repeat_ext'] = function (block) {
    const times = gen.valueToCode(block, 'TIMES', 0) || '0';
    const branch = gen.statementToCode(block, 'DO');
    const i = `rep_${block.id.replace(/[^a-zA-Z0-9]/g, '')}`;
    return `VAR $${i} = 0\nWHILE ($${i} < ${times})\n${branch}  $${i} = $${i} + 1\nEND_WHILE\n`;
  };

  gen.forBlock['procedures_defnoreturn'] = function (block) {
    const name = block.getFieldValue('NAME');
    const branch = gen.statementToCode(block, 'STACK');
    return `FUNCTION ${name}()\n${branch}END_FUNCTION\n`;
  };

  gen.forBlock['procedures_callnoreturn'] = function (block) {
    const name = block.getFieldValue('NAME');
    return `${name}()\n`;
  };

  return gen;
}

window.DuckyGenerator = { createGenerator };
})();
