import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CircularBuffer } from '../src/index.js';

test('constructor rejects invalid capacity', () => {
  assert.throws(() => new CircularBuffer(0), RangeError);
  assert.throws(() => new CircularBuffer(-1), RangeError);
  assert.throws(() => new CircularBuffer(1.5), RangeError);
  assert.throws(() => new CircularBuffer('3'), RangeError);
});

test('starts empty', () => {
  const buffer = new CircularBuffer(3);
  assert.equal(buffer.capacity, 3);
  assert.equal(buffer.size, 0);
  assert.equal(buffer.isEmpty, true);
  assert.equal(buffer.isFull, false);
  assert.deepEqual(buffer.toArray(), []);
  assert.equal(buffer.peek(), undefined);
  assert.equal(buffer.peekLast(), undefined);
  assert.equal(buffer.shift(), undefined);
});

test('push and shift preserve FIFO order', () => {
  const buffer = new CircularBuffer(3);
  assert.equal(buffer.push('a'), undefined);
  assert.equal(buffer.push('b'), undefined);
  assert.equal(buffer.push('c'), undefined);
  assert.equal(buffer.size, 3);
  assert.equal(buffer.isFull, true);
  assert.deepEqual(buffer.toArray(), ['a', 'b', 'c']);
  assert.equal(buffer.shift(), 'a');
  assert.equal(buffer.shift(), 'b');
  assert.equal(buffer.shift(), 'c');
  assert.equal(buffer.shift(), undefined);
  assert.equal(buffer.isEmpty, true);
});

test('push drops the oldest item when full and returns it', () => {
  const buffer = new CircularBuffer(2);
  buffer.push(1);
  buffer.push(2);
  assert.equal(buffer.push(3), 1);
  assert.deepEqual(buffer.toArray(), [2, 3]);
  assert.equal(buffer.push(4), 2);
  assert.deepEqual(buffer.toArray(), [3, 4]);
});

test('peek and peekLast do not remove items', () => {
  const buffer = new CircularBuffer(3);
  buffer.push('x');
  buffer.push('y');
  assert.equal(buffer.peek(), 'x');
  assert.equal(buffer.peekLast(), 'y');
  assert.equal(buffer.size, 2);
  assert.deepEqual(buffer.toArray(), ['x', 'y']);
});

test('get returns items by logical index and undefined out of range', () => {
  const buffer = new CircularBuffer(4);
  buffer.push('a');
  buffer.push('b');
  buffer.push('c');
  assert.equal(buffer.get(0), 'a');
  assert.equal(buffer.get(1), 'b');
  assert.equal(buffer.get(2), 'c');
  assert.equal(buffer.get(3), undefined);
  assert.equal(buffer.get(-1), undefined);
  assert.equal(buffer.get(1.5), undefined);
});

test('wrapping works across many pushes', () => {
  const buffer = new CircularBuffer(3);
  for (let i = 0; i < 10; i += 1) {
    buffer.push(i);
  }
  assert.deepEqual(buffer.toArray(), [7, 8, 9]);
  assert.equal(buffer.shift(), 7);
  assert.equal(buffer.shift(), 8);
  assert.equal(buffer.shift(), 9);
  assert.equal(buffer.isEmpty, true);
});

test('clear resets the buffer', () => {
  const buffer = new CircularBuffer(2);
  buffer.push('a');
  buffer.push('b');
  buffer.clear();
  assert.equal(buffer.size, 0);
  assert.equal(buffer.isEmpty, true);
  assert.equal(buffer.isFull, false);
  assert.deepEqual(buffer.toArray(), []);
  buffer.push('c');
  assert.deepEqual(buffer.toArray(), ['c']);
});

test('iterator yields items oldest to newest', () => {
  const buffer = new CircularBuffer(3);
  buffer.push(1);
  buffer.push(2);
  buffer.push(3);
  assert.deepEqual([...buffer], [1, 2, 3]);
});

test('iterator snapshot is not affected by later mutation', () => {
  const buffer = new CircularBuffer(3);
  buffer.push('a');
  buffer.push('b');
  const iterator = buffer[Symbol.iterator]();
  assert.equal(iterator.next().value, 'a');
  buffer.push('c');
  assert.equal(iterator.next().value, 'b');
  assert.equal(iterator.next().done, true);
});

test('capacity one behaves correctly', () => {
  const buffer = new CircularBuffer(1);
  assert.equal(buffer.push(1), undefined);
  assert.equal(buffer.isFull, true);
  assert.equal(buffer.push(2), 1);
  assert.deepEqual(buffer.toArray(), [2]);
  assert.equal(buffer.shift(), 2);
  assert.equal(buffer.isEmpty, true);
});

test('toArray returns a new array each time', () => {
  const buffer = new CircularBuffer(2);
  buffer.push('a');
  const first = buffer.toArray();
  first.push('mutated');
  assert.deepEqual(buffer.toArray(), ['a']);
});
