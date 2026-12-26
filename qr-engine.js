/**
 * Zero-dependency ISO/IEC 18004 QR Code Generator (Versions 1–40, Byte Mode UTF-8, EC L/M/Q/H).
 * Supports custom Canvas & Vector SVG rendering with multiple module styles,
 * contrast checking, and frame captions for 100% offline PWA usage.
 */

(function (root) {
  'use strict';

  const ECC_LEVELS = {
  L: { index: 0, formatBits: 1 },
  M: { index: 1, formatBits: 0 },
  Q: { index: 2, formatBits: 3 },
  H: { index: 3, formatBits: 2 },
};

// Table of ECC codewords per block: [ecLevelIndex][version] (version 1..40)
const ECC_CODEWORDS_PER_BLOCK = [
  // L
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  // M
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  // Q
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  // H
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
];

// Table of number of error correction blocks: [ecLevelIndex][version] (version 1..40)
const NUM_ERROR_CORRECTION_BLOCKS = [
  // L
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  // M
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  // Q
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  // H
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
];

const PENALTY_N1 = 3;
const PENALTY_N2 = 3;
const PENALTY_N3 = 40;
const PENALTY_N4 = 10;

function getNumRawDataModules(ver) {
  let result = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const numAlign = Math.floor(ver / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (ver >= 7) result -= 36;
  }
  return result;
}

function getNumDataCodewords(ver, eccIndex) {
  return Math.floor(getNumRawDataModules(ver) / 8)
    - ECC_CODEWORDS_PER_BLOCK[eccIndex][ver] * NUM_ERROR_CORRECTION_BLOCKS[eccIndex][ver];
}

function getAlignmentPatternPositions(ver) {
  if (ver === 1) return [];
  const numAlign = Math.floor(ver / 7) + 2;
  const step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (numAlign * 2 - 2)) * 2;
  const result = [6];
  for (let pos = ver * 4 + 10; result.length < numAlign; pos -= step) {
    result.splice(1, 0, pos);
  }
  return result;
}

function reedSolomonMultiply(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function reedSolomonComputeDivisor(degree) {
  const result = new Uint8Array(degree);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = reedSolomonMultiply(result[j], root);
      if (j + 1 < result.length) {
        result[j] ^= result[j + 1];
      }
    }
    root = reedSolomonMultiply(root, 0x02);
  }
  return result;
}

function reedSolomonComputeRemainder(data, divisor) {
  const result = new Uint8Array(divisor.length);
  for (const b of data) {
    const factor = b ^ result[0];
    result.copyWithin(0, 1);
    result[result.length - 1] = 0;
    for (let i = 0; i < divisor.length; i++) {
      result[i] ^= reedSolomonMultiply(divisor[i], factor);
    }
  }
  return result;
}

function appendBits(val, len, bb) {
  for (let i = len - 1; i >= 0; i--) {
    bb.push((val >>> i) & 1);
  }
}

function getBit(x, i) {
  return ((x >>> i) & 1) !== 0;
}

/**
 * Encodes a UTF-8 text string into a QR matrix.
 * @param {string} text
 * @param {'L'|'M'|'Q'|'H'} ecLevel
 * @returns {{ version: number, size: number, modules: boolean[][], isFinder: boolean[][], ecLevel: string, byteLength: number }}
 */
