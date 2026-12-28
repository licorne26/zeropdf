import assert from "node:assert/strict";
import test from "node:test";
import {
  resolveTheme,
  getStoredTheme,
  saveStoredTheme,
  applyThemeToElement,
  THEME_STORAGE_KEY,
  FALLBACK_THEME_STORAGE_KEY,
} from "../src/lib/theme.ts";

function setupMockEnv(initialStorage: Record<string, string> = {}) {
  const store = { ...initialStorage };
  const classListSet = new Set<string>();

  const classList = {
    add: (...classes: string[]) => classes.forEach((c) => classListSet.add(c)),
    remove: (...classes: string[]) => classes.forEach((c) => classListSet.delete(c)),
    contains: (c: string) => classListSet.has(c),
  };

  const style: Record<string, string> = {};
  const metaAttrs: Record<string, string> = {};

  const localStorage = {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, val: string) => {
      store[key] = val;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      for (const k in store) delete store[k];
    },
  };

  const element = {
    classList,
    style,
  } as unknown as HTMLElement;

  const querySelector = (sel: string) => {
    if (sel === 'meta[name="theme-color"]') {
      return {
        setAttribute: (name: string, val: string) => {
          metaAttrs[name] = val;
        },
        getAttribute: (name: string) => metaAttrs[name],
      };
    }
    return null;
  };

  const globalScope = globalThis as unknown as {
    window: unknown;
    document: unknown;
    localStorage: unknown;
  };

  const prevWindow = globalScope.window;
  const prevDocument = globalScope.document;
  const prevLocalStorage = globalScope.localStorage;

  globalScope.window = {};
  globalScope.document = { querySelector } as unknown as Document;
  globalScope.localStorage = localStorage;

  return {
    store,
    element,
    classList,
    style,
    metaAttrs,
    cleanup: () => {
      globalScope.window = prevWindow;
      globalScope.document = prevDocument;
      globalScope.localStorage = prevLocalStorage;
    },
  };
}

test("resolveTheme: resolves dark and light explicitly regardless of system preference", () => {
  assert.equal(resolveTheme("dark", false), "dark");
  assert.equal(resolveTheme("dark", true), "dark");
  assert.equal(resolveTheme("light", false), "light");
  assert.equal(resolveTheme("light", true), "light");
});

test("resolveTheme: resolves system mode based on system preference", () => {
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");
});

test("getStoredTheme: returns default theme when nothing stored", () => {
  const env = setupMockEnv({});
  try {
    assert.equal(getStoredTheme(THEME_STORAGE_KEY, "system"), "system");
    assert.equal(getStoredTheme(THEME_STORAGE_KEY, "dark"), "dark");
  } finally {
    env.cleanup();
  }
});

test("getStoredTheme: returns valid stored theme", () => {
  const env = setupMockEnv({ [THEME_STORAGE_KEY]: "dark" });
  try {
    assert.equal(getStoredTheme(THEME_STORAGE_KEY, "system"), "dark");
  } finally {
    env.cleanup();
  }
});

test("getStoredTheme: falls back to vite-ui-theme if primary key is not set", () => {
  const env = setupMockEnv({ [FALLBACK_THEME_STORAGE_KEY]: "light" });
  try {
    assert.equal(getStoredTheme(THEME_STORAGE_KEY, "system"), "light");
  } finally {
    env.cleanup();
  }
});

test("getStoredTheme: ignores invalid stored values and returns default", () => {
  const env = setupMockEnv({ [THEME_STORAGE_KEY]: "invalid-theme" });
  try {
    assert.equal(getStoredTheme(THEME_STORAGE_KEY, "system"), "system");
  } finally {
    env.cleanup();
  }
});

test("saveStoredTheme: writes theme to localStorage", () => {
  const env = setupMockEnv({});
  try {
    saveStoredTheme("dark", THEME_STORAGE_KEY);
    assert.equal(env.store[THEME_STORAGE_KEY], "dark");

    saveStoredTheme("light", THEME_STORAGE_KEY);
    assert.equal(env.store[THEME_STORAGE_KEY], "light");
  } finally {
    env.cleanup();
  }
});

test("applyThemeToElement: applies dark mode classes, colorScheme, and meta color", () => {
  const env = setupMockEnv({});
  try {
    applyThemeToElement("dark", env.element);
    assert.equal(env.classList.contains("dark"), true);
    assert.equal(env.classList.contains("light"), false);
    assert.equal(env.style.colorScheme, "dark");
    assert.equal(env.metaAttrs["content"], "#171717");
  } finally {
    env.cleanup();
  }
});

test("applyThemeToElement: applies light mode classes, colorScheme, and meta color", () => {
  const env = setupMockEnv({});
  try {
    // Start with dark
    applyThemeToElement("dark", env.element);
    assert.equal(env.classList.contains("dark"), true);

    // Switch to light
    applyThemeToElement("light", env.element);
    assert.equal(env.classList.contains("light"), true);
    assert.equal(env.classList.contains("dark"), false);
    assert.equal(env.style.colorScheme, "light");
    assert.equal(env.metaAttrs["content"], "#ffffff");
  } finally {
    env.cleanup();
  }
});
