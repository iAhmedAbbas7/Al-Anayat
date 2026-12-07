/**
 * A small QR code encoder after ISO/IEC 18004: byte mode, error correction level M, versions 1 to
 * 6. Enough for the short tel:, mailto: and wa.me addresses the contact page offers as codes; it
 * runs where the page is built, so no encoder ships to the browser.
 */

const MAX_VERSION = 6;
/** Level M, indexed by version: error correction codewords per block, and the number of blocks. */
const ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16];
const BLOCKS = [0, 1, 1, 1, 2, 2, 4];

/** Modules left for data and error correction once the function patterns are drawn. */
function rawModules(version: number) {
  const base = (16 * version + 128) * version + 64;
  // From version 2 on, one alignment pattern (its timing-pattern overlap already counted).
  return version >= 2 ? base - 25 : base;
}

const dataCodewords = (version: number) =>
  Math.floor(rawModules(version) / 8) - ECC_PER_BLOCK[version] * BLOCKS[version];

/** Multiplication in GF(2^8), reduced by the QR polynomial x^8 + x^4 + x^3 + x^2 + 1. */
function multiply(x: number, y: number) {
  let product = 0;
  for (let bit = 7; bit >= 0; bit--) {
    product = (product << 1) ^ ((product >>> 7) * 0x11d);
    product ^= ((y >>> bit) & 1) * x;
  }
  return product;
}

/** The Reed-Solomon generator polynomial of the given degree (leading term dropped). */
function generator(degree: number) {
  const result = Array.from({ length: degree }, (_, index): number =>
    index === degree - 1 ? 1 : 0,
  );
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = multiply(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = multiply(root, 2);
  }
  return result;
}

/** Error correction codewords for one block of data. */
function remainder(data: readonly number[], divisor: readonly number[]) {
  const result = divisor.map(() => 0);
  for (const byte of data) {
    const factor = byte ^ (result.shift() ?? 0);
    result.push(0);
    divisor.forEach((coefficient, index) => {
      result[index] ^= multiply(coefficient, factor);
    });
  }
  return result;
}

/** Splits the data into blocks, adds each block's error correction and interleaves the lot. */
function interleave(data: readonly number[], version: number) {
  const count = BLOCKS[version];
  const eccLength = ECC_PER_BLOCK[version];
  const total = Math.floor(rawModules(version) / 8);
  const shortBlocks = count - (total % count);
  const shortLength = Math.floor(total / count);
  const divisor = generator(eccLength);

  const blocks: number[][] = [];
  for (let index = 0, start = 0; index < count; index++) {
    const block = data.slice(
      start,
      start + shortLength - eccLength + (index < shortBlocks ? 0 : 1),
    );
    start += block.length;
    const ecc = remainder(block, divisor);
    // A placeholder keeps short and long blocks aligned; it is skipped when interleaving.
    if (index < shortBlocks) block.push(0);
    blocks.push([...block, ...ecc]);
  }

  const result: number[] = [];
  for (let column = 0; column < blocks[0].length; column++) {
    blocks.forEach((block, index) => {
      if (column !== shortLength - eccLength || index >= shortBlocks) result.push(block[column]);
    });
  }
  return result;
}

/** The eight data masks; `x` is the column, `y` the row. */
const MASKS: readonly ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** How hard a masked symbol is to read (lower is better): long runs, blocks, finder look-alikes, balance. */
function penalty(modules: readonly (readonly boolean[])[]) {
  const size = modules.length;
  let score = 0;
  const columns = modules.map((_, x) => modules.map((row) => row[x]));

  for (const line of [...modules, ...columns]) {
    let run = 1;
    for (let index = 1; index <= size; index++) {
      if (index < size && line[index] === line[index - 1]) {
        run++;
        continue;
      }
      if (run >= 5) score += run - 2;
      run = 1;
    }
    const pattern = line.map((dark) => (dark ? "1" : "0")).join("");
    for (const lookAlike of ["10111010000", "00001011101"]) {
      for (
        let at = pattern.indexOf(lookAlike);
        at !== -1;
        at = pattern.indexOf(lookAlike, at + 1)
      ) {
        score += 40;
      }
    }
  }

  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const dark = modules[y][x];
      if (
        dark === modules[y][x + 1] &&
        dark === modules[y + 1][x] &&
        dark === modules[y + 1][x + 1]
      ) {
        score += 3;
      }
    }
  }

  const dark = modules.flat().filter(Boolean).length;
  score += Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
  return score;
}

export interface QrCode {
  readonly version: number;
  /** Modules per side (no quiet zone). */
  readonly size: number;
  /** `modules[y][x]` is true where the module is dark. */
  readonly modules: readonly (readonly boolean[])[];
}