function generateQR(text, ecLevel = 'M') {
  const ecc = ECC_LEVELS[ecLevel] || ECC_LEVELS.M;
  const bytes = new TextEncoder().encode(text);

  // Pick smallest version that fits Byte mode payload
  let version = -1;
  for (let v = 1; v <= 40; v++) {
    const countBits = v <= 9 ? 8 : 16;
    const dataBitsNeeded = 4 + countBits + bytes.length * 8;
    const dataCapacityBits = getNumDataCodewords(v, ecc.index) * 8;
    if (dataBitsNeeded <= dataCapacityBits) {
      version = v;
      break;
    }
  }
  if (version === -1) {
    throw new Error('Veri QR kod kapasitesini (maksimum sürüm 40) aşıyor.');
  }

  // Build bit buffer
  const bb = [];
  appendBits(0b0100, 4, bb); // Byte mode indicator
  appendBits(bytes.length, version <= 9 ? 8 : 16, bb);
  for (const b of bytes) {
    appendBits(b, 8, bb);
  }

  const dataCapacityBits = getNumDataCodewords(version, ecc.index) * 8;
  // Terminator (up to 4 zeros)
  appendBits(0, Math.min(4, dataCapacityBits - bb.length), bb);
  // Pad to byte boundary
  appendBits(0, (8 - (bb.length % 8)) % 8, bb);
  // Pad with alternating bytes 0xEC, 0x11
  for (let padByte = 0xec; bb.length < dataCapacityBits; padByte ^= 0xec ^ 0x11) {
    appendBits(padByte, 8, bb);
  }

  // Pack bits into data codewords
  const dataCodewords = new Uint8Array(bb.length / 8);
  for (let i = 0; i < bb.length; i++) {
    dataCodewords[i >>> 3] |= bb[i] << (7 - (i & 7));
  }

  // Split into blocks, compute Reed-Solomon ECC, and interleave
  const numBlocks = NUM_ERROR_CORRECTION_BLOCKS[ecc.index][version];
  const blockEccLen = ECC_CODEWORDS_PER_BLOCK[ecc.index][version];
  const rawCodewords = Math.floor(getNumRawDataModules(version) / 8);
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks);
  const shortBlockLen = Math.floor(rawCodewords / numBlocks);

  const blocks = [];
  const rsDiv = reedSolomonComputeDivisor(blockEccLen);
  let k = 0;
  for (let i = 0; i < numBlocks; i++) {
    const datLen = shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1);
    const dat = dataCodewords.subarray(k, k + datLen);
    k += datLen;
    const eccBytes = reedSolomonComputeRemainder(dat, rsDiv);
    const block = new Uint8Array(shortBlockLen + 1);
    block.set(dat, 0);
    if (i < numShortBlocks) {
      // Mark padding slot; handled during interleave
      block.set(eccBytes, shortBlockLen - blockEccLen + 1);
    } else {
      block.set(eccBytes, shortBlockLen - blockEccLen + 1);
    }
    blocks.push({ dat, eccBytes });
  }

  const allCodewords = [];
  const maxDataLen = shortBlockLen - blockEccLen + (numShortBlocks < numBlocks ? 1 : 0);
  for (let i = 0; i < maxDataLen; i++) {
    for (let j = 0; j < blocks.length; j++) {
      if (i < blocks[j].dat.length) {
        allCodewords.push(blocks[j].dat[i]);
      }
    }
  }
  for (let i = 0; i < blockEccLen; i++) {
    for (let j = 0; j < blocks.length; j++) {
      allCodewords.push(blocks[j].eccBytes[i]);
    }
  }

  // Allocate matrix
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunction = Array.from({ length: size }, () => Array(size).fill(false));
  const isFinder = Array.from({ length: size }, () => Array(size).fill(false));

  const setFunctionModule = (x, y, isDark) => {
    modules[y][x] = isDark;
    isFunction[y][x] = true;
  };

  // Draw timing patterns
  for (let i = 0; i < size; i++) {
    setFunctionModule(6, i, i % 2 === 0);
    setFunctionModule(i, 6, i % 2 === 0);
  }

  // Draw alignment patterns
  const alignPos = getAlignmentPatternPositions(version);
  const numAlign = alignPos.length;
  for (let i = 0; i < numAlign; i++) {
    for (let j = 0; j < numAlign; j++) {
      if (!((i === 0 && j === 0) || (i === 0 && j === numAlign - 1) || (i === numAlign - 1 && j === 0))) {
        const cx = alignPos[i];
        const cy = alignPos[j];
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            setFunctionModule(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
          }
        }
      }
    }
  }

  // Draw finder patterns + separators
  const drawFinderPattern = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const xx = cx + dx;
        const yy = cy + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) {
          const dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFunctionModule(xx, yy, dist !== 2 && dist !== 4);
          if (dist <= 3) {
            isFinder[yy][xx] = true;
          }
        }
      }
    }
  };
  drawFinderPattern(3, 3);
  drawFinderPattern(size - 4, 3);
  drawFinderPattern(3, size - 4);

  // Reserve format info modules (drawn properly after mask selection)
  const drawFormatBits = (mask) => {
    const data = (ecc.formatBits << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) {
      rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    }
    const bits = ((data << 10) | rem) ^ 0x5412;

    for (let i = 0; i <= 5; i++) setFunctionModule(8, i, getBit(bits, i));
    setFunctionModule(8, 7, getBit(bits, 6));
    setFunctionModule(8, 8, getBit(bits, 7));
    setFunctionModule(7, 8, getBit(bits, 8));
    for (let i = 9; i < 15; i++) setFunctionModule(14 - i, 8, getBit(bits, i));

    for (let i = 0; i < 8; i++) setFunctionModule(size - 1 - i, 8, getBit(bits, i));
    for (let i = 8; i < 15; i++) setFunctionModule(8, size - 15 + i, getBit(bits, i));
    setFunctionModule(8, size - 8, true); // Dark module
  };
  drawFormatBits(0);

  // Draw version info for version >= 7
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) {
      rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    }
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = getBit(bits, i);
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunctionModule(a, b, bit);
      setFunctionModule(b, a, bit);
    }
  }

  // Place data bits in upward/downward zigzag
  let bitIndex = 0;
  const totalBits = allCodewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFunction[y][x] && bitIndex < totalBits) {
          modules[y][x] = getBit(allCodewords[bitIndex >>> 3], 7 - (bitIndex & 7));
          bitIndex++;
        }
      }
    }
  }

  // Mask evaluation helpers
  const applyMask = (mask) => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (isFunction[y][x]) continue;
        let invert = false;
        switch (mask) {
          case 0: invert = (x + y) % 2 === 0; break;
          case 1: invert = y % 2 === 0; break;
          case 2: invert = x % 3 === 0; break;
          case 3: invert = (x + y) % 3 === 0; break;
          case 4: invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break;
          case 5: invert = ((x * y) % 2) + ((x * y) % 3) === 0; break;
          case 6: invert = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0; break;
          case 7: invert = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0; break;
        }
        if (invert) modules[y][x] = !modules[y][x];
      }
    }
  };

  const finderPenaltyCountPatterns = (runHistory) => {
    const n = runHistory[1];
    const core = n > 0 && runHistory[2] === n && runHistory[3] === n * 3 && runHistory[4] === n && runHistory[5] === n;
    return (core && runHistory[0] >= n * 4 && runHistory[6] >= n ? 1 : 0)
      + (core && runHistory[6] >= n * 4 && runHistory[0] >= n ? 1 : 0);
  };

  const finderPenaltyAddHistory = (currentRunLength, runHistory) => {
    if (runHistory[0] === 0) currentRunLength += size;
    runHistory.pop();
    runHistory.unshift(currentRunLength);
  };

  const finderPenaltyTerminateAndCount = (currentRunColor, currentRunLength, runHistory) => {
    if (currentRunColor) {
      finderPenaltyAddHistory(currentRunLength, runHistory);
      currentRunLength = 0;
    }
    currentRunLength += size;
    finderPenaltyAddHistory(currentRunLength, runHistory);
    return finderPenaltyCountPatterns(runHistory);
  };

  const getPenaltyScore = () => {
    let result = 0;

    // Adjacent modules in row having same color + finder-like patterns
    for (let y = 0; y < size; y++) {
      let runColor = false;
      let runX = 0;
      const runHistory = [0, 0, 0, 0, 0, 0, 0];
      for (let x = 0; x < size; x++) {
        if (modules[y][x] === runColor) {
          runX++;
          if (runX === 5) result += PENALTY_N1;
          else if (runX > 5) result++;
        } else {
          finderPenaltyAddHistory(runX, runHistory);
          if (!runColor) result += finderPenaltyCountPatterns(runHistory) * PENALTY_N3;
          runColor = modules[y][x];
          runX = 1;
        }
      }
      result += finderPenaltyTerminateAndCount(runColor, runX, runHistory) * PENALTY_N3;
    }

    // Adjacent modules in column having same color + finder-like patterns
    for (let x = 0; x < size; x++) {
      let runColor = false;
      let runY = 0;
      const runHistory = [0, 0, 0, 0, 0, 0, 0];
      for (let y = 0; y < size; y++) {
        if (modules[y][x] === runColor) {
          runY++;
          if (runY === 5) result += PENALTY_N1;
          else if (runY > 5) result++;
        } else {
          finderPenaltyAddHistory(runY, runHistory);
          if (!runColor) result += finderPenaltyCountPatterns(runHistory) * PENALTY_N3;
          runColor = modules[y][x];
          runY = 1;
        }
      }
      result += finderPenaltyTerminateAndCount(runColor, runY, runHistory) * PENALTY_N3;
    }

    // 2x2 blocks of same color
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size - 1; x++) {
        const c = modules[y][x];
        if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) {
          result += PENALTY_N2;
        }
      }
    }

    // Balance of dark and light modules
    let dark = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (modules[y][x]) dark++;
      }
    }
    const total = size * size;
    const kVal = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
    result += kVal * PENALTY_N4;
    return result;
  };

  // Evaluate all 8 masks and pick the lowest penalty
  let bestMask = 0;
  let minPenalty = Infinity;
  for (let m = 0; m < 8; m++) {
    applyMask(m);
    drawFormatBits(m);
    const penalty = getPenaltyScore();
    if (penalty < minPenalty) {
      minPenalty = penalty;
      bestMask = m;
    }
    applyMask(m); // Undo
  }

  applyMask(bestMask);
  drawFormatBits(bestMask);

  return {
    version,
    size,
    modules,
    isFinder,
    ecLevel,
    byteLength: bytes.length,
  };
}

