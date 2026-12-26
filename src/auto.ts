import {
  dictionary,
  normalizeName,
  validEntries,
  type DictionaryOptions,
} from './search.js';
import {
  includesStation,
  type Station,
  type StationFilter,
} from './stations.js';
import { count } from './geo.js';
export interface SuggestOptions extends StationFilter {
  limit?: number;
  contains?: boolean;
  boost?: (s: Station) => number;
}
export function createSuggester(config: DictionaryOptions = {}) {
  const d = dictionary(config);
  return (text: string, options: SuggestOptions = {}): Station[] => {
    const limit = count(options.limit ?? 10),
      literal = normalizeName(
        text
          .normalize('NFKC')
          .trim()
          .replace(/\s+station$/i, ''),
      ),
      q = literal.replace(/駅$/, '');
    if (!q) return [];
    const results: { s: Station; score: number }[] = [];
    for (const { s, names } of d) {
      let score = 0;
      for (const n of names)
        score = Math.max(
          score,
          n === literal && literal !== q
            ? 310
            : n === q
              ? 300
              : n.startsWith(q)
                ? 200
                : options.contains && n.includes(q)
                  ? 100
                  : 0,
        );
      if (score && includesStation(s, options))
        results.push({
          s,
          score: score - s.name.length + (options.boost?.(s) ?? 0),
        });
    }
    // Only interpret operator or line qualifiers if ordinary typing found no match.
    if (!results.length) {
      for (const s of validEntries(q, d, options))
        results.push({
          s,
          score: 300 - s.name.length + (options.boost?.(s) ?? 0),
        });
    }
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.s);
  };
}
let defaultSuggest: ReturnType<typeof createSuggester> | undefined;
export function suggestStations(text: string, options?: SuggestOptions) {
  return (defaultSuggest ??= createSuggester())(text, options);
}
let uid = 0;
export function mountAutocomplete(
  host: HTMLElement,
  options: SuggestOptions &
    DictionaryOptions & {
      onSelect: (s: Station) => void;
      label?: string;
      format?: (s: Station) => string;
    },
) {
  const suggest = createSuggester(options);
  const doc = host.ownerDocument,
    input = doc.createElement('input'),
    list = doc.createElement('ul'),
    root = doc.createElement('div');
  list.id = 'station-suggestions-' + ++uid;
  list.setAttribute('role', 'listbox');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-label', options.label ?? '駅名');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', list.id);
  input.autocomplete = 'off';
  root.append(input, list);
  host.append(root);
  let composing = false,
    items: Station[] = [],
    active = -1;
  function close() {
    list.hidden = true;
    items = [];
    active = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    list.replaceChildren();
  }
  function choose(i: number) {
    const s = items[i];
    if (s) {
      input.value = s.name;
      close();
      options.onSelect(s);
    }
  }
  function update() {
    close();
    items = suggest(input.value, options);
    list.hidden = !items.length;
    input.setAttribute('aria-expanded', String(!list.hidden));
    items.forEach((s, i) => {
      const li = doc.createElement('li');
      li.id = list.id + '-' + i;
      li.setAttribute('role', 'option');
      li.textContent =
        options.format?.(s) ??
        s.name + '（' + s.prefecture + '・' + s.lines[0]?.name + '）';
      li.onmousedown = (e) => e.preventDefault();
      li.onclick = () => {
        if (list.children[i] === li) choose(i);
      };
      list.append(li);
    });
  }
  input.oninput = (event) => {
    if (!composing && !(event as InputEvent).isComposing) update();
  };
  input.addEventListener('compositionstart', () => {
    composing = true;
    close();
  });
  input.addEventListener('compositionend', () => {
    if (!composing) return;
    composing = false;
    update();
  });
  input.onblur = () => {
    composing = false;
    close();
  };
  input.onkeydown = (e) => {
    // Some IMEs send the commit key after compositionend with keyCode 229.
    if (composing || e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      choose(active);
      return;
    }
    if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    if (!items.length) update();
    if (!items.length) return;
    e.preventDefault();
    active =
      e.key === 'ArrowDown'
        ? (active + 1) % items.length
        : active <= 0
          ? items.length - 1
          : active - 1;
    Array.from(list.children).forEach((li, i) =>
      li.setAttribute('aria-selected', String(i === active)),
    );
    input.setAttribute('aria-activedescendant', list.children[active].id);
    list.children[active].scrollIntoView?.({ block: 'nearest' });
  };
  close();
  return {
    input,
    close,
    destroy() {
      close();
      root.remove();
    },
  };
}
