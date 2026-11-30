export class CircularBuffer {
  /**
   * Creates a ring buffer with a fixed capacity.
   *
   * The capacity must be a positive integer. Once the buffer is full,
   * pushing a new value discards the oldest value. This is the defining
   * behaviour of a ring buffer and avoids unbounded memory growth.
   *
   * @param {number} capacity Maximum number of items the buffer can hold.
   */
  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new RangeError('capacity must be a positive integer');
    }
    this._capacity = capacity;
    this._items = new Array(capacity);
    this._head = 0;
    this._size = 0;
  }

  /**
   * The maximum number of items the buffer can hold.
   * @returns {number}
   */
  get capacity() {
    return this._capacity;
  }

  /**
   * The number of items currently in the buffer.
   * @returns {number}
   */
  get size() {
    return this._size;
  }

  /**
   * Whether the buffer contains no items.
   * @returns {boolean}
   */
  get isEmpty() {
    return this._size === 0;
  }

  /**
   * Whether the buffer is at capacity.
   * @returns {boolean}
   */
  get isFull() {
    return this._size === this._capacity;
  }

  /**
   * Adds an item to the buffer. If the buffer is full, the oldest item is
   * dropped to make room. Returns the item that was dropped, or undefined
   * if no item was dropped.
   *
   * @param {*} value
   * @returns {*} The dropped item, or undefined.
   */
  push(value) {
    let dropped;
    if (this._size === this._capacity) {
      dropped = this._items[this._head];
    } else {
      this._size += 1;
    }
    this._items[this._head] = value;
    this._head = (this._head + 1) % this._capacity;
    return dropped;
  }

  /**
   * Removes and returns the oldest item in the buffer.
   * Returns undefined if the buffer is empty.
   *
   * @returns {*}
   */
  shift() {
    if (this._size === 0) {
      return undefined;
    }
    const tail = (this._head - this._size + this._capacity) % this._capacity;
    const value = this._items[tail];
    this._items[tail] = undefined;
    this._size -= 1;
    return value;
  }

  /**
   * Returns the oldest item without removing it, or undefined if empty.
   * @returns {*}
   */
  peek() {
    if (this._size === 0) {
      return undefined;
    }
    const tail = (this._head - this._size + this._capacity) % this._capacity;
    return this._items[tail];
  }

  /**
   * Returns the newest item without removing it, or undefined if empty.
   * @returns {*}
   */
  peekLast() {
    if (this._size === 0) {
      return undefined;
    }
    const index = (this._head - 1 + this._capacity) % this._capacity;
    return this._items[index];
  }

  /**
   * Returns the item at the given logical index, where 0 is the oldest item.
   * Returns undefined if the index is out of range.
   *
   * @param {number} index
   * @returns {*}
   */
  get(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this._size) {
      return undefined;
    }
    const physical = (this._head - this._size + index + this._capacity) % this._capacity;
    return this._items[physical];
  }

  /**
   * Returns a shallow copy of the items in order from oldest to newest.
   * @returns {Array}
   */
  toArray() {
    const result = new Array(this._size);
    for (let i = 0; i < this._size; i += 1) {
      result[i] = this.get(i);
    }
    return result;
  }

  /**
   * Removes all items from the buffer.
   */
  clear() {
    this._items = new Array(this._capacity);
    this._head = 0;
    this._size = 0;
  }

  /**
   * Iterates over the items from oldest to newest.
   * The iterator is a snapshot; mutating the buffer during iteration does
   * not affect the items already yielded.
   *
   * @returns {IterableIterator<*>}
   */
  *[Symbol.iterator]() {
    const snapshot = this.toArray();
    for (let i = 0; i < snapshot.length; i += 1) {
      yield snapshot[i];
    }
  }
}
