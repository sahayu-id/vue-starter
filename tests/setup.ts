import { afterEach, vi } from 'vitest'

// jsdom does not implement scrolling. Vue Router calls window.scrollTo for
// scrollBehavior, so provide a no-op implementation for component tests.
vi.stubGlobal('scrollTo', vi.fn())

// Recent jsdom versions expose no Web Storage for opaque origins, and Node's
// experimental localStorage requires a backing file. Install a small in-memory
// implementation so theme persistence can be exercised deterministically.
class MemoryStorage implements Storage {
  #items = new Map<string, string>()

  get length(): number {
    return this.#items.size
  }

  clear(): void {
    this.#items.clear()
  }

  getItem(key: string): string | null {
    return this.#items.get(key) ?? null
  }

  key(index: number): string | null {
    return Array.from(this.#items.keys())[index] ?? null
  }

  removeItem(key: string): void {
    this.#items.delete(key)
  }

  setItem(key: string, value: string): void {
    this.#items.set(key, String(value))
  }
}

const storage = new MemoryStorage()
Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
Object.defineProperty(window, 'localStorage', { value: storage, configurable: true })

if (!('ResizeObserver' in globalThis)) {
  class ResizeObserverStub {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }

  vi.stubGlobal('ResizeObserver', ResizeObserverStub)
}

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = vi.fn<() => void>()
}

if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false
}

if (!Element.prototype.setPointerCapture) {
  Element.prototype.setPointerCapture = () => {}
}

if (!Element.prototype.releasePointerCapture) {
  Element.prototype.releasePointerCapture = () => {}
}

afterEach(() => {
  document.documentElement.classList.remove('dark')
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  localStorage.clear()
})
