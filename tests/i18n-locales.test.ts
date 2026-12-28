import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

type TranslationTree = Record<string, unknown>;

const localesDirectory = new URL('../src/i18n/locales/', import.meta.url);

function flattenKeys(tree: TranslationTree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return flattenKeys(value as TranslationTree, path);
    }
    return [path];
  });
}

async function readLocale(fileName: string): Promise<TranslationTree> {
  const contents = await readFile(new URL(fileName, localesDirectory), 'utf8');
  return JSON.parse(contents) as TranslationTree;
}

test('all locales contain exactly the English translation keys', async () => {
  const files = (await readdir(localesDirectory)).filter((file) => file.endsWith('.json'));
  const englishKeys = flattenKeys(await readLocale('en.json')).sort();

  for (const file of files) {
    const localeKeys = flattenKeys(await readLocale(file)).sort();
    assert.deepEqual(localeKeys, englishKeys, `${file} is out of sync with en.json`);
  }
});
