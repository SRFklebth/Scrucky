// Custom DuckyScript-specific Blockly block definitions.
// Generic logic/math/loop/variable/procedure blocks use Blockly's built-ins
// (controls_if, controls_whileUntil, controls_repeat_ext, variables_*,
// math_*, logic_*, procedures_*) — only Ducky-specific statements are custom.

(() => {
const SPECIAL_KEYS = [
  ['ENTER', 'ENTER'], ['TAB', 'TAB'], ['ESCAPE', 'ESCAPE'], ['SPACE', 'SPACE'],
  ['BACKSPACE', 'BACKSPACE'], ['DELETE', 'DELETE'], ['HOME', 'HOME'], ['END', 'END'],
  ['INSERT', 'INSERT'], ['PAGEUP', 'PAGEUP'], ['PAGEDOWN', 'PAGEDOWN'],
  ['UPARROW', 'UPARROW'], ['DOWNARROW', 'DOWNARROW'], ['LEFTARROW', 'LEFTARROW'],
  ['RIGHTARROW', 'RIGHTARROW'], ['CAPSLOCK', 'CAPSLOCK'], ['NUMLOCK', 'NUMLOCK'],
  ['SCROLLLOCK', 'SCROLLLOCK'], ['PRINTSCREEN', 'PRINTSCREEN'], ['BREAK', 'BREAK'],
  ['PAUSE', 'PAUSE'], ['APP/MENU', 'APP'],
  ['F1', 'F1'], ['F2', 'F2'], ['F3', 'F3'], ['F4', 'F4'], ['F5', 'F5'], ['F6', 'F6'],
  ['F7', 'F7'], ['F8', 'F8'], ['F9', 'F9'], ['F10', 'F10'], ['F11', 'F11'], ['F12', 'F12'],
];

function defineBlocks(Blockly) {
  Blockly.defineBlocksWithJsonArray([
    {
      type: 'ducky_start',
      message0: '🦆 Ducky Script start',
      nextStatement: null,
      colour: 200,
      tooltip: 'Top of the script. Blocks below run in order.',
      deletable: false,
    },
    {
      type: 'ducky_rem',
      message0: 'REM (comment) %1',
      args0: [{ type: 'field_input', name: 'TEXT', text: 'comment' }],
      previousStatement: null,
      nextStatement: null,
      colour: 65,
      tooltip: 'A comment. Ignored by the device.',
    },
    {
      type: 'ducky_string',
      message0: 'type text %1',
      args0: [{ type: 'field_input', name: 'TEXT', text: 'Hello world' }],
      previousStatement: null,
      nextStatement: null,
      colour: 160,
      tooltip: 'STRING — types the given text.',
    },
    {
      type: 'ducky_stringln',
      message0: 'type text + ENTER %1',
      args0: [{ type: 'field_input', name: 'TEXT', text: 'Hello world' }],
      previousStatement: null,
      nextStatement: null,
      colour: 160,
      tooltip: 'STRINGLN — types the given text followed by Enter.',
    },
    {
      type: 'ducky_string_delay',
      message0: 'type text %1 with %2 ms between characters',
      args0: [
        { type: 'field_input', name: 'TEXT', text: 'Hello world' },
        { type: 'field_number', name: 'MS', value: 50, min: 0 },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 160,
      tooltip: 'STRING_DELAY — types text with a delay between each character.',
    },
    {
      type: 'ducky_delay',
      message0: 'wait %1 ms',
      args0: [{ type: 'field_number', name: 'MS', value: 500, min: 0 }],
      previousStatement: null,
      nextStatement: null,
      colour: 210,
      tooltip: 'DELAY — pause for the given number of milliseconds.',
    },
    {
      type: 'ducky_default_delay',
      message0: 'set default delay between commands to %1 ms',
      args0: [{ type: 'field_number', name: 'MS', value: 0, min: 0 }],
      previousStatement: null,
      nextStatement: null,
      colour: 210,
      tooltip: 'DEFAULT_DELAY — delay applied after every subsequent command.',
    },
    {
      type: 'ducky_key_single',
      message0: 'press key %1',
      args0: [{ type: 'field_dropdown', name: 'KEY', options: SPECIAL_KEYS }],
      previousStatement: null,
      nextStatement: null,
      colour: 290,
      tooltip: 'Press a single special key.',
    },
    {
      type: 'ducky_key_combo',
      message0: 'press %1 %2 %3 %4 + key %5',
      args0: [
        { type: 'field_checkbox', name: 'GUI', checked: false },
        { type: 'field_checkbox', name: 'CTRL', checked: false },
        { type: 'field_checkbox', name: 'ALT', checked: false },
        { type: 'field_checkbox', name: 'SHIFT', checked: false },
        { type: 'field_input', name: 'KEY', text: 'r' },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: 290,
      tooltip: 'Hold GUI/CTRL/ALT/SHIFT (checked ones) and press a key. Key may be a letter, digit, or special name like ENTER/F4/DELETE.',
    },
    {
      type: 'ducky_attackmode',
      message0: 'ATTACKMODE %1',
      args0: [{
        type: 'field_dropdown',
        name: 'MODE',
        options: [
          ['HID', 'HID'],
          ['STORAGE', 'STORAGE'],
          ['HID STORAGE', 'HID STORAGE'],
          ['OFF', 'OFF'],
        ],
      }],
      previousStatement: null,
      nextStatement: null,
      colour: 20,
      tooltip: 'ATTACKMODE — device mode select (USB Army Knife / O.MG compatible boards).',
    },
    {
      type: 'ducky_raw_value',
      message0: 'expr %1',
      args0: [{ type: 'field_input', name: 'TEXT', text: '$x' }],
      output: null,
      colour: 0,
      tooltip: 'Emits the exact text verbatim as an expression. Escape hatch for conditions/values not modeled with math or logic blocks.',
    },
    {
      type: 'ducky_raw',
      message0: 'raw command %1',
      args0: [{ type: 'field_input', name: 'TEXT', text: 'LED R 255' }],
      previousStatement: null,
      nextStatement: null,
      colour: 0,
      tooltip: 'Emits the exact text verbatim as a line of DuckyScript. Escape hatch for commands not otherwise modeled (LED, WIFI, BLE, DEFINE, ...).',
    },
  ]);
}

window.DuckyBlocks = { defineBlocks, SPECIAL_KEYS };
})();
