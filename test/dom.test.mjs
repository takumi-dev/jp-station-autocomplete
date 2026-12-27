
import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../dist/index.js';

// A minimal document for exercising the widget's public event handlers in Node.
function fixture() {
  const doc = {createElement: element, createDocumentFragment: element};
  function element() {
    const attributes = new Map();
    return {
      ownerDocument: doc, value: '', children: [],
      setAttribute(key, value) { attributes.set(key, value); },
      getAttribute(key) { return attributes.get(key); },
      removeAttribute(key) { attributes.delete(key); },
      replaceChildren() { this.children = []; },
      append(...nodes) { this.children.push(...nodes); },
      addEventListener(key, fn) { this['on' + key] = fn; },
      remove() {},
    };
  }
  return element();
}

function mount() {
  const host = fixture(), selected = [];
  const {input} = api.mountAutocomplete(host, {
    source:[{id:'a',name:'立川',kana:'たちかわ',prefecture:'東京都',lines:[]}],
    onSelect:s=>selected.push(s.id),
  });
  const list = host.children[0].children[1];
  return {input,list,selected};
}
test('committing an IME composition is separate from choosing a suggestion', () => {
  const {input,list,selected} = mount();
  input.oncompositionstart();
  input.value='ﾀﾁｶﾜ';
  input.oninput({isComposing:true});
  input.onkeydown({key:'Enter',isComposing:true});
  assert.equal(list.hidden,true);
  input.oncompositionend();
  assert.equal(list.children.length,1);
  input.onkeydown({key:'ArrowDown',preventDefault(){}});
  input.onkeydown({key:'Enter',keyCode:229});
  assert.deepEqual(selected,[]);
  input.onkeydown({key:'Enter',preventDefault(){}});
  assert.deepEqual(selected,['a']);
  assert.equal(input.value,'立川');
  assert.equal(input.getAttribute('aria-expanded'),'false');
});
test('late events and stale taps cannot reopen or select an obsolete result', () => {
  const {input,list,selected} = mount();
  input.value='た';
  input.oninput({isComposing:true});
  assert.equal(list.hidden,true);
  input.oninput({});
  const stale = list.children[0];
  input.oncompositionstart();
  input.onblur();
  input.oncompositionend();
  assert.equal(list.hidden,true);
  input.oninput({});
  stale.onclick();
  assert.deepEqual(selected,[]);
  list.children[0].onclick();
  assert.deepEqual(selected,['a']);
});
