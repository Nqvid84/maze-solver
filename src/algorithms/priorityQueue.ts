/**
 * Generic binary min-heap for A* priority queue operations.
 */
export class MinHeap<T> {
  private items: T[] = [];
  private readonly compare: (a: T, b: T) => number;

  constructor(compare: (a: T, b: T) => number) {
    this.compare = compare;
  }

  get size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  push(item: T): void {
    this.items.push(item);
    this.siftUp(this.items.length - 1);
  }

  pop(): T | undefined {
    if (this.items.length === 0) {
      return undefined;
    }
    const top = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  toArray(): T[] {
    return [...this.items];
  }

  private siftUp(index: number): void {
    let idx = index;
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      if (this.compare(this.items[idx], this.items[parentIdx]) < 0) {
        [this.items[idx], this.items[parentIdx]] = [
          this.items[parentIdx],
          this.items[idx],
        ];
        idx = parentIdx;
      } else {
        break;
      }
    }
  }

  private siftDown(index: number): void {
    let idx = index;
    const len = this.items.length;
    while (true) {
      let smallest = idx;
      const left = idx * 2 + 1;
      const right = idx * 2 + 2;

      if (left < len && this.compare(this.items[left], this.items[smallest]) < 0) {
        smallest = left;
      }
      if (right < len && this.compare(this.items[right], this.items[smallest]) < 0) {
        smallest = right;
      }
      if (smallest === idx) {
        break;
      }
      [this.items[idx], this.items[smallest]] = [
        this.items[smallest],
        this.items[idx],
      ];
      idx = smallest;
    }
  }
}
