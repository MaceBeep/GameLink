import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

Object.assign(global, { TextEncoder, TextDecoder });

// jsdom has no layout or scrolling.
window.scrollTo = jest.fn();
window.HTMLElement.prototype.scrollIntoView = jest.fn();

// jsdom has no IntersectionObserver (used by scroll-in animations); treat everything as visible.
class MockIntersectionObserver {
  constructor(callback) { this.callback = callback; }
  observe(target) { this.callback([{ isIntersecting: true, intersectionRatio: 1, target }], this); }
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
window.IntersectionObserver = MockIntersectionObserver;
global.IntersectionObserver = MockIntersectionObserver;
