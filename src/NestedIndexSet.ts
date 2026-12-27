/**
 * Captures relationships between fixed indexes without a global list of them.
 * Every index made from the same root is unique, and can be created statically.
 * Typically used to model CSS `z-index` values.
 *
 * @example
 * ```ts
 * const page = NestedIndexSet.fromRange(-999, 999);
 * const modal = page.above();
 * ```
 */
export default class NestedIndexSet {
    #above: Slices;
    #below: Slices;

    /**
     * Returns a {@link NestedIndexSet} with its `index` at the midpoint of a
     * range.
     */
    static fromRange(min: number, max: number) {
        return new NestedIndexSet(min, min + Math.round((max - min) / 2), max);
    }

    /**
     * `min` and `max` are exclusive: no index made from this set equals either.
     *
     * @throws RangeError
     * Thrown unless all three are integers and min < index < max
     */
    constructor(
        public readonly min: number,
        public readonly index: number,
        public readonly max: number,
    ) {
        if (![min, index, max].every(Number.isSafeInteger)) {
            throw new RangeError(`min, index and max must be integers, got ${min}, ${index}, ${max}`);
        }
        if (min >= index || index >= max) {
            throw new RangeError(`index ${index} is not between ${min} and ${max}`);
        }
        this.#above = new Slices(max - index);
        this.#below = new Slices(index - min);
    }

    /**
     * Each call returns a different set, which shares no indexes with the
     * others.
     *
     * @returns A new set with a range greater than the current index
     * @throws RangeError
     * Thrown if there is no room left above the current index
     */
    above(): NestedIndexSet {
        const [near, far] = this.#above.next();
        return NestedIndexSet.fromRange(this.index + near, this.index + far);
    }

    /**
     * Each call returns a different set, which shares no indexes with the
     * others.
     *
     * @returns A new set with a range less than the current index
     * @throws RangeError
     * Thrown if there is no room left below the current index
     */
    below(): NestedIndexSet {
        const [near, far] = this.#below.next();
        return NestedIndexSet.fromRange(this.index - far, this.index - near);
    }
}

/**
 * Cuts a distance into slices that never overlap, as offsets from the index.
 * The nth slice is 1/n(n+1) of the whole: 1/2, 1/6, 1/12... The first is big
 * enough to nest deeply, and there's always some left for the next one.
 */
class Slices {
    #count = 0;
    #used = 0;

    constructor(private readonly size: number) {}

    next(): [near: number, far: number] {
        const n = this.#count + 1;
        const near = this.#used;
        // an index needs a gap of at least 2 to sit inside
        const far = Math.max(near + 2, Math.floor(this.size * (n / (n + 1))));
        if (far > this.size) {
            throw new RangeError(`no room for another index here, after ${this.#count} others. Start from a wider range.`);
        }
        this.#count = n;
        this.#used = far;
        return [near, far];
    }
}