/**
 * Computes WCAG relative luminance & contrast ratio between two hex colors.
 * Helps warn users if QR foreground/background contrast is too low to scan reliably.
 */
function getContrastRatio(hex1, hex2) {
  const toLum = (hex) => {
    const clean = hex.replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0');
    const r = parseInt(full.slice(0, 2), 16) / 255;
    const g = parseInt(full.slice(2, 4), 16) / 255;
    const b = parseInt(full.slice(4, 6), 16) / 255;
    const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
  const l1 = toLum(hex1);
  const l2 = toLum(hex2);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

/**
 * Renders a QR matrix onto an HTML5 Canvas with optional custom styles & frame caption.
 */
function renderQRToCanvas(canvas, qr, opts = {}) {
  const {
    fg = '#18181B',
    bg = '#FFFFFF',
    style = 'rounded', // 'square' | 'rounded' | 'dots'
    quietZone = 4,
    pixelSize = 720,
    caption = '',
    frame = false,
  } = opts;

  const { size, modules, isFinder } = qr;
  const totalModules = size + quietZone * 2;
  const captionExtra = frame && caption.trim() ? Math.round(pixelSize * 0.14) : 0;
  const width = pixelSize;
  const height = pixelSize + captionExtra;

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.save();

  // Background
  ctx.fillStyle = bg;
  if (frame) {
    const radius = Math.round(pixelSize * 0.055);
    drawRoundedRectPath(ctx, 0, 0, width, height, radius);
    ctx.fill();
  } else {
    ctx.fillRect(0, 0, width, height);
  }

  const cell = pixelSize / totalModules;
  const offset = quietZone * cell;

  ctx.fillStyle = fg;

  // Draw finder eyes crisply according to style
  const drawFinderEye = (startX, startY) => {
    const x = offset + startX * cell;
    const y = offset + startY * cell;
    const outer = 7 * cell;
    const mid = 5 * cell;
    const inner = 3 * cell;

    if (style === 'square') {
      ctx.fillStyle = fg;
      ctx.fillRect(x, y, outer, outer);
      ctx.fillStyle = bg;
      ctx.fillRect(x + cell, y + cell, mid, mid);
      ctx.fillStyle = fg;
      ctx.fillRect(x + 2 * cell, y + 2 * cell, inner, inner);
    } else {
      const rOuter = style === 'dots' ? cell * 2.1 : cell * 1.5;
      const rMid = style === 'dots' ? cell * 1.45 : cell * 0.95;
      const rInner = style === 'dots' ? cell * 1.15 : cell * 0.7;

      ctx.fillStyle = fg;
      drawRoundedRectPath(ctx, x, y, outer, outer, rOuter);
      ctx.fill();

      ctx.fillStyle = bg;
      drawRoundedRectPath(ctx, x + cell, y + cell, mid, mid, rMid);
      ctx.fill();

      ctx.fillStyle = fg;
      drawRoundedRectPath(ctx, x + 2 * cell, y + 2 * cell, inner, inner, rInner);
      ctx.fill();
    }
  };

  drawFinderEye(0, 0);
  drawFinderEye(size - 7, 0);
  drawFinderEye(0, size - 7);

  ctx.fillStyle = fg;
  // Draw non-finder modules
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!modules[row][col] || isFinder[row][col]) continue;
      const x = offset + col * cell;
      const y = offset + row * cell;

      if (style === 'square') {
        // Slight overlap (+0.35) prevents hairline subpixel gaps
        ctx.fillRect(x, y, cell + 0.35, cell + 0.35);
      } else if (style === 'dots') {
        const radius = cell * 0.43;
        ctx.beginPath();
        ctx.arc(x + cell / 2, y + cell / 2, radius, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Smart connected rounded modules: only round outer corners without neighbors
        const top = row > 0 && modules[row - 1][col] && !isFinder[row - 1][col];
        const bottom = row < size - 1 && modules[row + 1][col] && !isFinder[row + 1][col];
        const left = col > 0 && modules[row][col - 1] && !isFinder[row][col - 1];
        const right = col < size - 1 && modules[row][col + 1] && !isFinder[row][col + 1];

        const r = cell * 0.38;
        const rTL = !top && !left ? r : 0;
        const rTR = !top && !right ? r : 0;
        const rBR = !bottom && !right ? r : 0;
        const rBL = !bottom && !left ? r : 0;

        drawCustomCornersRect(ctx, x - 0.15, y - 0.15, cell + 0.3, cell + 0.3, rTL, rTR, rBR, rBL);
        ctx.fill();
      }
    }
  }

  // Optional caption inside frame card
  if (captionExtra > 0) {
    const cleanCaption = caption.trim().slice(0, 42);
    const fontSize = Math.round(pixelSize * 0.044);
    ctx.fillStyle = fg;
    ctx.font = `700 ${fontSize}px "Space Grotesk", ui-sans-serif, system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cleanCaption, width / 2, pixelSize + captionExtra * 0.42, width - offset * 1.4);
  }

  ctx.restore();
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCustomCornersRect(ctx, x, y, w, h, rTL, rTR, rBR, rBL) {
  ctx.beginPath();
  ctx.moveTo(x + rTL, y);
  ctx.lineTo(x + w - rTR, y);
  if (rTR) ctx.quadraticCurveTo(x + w, y, x + w, y + rTR);
  ctx.lineTo(x + w, y + h - rBR);
  if (rBR) ctx.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
  ctx.lineTo(x + rBL, y + h);
  if (rBL) ctx.quadraticCurveTo(x, y + h, x, y + h - rBL);
  ctx.lineTo(x, y + rTL);
  if (rTL) ctx.quadraticCurveTo(x, y, x + rTL, y);
  ctx.closePath();
}

/**
 * Generates a crisp standalone SVG string for vector download or live preview.
 */
function renderQRToSVG(qr, opts = {}) {
  const {
    fg = '#18181B',
    bg = '#FFFFFF',
    style = 'rounded',
    quietZone = 4,
    caption = '',
    frame = false,
  } = opts;

  const { size, modules, isFinder } = qr;
  const total = size + quietZone * 2;
  const hasCaption = frame && caption.trim().length > 0;
  const captionUnits = hasCaption ? Math.round(total * 0.14 * 100) / 100 : 0;
  const viewH = total + captionUnits;

  const parts = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${viewH}" shape-rendering="geometricPrecision">`
  );

  const bgRx = frame ? (total * 0.055).toFixed(2) : '0';
  parts.push(`<rect width="${total}" height="${viewH}" rx="${bgRx}" fill="${escapeXml(bg)}"/>`);

  // Finder eyes
  const finderEyeSVG = (sx, sy) => {
    const x = quietZone + sx;
    const y = quietZone + sy;
    if (style === 'square') {
      return (
        `<rect x="${x}" y="${y}" width="7" height="7" fill="${escapeXml(fg)}"/>` +
        `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="${escapeXml(bg)}"/>` +
        `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="${escapeXml(fg)}"/>`
      );
    }
    const rO = style === 'dots' ? 2.1 : 1.5;
    const rM = style === 'dots' ? 1.45 : 0.95;
    const rI = style === 'dots' ? 1.15 : 0.7;
    return (
      `<rect x="${x}" y="${y}" width="7" height="7" rx="${rO}" fill="${escapeXml(fg)}"/>` +
      `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="${rM}" fill="${escapeXml(bg)}"/>` +
      `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="${rI}" fill="${escapeXml(fg)}"/>`
    );
  };

  parts.push(finderEyeSVG(0, 0));
  parts.push(finderEyeSVG(size - 7, 0));
  parts.push(finderEyeSVG(0, size - 7));

  // Modules grouped in a single <path> for compact, ultra-fast SVG rendering
  const pathOps = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!modules[row][col] || isFinder[row][col]) continue;
      const x = quietZone + col;
      const y = quietZone + row;

      if (style === 'square') {
        pathOps.push(`M${x} ${y}h1.02v1.02H${x}z`);
      } else if (style === 'dots') {
        const cx = x + 0.5;
        const cy = y + 0.5;
        const r = 0.43;
        pathOps.push(`M${(cx - r).toFixed(2)} ${cy}a${r} ${r} 0 1 0 ${(r * 2).toFixed(2)} 0a${r} ${r} 0 1 0 -${(r * 2).toFixed(2)} 0z`);
      } else {
        const top = row > 0 && modules[row - 1][col] && !isFinder[row - 1][col];
        const bottom = row < size - 1 && modules[row + 1][col] && !isFinder[row + 1][col];
        const left = col > 0 && modules[row][col - 1] && !isFinder[row][col - 1];
        const right = col < size - 1 && modules[row][col + 1] && !isFinder[row][col + 1];

        const r = 0.36;
        const rTL = !top && !left ? r : 0;
        const rTR = !top && !right ? r : 0;
        const rBR = !bottom && !right ? r : 0;
        const rBL = !bottom && !left ? r : 0;

        pathOps.push(svgRoundedCell(x, y, 1.02, 1.02, rTL, rTR, rBR, rBL));
      }
    }
  }
  parts.push(`<path fill="${escapeXml(fg)}" d="${pathOps.join('')}"/>`);

  if (hasCaption) {
    const clean = escapeXml(caption.trim().slice(0, 42));
    const fontSize = (total * 0.044).toFixed(2);
    const ty = (total + captionUnits * 0.46).toFixed(2);
    parts.push(
      `<text x="${(total / 2).toFixed(2)}" y="${ty}" text-anchor="middle" dominant-baseline="middle" ` +
      `fill="${escapeXml(fg)}" font-family="Space Grotesk, ui-sans-serif, system-ui, sans-serif" ` +
      `font-weight="700" font-size="${fontSize}">${clean}</text>`
    );
  }

  parts.push('</svg>');
  return parts.join('');
}

function svgRoundedCell(x, y, w, h, rTL, rTR, rBR, rBL) {
  const x2 = +(x + w).toFixed(2);
  const y2 = +(y + h).toFixed(2);
  let d = `M${+(x + rTL).toFixed(2)} ${y}`;
  d += `L${+(x2 - rTR).toFixed(2)} ${y}`;
  if (rTR) d += `Q${x2} ${y} ${x2} ${+(y + rTR).toFixed(2)}`;
  d += `L${x2} ${+(y2 - rBR).toFixed(2)}`;
  if (rBR) d += `Q${x2} ${y2} ${+(x2 - rBR).toFixed(2)} ${y2}`;
  d += `L${+(x + rBL).toFixed(2)} ${y2}`;
  if (rBL) d += `Q${x} ${y2} ${x} ${+(y2 - rBL).toFixed(2)}`;
  d += `L${x} ${+(y + rTL).toFixed(2)}`;
  if (rTL) d += `Q${x} ${y} ${+(x + rTL).toFixed(2)} ${y}`;
  return d + 'Z';
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

  const api = {
    generateQR,
    getContrastRatio,
    renderQRToCanvas,
    renderQRToSVG,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.QREngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
