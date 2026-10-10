const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, 'index.html should contain the application script');
const appScript = scriptMatch[1];

class MockClassList {
  constructor() {
    this.classes = new Set();
  }

  add(className) {
    this.classes.add(className);
  }

  remove(className) {
    this.classes.delete(className);
  }

  contains(className) {
    return this.classes.has(className);
  }
}

class MockElement {
  constructor(id = '') {
    this.id = id;
    this.value = '';
    this.textContent = '';
    this.innerHTML = '';
    this.style = {};
    this.classList = new MockClassList();
    this.listeners = {};
    this.files = [];
  }

  addEventListener(event, callback) {
    this.listeners[event] = callback;
  }
}

function createApp() {
  const elements = new Map();
  const getElementById = id => {
    if (!elements.has(id)) elements.set(id, new MockElement(id));
    return elements.get(id);
  };
  const pages = ['home', 'upload', 'login', 'signup'].map(id => getElementById(`page-${id}`));
  const filterButtons = Array.from({ length: 7 }, () => new MockElement());
  const document = {
    getElementById,
    querySelectorAll(selector) {
      if (selector === '.page') return pages;
      if (selector === '.filter-btn') return filterButtons;
      return [];
    }
  };
  const context = vm.createContext({
    document,
    window: { scrollTo() {} },
    setTimeout() {},
    confirm() { return false; },
    URL: { createObjectURL() { return 'blob:test-image'; } }
  });

  vm.runInContext(appScript, context);
  return { context, getElementById, filterButtons };
}

test('renders the sample listings on the home page', () => {
  const { getElementById } = createApp();
  const grid = getElementById('listings-grid').innerHTML;

  assert.equal((grid.match(/class="card"/g) || []).length, 8);
  assert.match(grid, /Floral Summer Dress/);
  assert.match(grid, /Ankle Boots \(brown\)/);
  assert.match(grid, /Sold Out/);
});

test('filters listings by category', () => {
  const { context, getElementById, filterButtons } = createApp();

  context.filterItems('tops', filterButtons[0]);

  const grid = getElementById('listings-grid').innerHTML;
  assert.match(grid, /White Linen Shirt/);
  assert.match(grid, /Oversized Hoodie/);
  assert.doesNotMatch(grid, /Floral Summer Dress/);
  assert.equal(filterButtons[0].classList.contains('active'), true);
});

test('accepts demo credentials and logs the user out', () => {
  const { context, getElementById } = createApp();
  getElementById('login-email').value = 'DEMO@REWEAR.COM';
  getElementById('login-password').value = 'demo123';

  context.doLogin();

  assert.equal(vm.runInContext('currentUser.name', context), 'Demo User');
  assert.equal(getElementById('btn-logout').style.display, '');
  assert.equal(getElementById('page-home').classList.contains('active'), true);

  context.logout();

  assert.equal(vm.runInContext('currentUser', context), null);
  assert.equal(getElementById('btn-login').style.display, '');
  assert.equal(getElementById('btn-logout').style.display, 'none');
});

test('rejects invalid login credentials', () => {
  const { context, getElementById } = createApp();
  getElementById('login-email').value = 'demo@rewear.com';
  getElementById('login-password').value = 'wrong-password';

  context.doLogin();

  assert.equal(vm.runInContext('currentUser', context), null);
  assert.equal(getElementById('login-error').style.display, 'block');
});

test('signs up a new user and rejects duplicate email addresses', () => {
  const { context, getElementById } = createApp();
  getElementById('signup-name').value = 'New User';
  getElementById('signup-email').value = 'new@example.com';
  getElementById('signup-password').value = 'secret1';

  context.doSignup();

  assert.equal(vm.runInContext('currentUser.email', context), 'new@example.com');
  assert.equal(vm.runInContext('users.length', context), 2);

  context.logout();
  getElementById('signup-email').value = 'NEW@example.com';
  context.doSignup();

  assert.equal(vm.runInContext('users.length', context), 2);
  assert.equal(getElementById('signup-error').style.display, 'block');
});
