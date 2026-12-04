# circular-buffer-utils

A fixed-size ring buffer that drops the oldest item when it reaches capacity.

```js
import { CircularBuffer } from './src/index.js';

const buffer = new CircularBuffer(3);
buffer.push('a');
buffer.push('b');
buffer.push('c');
buffer.push('d'); // returns 'a', the dropped item

console.log(buffer.toArray()); // ['b', 'c', 'd']
console.log(buffer.peek());    // 'b'
console.log(buffer.peekLast()); // 'd'
console.log(buffer.shift());   // 'b'
console.log(buffer.size);      // 2
```

## Why this exists

Most queue wrappers grow without bound. When you are keeping the last N log
lines, samples, or events, that is the wrong default: memory grows with the
stream, not with the window you actually care about. This library makes the
window the only thing that exists. The trade-off is that a push can silently
lose data, so `push` returns the value it discarded (or `undefined` if nothing
was discarded). Callers that care can inspect that return value instead of
losing the information.

## The awkward edge

When the buffer is full, `push` overwrites the oldest item and returns it. If
the oldest item was itself `undefined`, the return value is `undefined` and is
indistinguishable from "nothing was dropped". This is deliberate: the buffer
does not wrap values in a result object, so `undefined` is a legal stored
value. If you need to distinguish the two cases, check `buffer.isFull` before
pushing, or store a sentinel object instead of `undefined`.

## API

### `new CircularBuffer(capacity)`

Creates a buffer that holds at most `capacity` items. Throws `RangeError` if
`capacity` is not a positive integer.

### Properties

- `capacity` — the fixed maximum size.
- `size` — the number of items currently stored.
- `isEmpty` — `true` when `size` is `0`.
- `isFull` — `true` when `size` equals `capacity`.

### Methods

- `push(value)` — appends a value. If full, drops and returns the oldest
  value; otherwise returns `undefined`.
- `shift()` — removes and returns the oldest value, or `undefined` if empty.
- `peek()` — returns the oldest value without removing it, or `undefined`.
- `peekLast()` — returns the newest value without removing it, or `undefined`.
- `get(index)` — returns the value at logical index `index` (0 is oldest),
  or `undefined` if out of range.
- `toArray()` — returns a new array of the values from oldest to newest.
- `clear()` — removes all values.
- `[Symbol.iterator]()` — iterates values from oldest to newest. The iterator
  is a snapshot of the buffer at the time it was created.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.

