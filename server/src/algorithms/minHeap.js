/**
 * Binary Min-Heap priority queue for Dijkstra's shortest-path algorithm.
 * Default comparator orders tuples [cost, nodeId] by numeric cost ascending.
 */
export class MinHeap {
  constructor(compare = (a, b) => a[0] - b[0]) {
    this._heap = [];
    this._compare = compare;
  }

  size() {
    return this._heap.length;
  }

  isEmpty() {
    return this._heap.length === 0;
  }

  peek() {
    return this._heap[0] ?? null;
  }

  push(item) {
    this._heap.push(item);
    this._bubbleUp(this._heap.length - 1);
  }

  pop() {
    if (this._heap.length === 0) {
      return null;
    }
    const min = this._heap[0];
    const last = this._heap.pop();
    if (this._heap.length > 0) {
      this._heap[0] = last;
      this._sinkDown(0);
    }
    return min;
  }

  _bubbleUp(index) {
    let idx = index;
    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      if (this._compare(this._heap[idx], this._heap[parentIdx]) >= 0) {
        break;
      }
      [this._heap[idx], this._heap[parentIdx]] = [this._heap[parentIdx], this._heap[idx]];
      idx = parentIdx;
    }
  }

  _sinkDown(index) {
    let idx = index;
    const length = this._heap.length;
    while (true) {
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      let smallest = idx;

      if (left < length && this._compare(this._heap[left], this._heap[smallest]) < 0) {
        smallest = left;
      }
      if (right < length && this._compare(this._heap[right], this._heap[smallest]) < 0) {
        smallest = right;
      }
      if (smallest === idx) {
        break;
      }
      [this._heap[idx], this._heap[smallest]] = [this._heap[smallest], this._heap[idx]];
      idx = smallest;
    }
  }
}