/** The smallest version that holds `text`. */
export function qrVersion(text: string) {
  const length = new TextEncoder().encode(text).length;
  for (let version = 1; version <= MAX_VERSION; version++) {
    if (4 + 8 + length * 8 <= dataCodewords(version) * 8) return version;
  }
  throw new Error(`Too long for a QR code here: "${text}"`);
}

/**
 * Encodes `text`, at `version` or the smallest that holds it if larger (codes meant to be shown
 * in turn share one version, so they share one size).
 */
export function encodeQr(text: string, version = 1): QrCode {
  const bytes = new TextEncoder().encode(text);
  const used = Math.max(version, qrVersion(text));
  const capacity = dataCodewords(used) * 8;

  // Byte mode, the length, the bytes; a terminator, padding to a byte, then the pad codewords.
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let bit = length - 1; bit >= 0; bit--) bits.push((value >>> bit) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  bytes.forEach((byte) => push(byte, 8));
  push(0, Math.min(4, capacity - bits.length));
  push(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) push(pad, 8);

  const data: number[] = [];
  for (let index = 0; index < bits.length; index += 8) {
    data.push(bits.slice(index, index + 8).reduce((byte, bit) => (byte << 1) | bit, 0));
  }
  const codewords = interleave(data, used);

  const size = used * 4 + 17;
  const modules = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const reserved = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const set = (x: number, y: number, dark: boolean) => {
    modules[y][x] = dark;
    reserved[y][x] = true;
  };

  // Timing patterns, then the three finders with their separators over them.
  for (let index = 0; index < size; index++) {
    set(6, index, index % 2 === 0);
    set(index, 6, index % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const [x, y] = [cx + dx, cy + dy];
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const ring = Math.max(Math.abs(dx), Math.abs(dy));
        set(x, y, ring !== 2 && ring !== 4);
      }
    }
  }
  // Up to version 6 there is one alignment pattern, near the bottom-right corner.
  if (used >= 2) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        set(size - 7 + dx, size - 7 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  }

  // Level M (00) and the mask, BCH-protected and XORed with the fixed pattern; drawn twice.
  const drawFormat = (mask: number) => {
    const data = mask;
    let rem = data;
    for (let index = 0; index < 10; index++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const format = ((data << 10) | rem) ^ 0x5412;
    const bit = (index: number) => ((format >>> index) & 1) === 1;
    for (let index = 0; index <= 5; index++) set(8, index, bit(index));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let index = 9; index < 15; index++) set(14 - index, 8, bit(index));
    for (let index = 0; index < 8; index++) set(size - 1 - index, 8, bit(index));
    for (let index = 8; index < 15; index++) set(8, size - 15 + index, bit(index));
    set(8, size - 8, true);
  };
  drawFormat(0);

  // The codewords, in two-module columns zigzagging up and down from the bottom-right corner.
  let index = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      for (let offset = 0; offset < 2; offset++) {
        const x = right - offset;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - step : step;
        if (reserved[y][x] || index >= codewords.length * 8) continue;
        modules[y][x] = ((codewords[index >>> 3] >>> (7 - (index & 7))) & 1) === 1;
        index++;
      }
    }
  }

  const applyMask = (mask: number) => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!reserved[y][x] && MASKS[mask](x, y)) modules[y][x] = !modules[y][x];
      }
    }
  };

  // Keep the mask that reads best (masking twice undoes it).
  let best = 0;
  let lowest = Infinity;
  for (let mask = 0; mask < MASKS.length; mask++) {
    applyMask(mask);
    drawFormat(mask);
    const score = penalty(modules);
    if (score < lowest) [best, lowest] = [mask, score];
    applyMask(mask);
  }
  applyMask(best);
  drawFormat(best);

  return { version: used, size, modules };
}

/** Whether a module belongs to one of the three finders (with its separator). */
export function inFinder(size: number, x: number, y: number) {
  return (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
}

/** An SVG path of the dark modules that `include` keeps, one rectangle per horizontal run. */
export function qrPath(code: QrCode, include: (x: number, y: number) => boolean = () => true) {
  const parts: string[] = [];
  code.modules.forEach((row, y) => {
    for (let x = 0; x < code.size; x++) {
      if (!row[x] || !include(x, y)) continue;
      let end = x;
      while (end + 1 < code.size && row[end + 1] && include(end + 1, y)) end++;
      const run = end - x + 1;
      parts.push(`M${x} ${y}h${run}v1h-${run}z`);
      x = end;
    }
  });
  return parts.join("");
}
