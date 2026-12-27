/* ==========================================================================
   svg-ic.js — Fritzing 3D 斜面倒角拟物芯片 + SM4205 实体数码管 + GB/T 4728 国标逻辑符号引擎
   挂载到 window.SEU_SVG，100% 离线 file:// 安全（零外部 URL / 零 CDN）
   公开接口：
     - renderChipSVG(chip, opts)       DIP-14 / DIP-16（含 5 颗基础门零交叉淡丝印）& SM4205 10-PIN 数码管
     - renderGbSymbolSVG(chipId)       全 13 器件 GB/T 4728 / IEC 矩形教材国标逻辑符号 (88×56)
     - renderMini7SegSVG(segsArray)    迷你实时发光七段数码管 (72×104)，供 SN74LS48N 工作台嵌入
   ========================================================================== */

window.SEU_SVG = (function () {
  const GHOST_GATE_IDS = {
    '74HC00': true,
    '74HC04': true,
    '74LS04': true,
    '74HC20': true,
    '74HC86': true
  };

  // 标准 60×100 七段数码管 45° 斜角几何多边形（SM4205 与 Mini7Seg 共用）
  const SEG_POLYS = [
    { key: 'a', pts: '11,8 15.5,3.5 44.5,3.5 49,8 44.5,12.5 15.5,12.5' },
    { key: 'b', pts: '51,10 55.5,14.5 55.5,43.5 51,48 46.5,43.5 46.5,14.5' },
    { key: 'c', pts: '51,52 55.5,56.5 55.5,85.5 51,90 46.5,85.5 46.5,56.5' },
    { key: 'd', pts: '11,92 15.5,87.5 44.5,87.5 49,92 44.5,96.5 15.5,96.5' },
    { key: 'e', pts: '9,52 13.5,56.5 13.5,85.5 9,90 4.5,85.5 4.5,56.5' },
    { key: 'f', pts: '9,10 13.5,14.5 13.5,43.5 9,48 4.5,43.5 4.5,14.5' },
    { key: 'g', pts: '11,50 15.5,45.5 44.5,45.5 49,50 44.5,54.5 15.5,54.5' }
  ];

  const MONO_FONT = 'ui-monospace, Menlo, Consolas, monospace';

  function drawOverlineSvg(cx, y, name, overType, color) {
    if (!overType) return '';
    const charW = 7.2;
    const totalW = name.length * charW;
    const startX = cx - totalW / 2;
    if (overType === 'all') {
      return `<line x1="${(startX + 0.5).toFixed(1)}" y1="${(y - 11.5).toFixed(1)}" x2="${(startX + totalW - 0.5).toFixed(1)}" y2="${(y - 11.5).toFixed(1)}" stroke="${color}" stroke-width="1.45" />`;
    }
    if (overType === 'u') {
      // D/U -> 仅在 U 上方画横线
      const uX = startX + 2 * charW;
      return `<line x1="${uX.toFixed(1)}" y1="${(y - 11.5).toFixed(1)}" x2="${(uX + charW + 0.8).toFixed(1)}" y2="${(y - 11.5).toFixed(1)}" stroke="${color}" stroke-width="1.45" />`;
    }
    return '';
  }

  function dotColorForPin(pin, levels, comFault) {
    if (pin.role === 'vcc') return '#ef4444';
    if (pin.role === 'gnd') return comFault ? '#f59e0b' : '#64748b';
    if (pin.role === 'nc')  return '#d97706';
    if (pin.role === 'clk') return '#ff4f00';
    if (levels && Object.prototype.hasOwnProperty.call(levels, pin.pin)) {
      return levels[pin.pin] ? '#f43f5e' : '#0ea5e9';
    }
    return '#94a3b8';
  }

  /* ========================================================================
     1. 五颗基础逻辑门：零交叉淡丝印内部门电路叠加层
     ======================================================================== */

  // 74HC00: 4 × 2输入 IEEE NAND 门（零交叉）
  function render74HC00GhostOverlay(cols) {
    const wireCol = 'rgba(203, 213, 225, 0.28)';
    const gateStroke = 'rgba(226, 232, 240, 0.38)';
    const gateFill = 'rgba(226, 232, 240, 0.04)';
    let s = '<g id="ghost-gate-overlay" pointer-events="none">';

    // 上排门4 (13=4B, 12=4A -> 11=4Y), 门3 (10=3B, 9=3A -> 8=3Y)
    [
      { g: 'G4', xB: cols[1], xA: cols[2], xY: cols[3], gx: cols[2] + 10, gy: 112 },
      { g: 'G3', xB: cols[4], xA: cols[5], xY: cols[6], gx: cols[5] + 10, gy: 112 }
    ].forEach(({ g, xB, xA, xY, gx, gy }) => {
      s += `<polyline points="${xB},94 ${xB},${gy + 6} ${gx},${gy + 6}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${xA},94 ${xA},${gy - 6} ${gx},${gy - 6}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${gx + 34},${gy} ${xY},${gy} ${xY},94" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<path d="M ${gx} ${gy - 12} L ${gx + 14} ${gy - 12} A 12 12 0 0 1 ${gx + 14} ${gy + 12} L ${gx} ${gy + 12} Z" fill="${gateFill}" stroke="${gateStroke}" stroke-width="1.4" />`;
      s += `<circle cx="${gx + 30}" cy="${gy}" r="3.5" fill="#21262f" stroke="${gateStroke}" stroke-width="1.4" />`;
      s += `<text x="${gx + 11}" y="${gy + 3.5}" text-anchor="middle" fill="${gateStroke}" font-size="9.5" font-weight="700" font-family="${MONO_FONT}">${g}</text>`;
    });

    // 下排门1 (1=1A, 2=1B -> 3=1Y), 门2 (4=2A, 5=2B -> 6=2Y)
    [
      { g: 'G1', xA: cols[0], xB: cols[1], xY: cols[2], gx: cols[1] + 10, gy: 168 },
      { g: 'G2', xA: cols[3], xB: cols[4], xY: cols[5], gx: cols[4] + 10, gy: 168 }
    ].forEach(({ g, xA, xB, xY, gx, gy }) => {
      s += `<polyline points="${xA},184 ${xA},${gy - 6} ${gx},${gy - 6}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${xB},184 ${xB},${gy + 6} ${gx},${gy + 6}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${gx + 34},${gy} ${xY},${gy} ${xY},184" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<path d="M ${gx} ${gy - 12} L ${gx + 14} ${gy - 12} A 12 12 0 0 1 ${gx + 14} ${gy + 12} L ${gx} ${gy + 12} Z" fill="${gateFill}" stroke="${gateStroke}" stroke-width="1.4" />`;
      s += `<circle cx="${gx + 30}" cy="${gy}" r="3.5" fill="#21262f" stroke="${gateStroke}" stroke-width="1.4" />`;
      s += `<text x="${gx + 11}" y="${gy + 3.5}" text-anchor="middle" fill="${gateStroke}" font-size="9.5" font-weight="700" font-family="${MONO_FONT}">${g}</text>`;
    });

    s += '</g>';
    return s;
  }

  // 74HC04 & 74LS04: 6 × IEEE 反相器（三角形 + 气泡），全片从左到右零交叉
  function renderHexInverterGhostOverlay(cols) {
    const wireCol = 'rgba(203, 213, 225, 0.28)';
    const gateStroke = 'rgba(226, 232, 240, 0.38)';
    const gateFill = 'rgba(226, 232, 240, 0.04)';
    let s = '<g id="ghost-gate-overlay" pointer-events="none">';

    // 上排：13->12 (门6), 11->10 (门5), 9->8 (门4)
    [
      { g: '6', xA: cols[1], xY: cols[2], gy: 112 },
      { g: '5', xA: cols[3], xY: cols[4], gy: 112 },
      { g: '4', xA: cols[5], xY: cols[6], gy: 112 }
    ].forEach(({ g, xA, xY, gy }) => {
      const mid = (xA + xY) / 2;
      const tx = mid - 14.5;
      s += `<polyline points="${xA},94 ${xA},${gy} ${tx.toFixed(1)},${gy}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${(tx + 29).toFixed(1)},${gy} ${xY},${gy} ${xY},94" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polygon points="${tx.toFixed(1)},${gy - 11} ${(tx + 22).toFixed(1)},${gy} ${tx.toFixed(1)},${gy + 11}" fill="${gateFill}" stroke="${gateStroke}" stroke-width="1.4" />`;
      s += `<circle cx="${(tx + 25.5).toFixed(1)}" cy="${gy}" r="3.5" fill="#21262f" stroke="${gateStroke}" stroke-width="1.4" />`;
      s += `<text x="${(tx + 7.5).toFixed(1)}" y="${gy + 3.2}" text-anchor="middle" fill="${gateStroke}" font-size="9" font-weight="700" font-family="${MONO_FONT}">${g}</text>`;
    });

    // 下排：1->2 (门1), 3->4 (门2), 5->6 (门3)
    [
      { g: '1', xA: cols[0], xY: cols[1], gy: 168 },
      { g: '2', xA: cols[2], xY: cols[3], gy: 168 },
      { g: '3', xA: cols[4], xY: cols[5], gy: 168 }
    ].forEach(({ g, xA, xY, gy }) => {
      const mid = (xA + xY) / 2;
      const tx = mid - 14.5;
      s += `<polyline points="${xA},184 ${xA},${gy} ${tx.toFixed(1)},${gy}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${(tx + 29).toFixed(1)},${gy} ${xY},${gy} ${xY},184" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polygon points="${tx.toFixed(1)},${gy - 11} ${(tx + 22).toFixed(1)},${gy} ${tx.toFixed(1)},${gy + 11}" fill="${gateFill}" stroke="${gateStroke}" stroke-width="1.4" />`;
      s += `<circle cx="${(tx + 25.5).toFixed(1)}" cy="${gy}" r="3.5" fill="#21262f" stroke="${gateStroke}" stroke-width="1.4" />`;
      s += `<text x="${(tx + 7.5).toFixed(1)}" y="${gy + 3.2}" text-anchor="middle" fill="${gateStroke}" font-size="9" font-weight="700" font-family="${MONO_FONT}">${g}</text>`;
    });

    s += '</g>';
    return s;
  }

  // 74HC20: 2 × 4输入 IEEE NAND 门（分层嵌套零交叉走线 + 3/11 脚 × NC 标注）
  function render74HC20GhostOverlay(cols) {
    const wireCol = 'rgba(203, 213, 225, 0.28)';
    const gateStroke = 'rgba(226, 232, 240, 0.38)';
    const gateFill = 'rgba(226, 232, 240, 0.04)';
    const ncCol = 'rgba(251, 191, 36, 0.52)';
    let s = '<g id="ghost-gate-overlay" pointer-events="none">';

    // 上排门 G2: 13(2D), 12(2C), [11=NC], 10(2B), 9(2A) -> 8(2Y)
    const g2x = cols[5] + 11;
    const g2y = 111;
    // 由近及远逐层加深（y=102, 108, 114, 120），严格平面零交叉
    s += `<polyline points="${cols[5]},94 ${cols[5]},${g2y - 9} ${g2x},${g2y - 9}" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<polyline points="${cols[4]},94 ${cols[4]},${g2y - 3} ${g2x},${g2y - 3}" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<polyline points="${cols[2]},94 ${cols[2]},${g2y + 3} ${g2x},${g2y + 3}" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<polyline points="${cols[1]},94 ${cols[1]},${g2y + 9} ${g2x},${g2y + 9}" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<polyline points="${g2x + 36},${g2y} ${cols[6]},${g2y} ${cols[6]},94" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<path d="M ${g2x} ${g2y - 13} L ${g2x + 16} ${g2y - 13} A 13 13 0 0 1 ${g2x + 16} ${g2y + 13} L ${g2x} ${g2y + 13} Z" fill="${gateFill}" stroke="${gateStroke}" stroke-width="1.4" />`;
    s += `<circle cx="${g2x + 32.5}" cy="${g2y}" r="3.5" fill="#21262f" stroke="${gateStroke}" stroke-width="1.4" />`;
    s += `<text x="${g2x + 12}" y="${g2y + 3.5}" text-anchor="middle" fill="${gateStroke}" font-size="9.5" font-weight="700" font-family="${MONO_FONT}">G2</text>`;

    // Pin 11 (cols[3]) 悬空 × NC 标记（位于 y=102 空区，远离 y=114/120 走线）
    const nc11x = cols[3];
    s += `<line x1="${nc11x}" y1="94" x2="${nc11x}" y2="99" stroke="${ncCol}" stroke-width="1.2" stroke-dasharray="2 2" />`;
    s += `<path d="M ${nc11x - 3.5} 99.5 L ${nc11x + 3.5} 106.5 M ${nc11x + 3.5} 99.5 L ${nc11x - 3.5} 106.5" stroke="${ncCol}" stroke-width="1.3" />`;
    s += `<text x="${nc11x + 14}" y="106" text-anchor="middle" fill="${ncCol}" font-size="8.5" font-weight="700" font-family="${MONO_FONT}">NC</text>`;

    // 下排门 G1: 1(1A), 2(1B), [3=NC], 4(1C), 5(1D) -> 6(1Y)
    const g1x = cols[4] + 11;
    const g1y = 167;
    // 由近及远逐层抬高（y=176, 170, 164, 158），严格平面零交叉
    s += `<polyline points="${cols[4]},184 ${cols[4]},${g1y + 9} ${g1x},${g1y + 9}" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<polyline points="${cols[3]},184 ${cols[3]},${g1y + 3} ${g1x},${g1y + 3}" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<polyline points="${cols[1]},184 ${cols[1]},${g1y - 3} ${g1x},${g1y - 3}" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<polyline points="${cols[0]},184 ${cols[0]},${g1y - 9} ${g1x},${g1y - 9}" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<polyline points="${g1x + 36},${g1y} ${cols[5]},${g1y} ${cols[5]},184" fill="none" stroke="${wireCol}" stroke-width="1.35" />`;
    s += `<path d="M ${g1x} ${g1y - 13} L ${g1x + 16} ${g1y - 13} A 13 13 0 0 1 ${g1x + 16} ${g1y + 13} L ${g1x} ${g1y + 13} Z" fill="${gateFill}" stroke="${gateStroke}" stroke-width="1.4" />`;
    s += `<circle cx="${g1x + 32.5}" cy="${g1y}" r="3.5" fill="#21262f" stroke="${gateStroke}" stroke-width="1.4" />`;
    s += `<text x="${g1x + 12}" y="${g1y + 3.5}" text-anchor="middle" fill="${gateStroke}" font-size="9.5" font-weight="700" font-family="${MONO_FONT}">G1</text>`;

    // Pin 3 (cols[2]) 悬空 × NC 标记（位于 y=175 空区，远离 y=164/158 走线）
    const nc3x = cols[2];
    s += `<line x1="${nc3x}" y1="184" x2="${nc3x}" y2="179" stroke="${ncCol}" stroke-width="1.2" stroke-dasharray="2 2" />`;
    s += `<path d="M ${nc3x - 3.5} 171.5 L ${nc3x + 3.5} 178.5 M ${nc3x + 3.5} 171.5 L ${nc3x - 3.5} 178.5" stroke="${ncCol}" stroke-width="1.3" />`;
    s += `<text x="${nc3x + 14}" y="178" text-anchor="middle" fill="${ncCol}" font-size="8.5" font-weight="700" font-family="${MONO_FONT}">NC</text>`;

    s += '</g>';
    return s;
  }

  // 74HC86: 4 × 2输入 IEEE XOR 门（双曲后弧 + 尖头新月，与 74HC00 同引脚，零交叉）
  function render74HC86GhostOverlay(cols) {
    const wireCol = 'rgba(203, 213, 225, 0.28)';
    const gateStroke = 'rgba(226, 232, 240, 0.38)';
    const gateFill = 'rgba(226, 232, 240, 0.04)';
    let s = '<g id="ghost-gate-overlay" pointer-events="none">';

    function drawXorGate(gx, gy, label) {
      let g = '';
      // 后置特征双弧
      g += `<path d="M ${gx} ${gy - 12} Q ${gx + 7} ${gy} ${gx} ${gy + 12}" fill="none" stroke="${gateStroke}" stroke-width="1.4" />`;
      // 新月形尖头异或门本体
      g += `<path d="M ${gx + 5} ${gy - 12} L ${gx + 14} ${gy - 12} Q ${gx + 26} ${gy - 12} ${gx + 34} ${gy} Q ${gx + 26} ${gy + 12} ${gx + 14} ${gy + 12} L ${gx + 5} ${gy + 12} Q ${gx + 12} ${gy} ${gx + 5} ${gy - 12} Z" fill="${gateFill}" stroke="${gateStroke}" stroke-width="1.4" />`;
      g += `<text x="${gx + 17.5}" y="${gy + 3.5}" text-anchor="middle" fill="${gateStroke}" font-size="9" font-weight="700" font-family="${MONO_FONT}">${label}</text>`;
      return g;
    }

    // 上排门4 (13=4B, 12=4A -> 11=4Y), 门3 (10=3B, 9=3A -> 8=3Y)
    [
      { g: 'G4', xB: cols[1], xA: cols[2], xY: cols[3], gx: cols[2] + 9, gy: 112 },
      { g: 'G3', xB: cols[4], xA: cols[5], xY: cols[6], gx: cols[5] + 9, gy: 112 }
    ].forEach(({ g, xB, xA, xY, gx, gy }) => {
      s += `<polyline points="${xB},94 ${xB},${gy + 6} ${gx + 7.5},${gy + 6}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${xA},94 ${xA},${gy - 6} ${gx + 7.5},${gy - 6}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${gx + 34},${gy} ${xY},${gy} ${xY},94" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += drawXorGate(gx, gy, g);
    });

    // 下排门1 (1=1A, 2=1B -> 3=1Y), 门2 (4=2A, 5=2B -> 6=2Y)
    [
      { g: 'G1', xA: cols[0], xB: cols[1], xY: cols[2], gx: cols[1] + 9, gy: 168 },
      { g: 'G2', xA: cols[3], xB: cols[4], xY: cols[5], gx: cols[4] + 9, gy: 168 }
    ].forEach(({ g, xA, xB, xY, gx, gy }) => {
      s += `<polyline points="${xA},184 ${xA},${gy - 6} ${gx + 7.5},${gy - 6}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${xB},184 ${xB},${gy + 6} ${gx + 7.5},${gy + 6}" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += `<polyline points="${gx + 34},${gy} ${xY},${gy} ${xY},184" fill="none" stroke="${wireCol}" stroke-width="1.4" />`;
      s += drawXorGate(gx, gy, g);
    });

    s += '</g>';
    return s;
  }

  function renderGhostOverlayForChip(chipId, cols) {
    if (chipId === '74HC00') return render74HC00GhostOverlay(cols);
    if (chipId === '74HC04' || chipId === '74LS04') return renderHexInverterGhostOverlay(cols);
    if (chipId === '74HC20') return render74HC20GhostOverlay(cols);
    if (chipId === '74HC86') return render74HC86GhostOverlay(cols);
    return '';
  }

  /* ========================================================================
     2. SM4205 10-PIN 共阴极七段数码管拟物本体渲染
     ======================================================================== */

  function renderSM4205SVG(chip, opts) {
    const options = opts || {};
    const levels = options.levels || {};
    const comGrounded = options.comGrounded !== false; // false -> 模拟 3/8 脚悬空全灭故障

    const width = 540;
    const height = 292;
    const bodyX = 122;
    const bodyW = 296;
    const cols = [166, 218, 270, 322, 374];

    // 引脚到段位映射: 7=a, 6=b, 4=c, 2=d, 1=e, 9=f, 10=g, 5=dp
    const segPinMap = { a: 7, b: 6, c: 4, d: 2, e: 1, f: 9, g: 10, dp: 5 };
    function isSegLit(key) {
      if (!comGrounded) return false;
      const p = segPinMap[key];
      return Boolean(levels && levels[p]);
    }

    let leadsHtml = '';
    let numsHtml = '';
    let labelsHtml = '';
    const lblColor = 'var(--text-main)';

    // 上排 5 脚: 10:g, 9:f, 8:COM-, 7:a, 6:b
    chip.topPins.forEach((p, i) => {
      const cx = cols[i];
      const comFault = !comGrounded && p.role === 'gnd';
      const dot = dotColorForPin(p, levels, comFault);
      const valKnown = Object.prototype.hasOwnProperty.call(levels, p.pin) || comFault;

      leadsHtml += `<rect x="${cx - 7}" y="49" width="14" height="15" rx="1" fill="url(#smTinLead)" stroke="#475569" stroke-width="0.8" />`;
      leadsHtml += `<rect x="${cx - 4.5}" y="37" width="9" height="14" rx="1" fill="url(#smTinLead)" stroke="#475569" stroke-width="0.8" />`;

      labelsHtml += `<circle cx="${cx}" cy="32" r="3.6" fill="${dot}" />`;
      if (valKnown) {
        labelsHtml += `<circle cx="${cx}" cy="32" r="6.5" fill="${dot}" opacity="0.24" />`;
      }

      numsHtml += `<text x="${cx}" y="84" text-anchor="middle" fill="${comFault ? '#fbbf24' : '#94a3b8'}" font-size="11.5" font-weight="700" font-family="${MONO_FONT}">${p.pin}</text>`;
      labelsHtml += `<text x="${cx}" y="20" text-anchor="middle" fill="${lblColor}" font-size="12" font-weight="700" font-family="${MONO_FONT}">${p.name}</text>`;
    });

    // 下排 5 脚: 1:e, 2:d, 3:COM-, 4:c, 5:dp
    chip.botPins.forEach((p, i) => {
      const cx = cols[i];
      const comFault = !comGrounded && p.role === 'gnd';
      const dot = dotColorForPin(p, levels, comFault);
      const valKnown = Object.prototype.hasOwnProperty.call(levels, p.pin) || comFault;

      leadsHtml += `<rect x="${cx - 7}" y="214" width="14" height="15" rx="1" fill="url(#smTinLead)" stroke="#475569" stroke-width="0.8" />`;
      leadsHtml += `<rect x="${cx - 4.5}" y="227" width="9" height="14" rx="1" fill="url(#smTinLead)" stroke="#475569" stroke-width="0.8" />`;

      labelsHtml += `<circle cx="${cx}" cy="246" r="3.6" fill="${dot}" />`;
      if (valKnown) {
        labelsHtml += `<circle cx="${cx}" cy="246" r="6.5" fill="${dot}" opacity="0.24" />`;
      }

      numsHtml += `<text x="${cx}" y="203" text-anchor="middle" fill="${comFault ? '#fbbf24' : '#94a3b8'}" font-size="11.5" font-weight="700" font-family="${MONO_FONT}">${p.pin}</text>`;
      labelsHtml += `<text x="${cx}" y="266" text-anchor="middle" fill="${lblColor}" font-size="12" font-weight="700" font-family="${MONO_FONT}">${p.name}</text>`;
    });

    const smHitSvg = renderPinHitRects(chip.topPins, cols, 6, 58, 24) + renderPinHitRects(chip.botPins, cols, 214, 58, 24);
    const smSpecSvg = renderSpecCaption('VF ≈ 1.9V · 共阴极 CC · 3/8:COM- 接 GND', width / 2, 285);

    // 七段 LED 发光多边形（居中光学窗 x=218..322, y=88..190）
    let segsHtml = '<g transform="translate(265,139) skewX(-6) scale(0.84) translate(-30,-50)">';
    SEG_POLYS.forEach(({ key, pts }) => {
      const lit = isSegLit(key);
      if (lit) {
        segsHtml += `<polygon points="${pts}" fill="#ff221a" stroke="#ff7a73" stroke-width="0.65" filter="url(#sm4205LedGlow)" />`;
      } else {
        segsHtml += `<polygon points="${pts}" fill="#232730" stroke="#161920" stroke-width="0.7" />`;
      }
    });
    segsHtml += '</g>';

    // 小数点 dp
    const dpLit = isSegLit('dp');
    segsHtml += dpLit
      ? `<circle cx="300" cy="174" r="4.1" fill="#ff221a" stroke="#ff8a82" stroke-width="0.6" filter="url(#sm4205LedGlow)" />`
      : `<circle cx="300" cy="174" r="4.1" fill="#232730" stroke="#161920" stroke-width="0.7" />`;

    // 光学窗内微缩段位字母提示（随点亮状态同步提亮）
    const segLabelPos = [
      { key: 'a',  x: 268, y: 97  },
      { key: 'b',  x: 300, y: 122 },
      { key: 'c',  x: 296, y: 158 },
      { key: 'd',  x: 262, y: 187 },
      { key: 'e',  x: 231, y: 158 },
      { key: 'f',  x: 235, y: 122 },
      { key: 'g',  x: 227, y: 141 },
      { key: 'dp', x: 311, y: 185 }
    ];
    let segLettersHtml = '';
    segLabelPos.forEach(({ key, x, y }) => {
      const lit = isSegLit(key);
      segLettersHtml += `<text x="${x}" y="${y}" text-anchor="middle" fill="${lit ? '#ff8a82' : '#4b5563'}" font-size="${key === 'dp' ? 7.5 : 8.5}" font-weight="700" font-family="${MONO_FONT}">${key}</text>`;
    });

    // 右侧 COM 回路状态铭牌
    const statusHtml = comGrounded
      ? `
        <text x="366" y="128" text-anchor="middle" fill="#94a3b8" font-size="9" font-weight="700" font-family="${MONO_FONT}">COM (3,8)</text>
        <text x="366" y="143" text-anchor="middle" fill="#10b981" font-size="9.5" font-weight="800" font-family="${MONO_FONT}">● GND OK</text>
        <text x="366" y="158" text-anchor="middle" fill="#64748b" font-size="8.5" font-weight="600" font-family="${MONO_FONT}">高电平点亮</text>
      `
      : `
        <rect x="331" y="114" width="70" height="50" fill="rgba(245,158,11,0.12)" stroke="#f59e0b" stroke-width="1" stroke-dasharray="3 2" />
        <text x="366" y="131" text-anchor="middle" fill="#fbbf24" font-size="9.5" font-weight="800" font-family="${MONO_FONT}">COM 悬空</text>
        <text x="366" y="145" text-anchor="middle" fill="#f59e0b" font-size="8.5" font-weight="700" font-family="${MONO_FONT}">无接地回路</text>
        <text x="366" y="158" text-anchor="middle" fill="#ff4d45" font-size="8.5" font-weight="800" font-family="${MONO_FONT}">全段熄灭</text>
      `;

    return `
      <svg viewBox="0 0 ${width} ${height}" style="width:100%;min-width:440px;max-width:560px;display:block;margin:0 auto;user-select:none;" role="img" aria-label="${chip.model} 共阴极七段数码管实体图">
        <defs>
          <linearGradient id="smBodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#373e4b" />
            <stop offset="10%" stop-color="#222730" />
            <stop offset="90%" stop-color="#171b22" />
            <stop offset="100%" stop-color="#0f1217" />
          </linearGradient>
          <linearGradient id="smTinLead" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#7c8798" />
            <stop offset="30%" stop-color="#e2e8f0" />
            <stop offset="56%" stop-color="#f8fafc" />
            <stop offset="82%" stop-color="#94a3b8" />
            <stop offset="100%" stop-color="#64748b" />
          </linearGradient>
          <filter id="smDrop" x="-8%" y="-10%" width="116%" height="125%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000000" flood-opacity="0.34" />
          </filter>
          <filter id="sm4205LedGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- Layer 1: 上下各 5 根双阶金属引脚 -->
        <g>${leadsHtml}</g>

        <!-- Layer 2: SM4205 深黑面框封装本体 -->
        <g filter="url(#smDrop)">
          <rect x="${bodyX}" y="62" width="${bodyW}" height="154" rx="4" fill="url(#smBodyGrad)" stroke="#0d1015" stroke-width="1.5" />
          <!-- 拟物斜面倒角高光与暗边 -->
          <path d="M ${bodyX + 3} 213 L ${bodyX + 3} 65 L ${bodyX + bodyW - 3} 65" fill="none" stroke="#64748b" stroke-width="1.8" opacity="0.65" />
          <path d="M ${bodyX + bodyW - 3} 65 L ${bodyX + bodyW - 3} 213 L ${bodyX + 3} 213" fill="none" stroke="#080a0e" stroke-width="1.8" opacity="0.88" />
          <!-- 内凹亚光黑面板 -->
          <rect x="${bodyX + 9}" y="70" width="${bodyW - 18}" height="138" rx="2" fill="#181c24" stroke="#2c3340" stroke-width="1" />
          <!-- Pin 1 定位角圆点 -->
          <circle cx="${bodyX + 20}" cy="197" r="3.4" fill="#101319" stroke="#475569" stroke-width="1" />

          <!-- 左侧激光丝印 -->
          <text x="174" y="128" text-anchor="middle" fill="#e2e8f0" font-size="13" font-weight="800" letter-spacing="1.2" font-family="${MONO_FONT}">SM4205</text>
          <text x="174" y="143" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-weight="700" font-family="${MONO_FONT}">0.56" CC</text>
          <text x="174" y="158" text-anchor="middle" fill="#64748b" font-size="8.5" font-weight="600" font-family="${MONO_FONT}">共阴极 LED</text>

          <!-- 居中光学显示窗口 -->
          <rect x="218" y="88" width="104" height="102" rx="2" fill="#0b0d11" stroke="#2b313d" stroke-width="1.2" />
          ${segsHtml}
          ${segLettersHtml}

          <!-- 右侧 COM 回路状态 -->
          ${statusHtml}
        </g>

        <!-- Layer 3: 引脚编号 -->
        <g>${numsHtml}</g>

        <!-- Layer 4: 外侧引脚功能名 + 实时电平灯 -->
        <g>${labelsHtml}</g>

        <!-- Layer 5: 悬停 tooltip 命中区 + 规格丝印 -->
        <g>${smHitSvg}</g>
        ${smSpecSvg}
      </svg>
    `;
  }

  /* ========================================================================
     3. 主入口 1：renderChipSVG(chip, opts)
     ======================================================================== */

  /* ========================================================================
     2.5 引脚标注层：微标签 (+5V / 0V / ↑ / 空) · 悬停 tooltip · 规格丝印 · 功能分组括号
     ======================================================================== */

  const PIN_ROLE_DESC = {
    vcc: '+5V 电源输入', gnd: '0V 接地', nc: '空脚 NC，内部不连接',
    clk: '时钟输入（上升沿 ↑ 触发）', in: '信号输入', out: '信号输出',
    ctrl: '控制 / 使能', rco: '进位输出', q: '计数输出', ent: '计数使能',
    enp: '计数使能', load: '置数控制', clr: '清零控制', d: '并行数据输入'
  };

  const MICRO_TAGS = {
    vcc: { text: '+5V', color: '#fb7185', w: 25 },
    gnd: { text: '0V',  color: '#94a3b8', w: 21 },
    clk: { text: '↑',   color: '#ff6a1f', w: 17 },
    nc:  { text: '空',  color: '#fbbf24', w: 17 }
  };

  // 非门类 MSI / 时序芯片的功能分组括号（下标 = 该排引脚数组索引，从左到右）
  const PIN_BRACKETS = {
    '74HC138': {
      top: [{ from: 1, to: 7, label: '15–9: 低有效输出 Y0~Y6' }],
      bot: [{ from: 0, to: 2, label: '1–3: 地址 A0~A2' }, { from: 3, to: 5, label: '4–6: 使能 0-0-1' }]
    },
    '74HC153': {
      top: [{ from: 3, to: 6, label: '13–10: MUX2 倒序 C3→C0' }],
      bot: [{ from: 2, to: 5, label: '3–6: MUX1 倒序 C3→C0' }]
    },
    'SN74LS48': {
      top: [{ from: 3, to: 7, label: '13–9: 段输出 a→e' }],
      bot: [{ from: 2, to: 4, label: '3–5: 控制 全拉高' }]
    },
    '74HC74': {
      top: [{ from: 1, to: 6, label: '13–8: FF2 (同序)' }],
      bot: [{ from: 0, to: 5, label: '1–6: FF1 (清·数·钟·置·Q·Q̄)' }]
    },
    '74HC161': {
      top: [{ from: 2, to: 5, label: '14–11: 输出 QA~QD' }],
      bot: [{ from: 2, to: 5, label: '3–6: 预置 A~D' }]
    },
    '74HC191': {
      top: [{ from: 2, to: 5, label: '14:时钟↑  11:异步置数' }],
      bot: [{ from: 3, to: 4, label: '4:低使能 5:0加1减' }]
    },
    '74HC194': {
      top: [{ from: 1, to: 4, label: '15–12: 输出 QA~QD' }, { from: 6, to: 7, label: '10–9: 模式' }],
      bot: [{ from: 2, to: 5, label: '3–6: 并行 A~D' }]
    }
  };

  function escXml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function pinTooltipText(p) {
    let desc = PIN_ROLE_DESC[p.role] || '引脚';
    if (p.over === 'all') desc += ' · 低电平有效';
    if (p.over === 'u') desc += ' · 0=加计数 / 1=减计数';
    return 'Pin ' + p.pin + ': ' + p.name + ' (' + desc + ')';
  }

  // 透明命中区 + 原生 <title> 悬停提示
  function renderPinHitRects(pins, cols, y, h, halfW) {
    let s = '';
    pins.forEach((p, i) => {
      s += `<g><title>${escXml(pinTooltipText(p))}</title><rect x="${cols[i] - halfW}" y="${y}" width="${halfW * 2}" height="${h}" fill="transparent" /></g>`;
    });
    return s;
  }

  function renderMicroTag(cx, baseY, role) {
    const t = MICRO_TAGS[role];
    if (!t) return '';
    return `<rect x="${(cx - t.w / 2).toFixed(1)}" y="${(baseY - 8.5).toFixed(1)}" width="${t.w}" height="11" rx="2" fill="${t.color}" fill-opacity="0.16" stroke="${t.color}" stroke-opacity="0.7" stroke-width="0.8" />` +
      `<text x="${cx}" y="${baseY}" text-anchor="middle" fill="${t.color}" font-size="9" font-weight="800" font-family="${MONO_FONT}">${t.text}</text>`;
  }

  function renderPinBrackets(cfg, cols) {
    const line = 'rgba(148,163,184,0.42)';
    const txt = 'rgba(148,163,184,0.82)';
    let s = '<g pointer-events="none">';
    (cfg.top || []).forEach((b) => {
      const x1 = cols[b.from] - 11;
      const x2 = cols[b.to] + 11;
      s += `<polyline points="${x1},123 ${x1},120 ${x2},120 ${x2},123" fill="none" stroke="${line}" stroke-width="1" />`;
      s += `<text x="${((x1 + x2) / 2).toFixed(1)}" y="117" text-anchor="middle" fill="${txt}" font-size="9.5" font-weight="600" font-family="${MONO_FONT}">${escXml(b.label)}</text>`;
    });
    (cfg.bot || []).forEach((b) => {
      const x1 = cols[b.from] - 11;
      const x2 = cols[b.to] + 11;
      s += `<polyline points="${x1},157 ${x1},160 ${x2},160 ${x2},157" fill="none" stroke="${line}" stroke-width="1" />`;
      s += `<text x="${((x1 + x2) / 2).toFixed(1)}" y="171" text-anchor="middle" fill="${txt}" font-size="9.5" font-weight="600" font-family="${MONO_FONT}">${escXml(b.label)}</text>`;
    });
    s += '</g>';
    return s;
  }

  function buildSpecLine(chip) {
    const all = (chip.topPins || []).concat(chip.botPins || []);
    const vccP = all.find((p) => p.role === 'vcc');
    const gndP = all.find((p) => p.role === 'gnd');
    const pinTxt = (vccP ? vccP.pin : '?') + ':VCC / ' + (gndP ? gndP.pin : '?') + ':GND';
    if (chip.tech === 'TTL') {
      let t = 'VCC: 4.75–5.25V (严格 +5V) · TTL · ' + pinTxt;
      if (chip.id === '74LS04') t += ' · IOH -0.4mA / IOL 8mA';
      if (chip.id === 'SN74LS48') t += ' · 内置 2kΩ 上拉';
      return t;
    }
    return 'VCC: 2.0–6.0V (典型 +5V) · CMOS · ' + pinTxt;
  }

  function renderSpecCaption(text, cx, y) {
    return `<text x="${cx}" y="${y}" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-weight="600" letter-spacing="0.3" font-family="${MONO_FONT}">${escXml(text)}</text>`;
  }

  function renderChipSVG(chip, opts) {
    if (chip && chip.id === 'SM4205') {
      return renderSM4205SVG(chip, opts);
    }

    const options = opts || {};
    const levels = options.levels || {};
    const showGhost = Boolean(options.showGhost && GHOST_GATE_IDS[chip.id]);

    const count = chip.topPins.length; // 7 (DIP-14) or 8 (DIP-16)
    const width = 540;
    const height = 292;
    const bodyX = 24;
    const bodyW = width - 48; // 492
    const step = (bodyW - 76) / Math.max(count - 1, 1);
    const cols = Array.from({ length: count }, (_, i) => Math.round(bodyX + 38 + i * step));

    let leadsHtml = '';
    let numsHtml = '';
    let labelsHtml = '';
    const lblColor = 'var(--text-main)';

    // 上排引脚
    chip.topPins.forEach((p, i) => {
      const cx = cols[i];
      const isNc = p.role === 'nc';
      const dot = dotColorForPin(p, levels, false);
      const valKnown = Object.prototype.hasOwnProperty.call(levels, p.pin);

      leadsHtml += `<rect x="${cx - 8}" y="53" width="16" height="15" rx="1" fill="${isNc ? '#475569' : 'url(#tinLead)'}" stroke="#475569" stroke-width="0.8" ${isNc ? 'stroke-dasharray="2 2" opacity="0.5"' : ''} />`;
      leadsHtml += `<rect x="${cx - 5}" y="40" width="10" height="15" rx="1" fill="${isNc ? '#475569' : 'url(#tinLead)'}" stroke="#475569" stroke-width="0.8" ${isNc ? 'stroke-dasharray="2 2" opacity="0.5"' : ''} />`;

      labelsHtml += `<circle cx="${cx}" cy="35" r="3.6" fill="${dot}" />`;
      if (valKnown) {
        labelsHtml += `<circle cx="${cx}" cy="35" r="6.5" fill="${dot}" opacity="0.22" />`;
      }

      numsHtml += `<text x="${cx}" y="92" text-anchor="middle" fill="${isNc ? '#fbbf24' : '#cbd5e1'}" font-size="12" font-weight="700" font-family="${MONO_FONT}">${p.pin}</text>`;

      labelsHtml += `<text x="${cx}" y="23" text-anchor="middle" fill="${lblColor}" font-size="12" font-weight="700" font-family="${MONO_FONT}">${p.name}</text>`;
      labelsHtml += drawOverlineSvg(cx, 23, p.name, p.over, lblColor);
    });

    // 下排引脚
    chip.botPins.forEach((p, i) => {
      const cx = cols[i];
      const isNc = p.role === 'nc';
      const dot = dotColorForPin(p, levels, false);
      const valKnown = Object.prototype.hasOwnProperty.call(levels, p.pin);

      leadsHtml += `<rect x="${cx - 8}" y="210" width="16" height="15" rx="1" fill="${isNc ? '#475569' : 'url(#tinLead)'}" stroke="#475569" stroke-width="0.8" ${isNc ? 'stroke-dasharray="2 2" opacity="0.5"' : ''} />`;
      leadsHtml += `<rect x="${cx - 5}" y="223" width="10" height="15" rx="1" fill="${isNc ? '#475569' : 'url(#tinLead)'}" stroke="#475569" stroke-width="0.8" ${isNc ? 'stroke-dasharray="2 2" opacity="0.5"' : ''} />`;

      labelsHtml += `<circle cx="${cx}" cy="243" r="3.6" fill="${dot}" />`;
      if (valKnown) {
        labelsHtml += `<circle cx="${cx}" cy="243" r="6.5" fill="${dot}" opacity="0.22" />`;
      }

      numsHtml += `<text x="${cx}" y="196" text-anchor="middle" fill="${isNc ? '#fbbf24' : '#cbd5e1'}" font-size="12" font-weight="700" font-family="${MONO_FONT}">${p.pin}</text>`;

      labelsHtml += `<text x="${cx}" y="264" text-anchor="middle" fill="${lblColor}" font-size="12" font-weight="700" font-family="${MONO_FONT}">${p.name}</text>`;
      labelsHtml += drawOverlineSvg(cx, 264, p.name, p.over, lblColor);
    });

    const ghostSvg = showGhost ? renderGhostOverlayForChip(chip.id, cols) : '';
    const bracketCfg = !showGhost ? (PIN_BRACKETS[chip.id] || null) : null;
    let annotSvg = '';
    chip.topPins.forEach((p, i) => {
      if (showGhost && p.role === 'nc') return;
      annotSvg += renderMicroTag(cols[i], 104, p.role);
    });
    chip.botPins.forEach((p, i) => {
      if (showGhost && p.role === 'nc') return;
      annotSvg += renderMicroTag(cols[i], 183, p.role);
    });
    if (bracketCfg) annotSvg += renderPinBrackets(bracketCfg, cols);
    const hitSvg = renderPinHitRects(chip.topPins, cols, 8, 60, 22) + renderPinHitRects(chip.botPins, cols, 208, 62, 22);
    const specSvg = renderSpecCaption(buildSpecLine(chip), width / 2, 284);
    const titleY = showGhost ? 144 : (bracketCfg ? 140 : 138);
    const titleOp = showGhost ? '0.68' : '0.94';
    const subSvg = showGhost
      ? ''
      : `<text x="${width / 2}" y="${bracketCfg ? 155 : 159}" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-weight="600" letter-spacing="1.4" font-family="${MONO_FONT}">${chip.subtitle}</text>`;

    return `
      <svg viewBox="0 0 ${width} ${height}" style="width:100%;min-width:440px;max-width:560px;display:block;margin:0 auto;user-select:none;" role="img" aria-label="${chip.model} 引脚实体图">
        <defs>
          <linearGradient id="epoxyMain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#363c48" />
            <stop offset="12%" stop-color="#252a33" />
            <stop offset="88%" stop-color="#1a1e26" />
            <stop offset="100%" stop-color="#11141a" />
          </linearGradient>
          <linearGradient id="tinLead" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#7c8798" />
            <stop offset="30%" stop-color="#e2e8f0" />
            <stop offset="56%" stop-color="#f8fafc" />
            <stop offset="82%" stop-color="#94a3b8" />
            <stop offset="100%" stop-color="#64748b" />
          </linearGradient>
          <radialGradient id="notchShade" cx="25%" cy="50%" r="75%">
            <stop offset="0%" stop-color="#090c10" />
            <stop offset="80%" stop-color="#161b22" />
            <stop offset="100%" stop-color="#334155" />
          </radialGradient>
          <filter id="icDrop" x="-5%" y="-10%" width="110%" height="125%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000000" flood-opacity="0.32" />
          </filter>
        </defs>

        <!-- Layer 1: 双阶镀锡金属脚 -->
        <g>${leadsHtml}</g>

        <!-- Layer 2: 3D 斜面倒角环氧树脂本体 -->
        <g filter="url(#icDrop)">
          <rect x="${bodyX}" y="66" width="${bodyW}" height="146" rx="6" fill="url(#epoxyMain)" stroke="#0f1218" stroke-width="1.5" />
          <path d="M ${bodyX + 4} 208 L ${bodyX + 4} 70 L ${bodyX + bodyW - 4} 70" fill="none" stroke="#5a6578" stroke-width="2" opacity="0.65" />
          <path d="M ${bodyX + bodyW - 4} 70 L ${bodyX + bodyW - 4} 208 L ${bodyX + 4} 208" fill="none" stroke="#090b0f" stroke-width="2" opacity="0.85" />
          <rect x="${bodyX + 10}" y="76" width="${bodyW - 20}" height="126" rx="3" fill="#21262f" stroke="#2f3644" stroke-width="1" />

          <path d="M ${bodyX} 120 A 19 19 0 0 1 ${bodyX} 158 Z" fill="url(#notchShade)" stroke="#475569" stroke-width="1.2" />
          <circle cx="${bodyX + 24}" cy="186" r="4.8" fill="#13171e" stroke="#475569" stroke-width="1" />

          ${ghostSvg}
          ${annotSvg}

          <text x="${width / 2}" y="${titleY}" text-anchor="middle" fill="#e2e8f0" font-size="${showGhost ? 17 : 22}" font-weight="800" letter-spacing="2.6" opacity="${titleOp}" font-family="${MONO_FONT}">${chip.silkscreen}</text>
          ${subSvg}
        </g>

        <!-- Layer 3: 芯片边缘引脚数字（最上层，绝不遮挡） -->
        <g>${numsHtml}</g>

        <!-- Layer 4: 外侧引脚规范名 + 上划线 + 电平灯 -->
        <g>${labelsHtml}</g>

        <!-- Layer 5: 悬停 tooltip 命中区 + 电压规格丝印 -->
        <g>${hitSvg}</g>
        ${specSvg}
      </svg>
    `;
  }

  /* ========================================================================
     4. 主入口 2：renderGbSymbolSVG(chipId)
        全 13 器件 GB/T 4728 / IEC 矩形教材逻辑符号（88×56，瑞士国际主义制图）
     ======================================================================== */

  function renderGbSymbolSVG(chipId) {
    const RED = 'var(--accent, #E62017)';
    let body = '';

    switch (chipId) {
      case '74HC00':
        // 矩形 & 框，2 左入 + 右红气泡
        body = `
          <rect x="24" y="10" width="34" height="36" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="20" x2="24" y2="20" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="36" x2="24" y2="36" stroke="currentColor" stroke-width="1.5" />
          <circle cx="61.5" cy="28" r="3.5" fill="none" stroke="${RED}" stroke-width="1.5" />
          <line x1="65" y1="28" x2="82" y2="28" stroke="currentColor" stroke-width="1.5" />
          <text x="41" y="33.5" text-anchor="middle" fill="currentColor" font-size="16" font-weight="800" font-family="${MONO_FONT}">&amp;</text>
          <text x="55" y="43.5" text-anchor="end" fill="currentColor" opacity="0.5" font-size="7.5" font-weight="700" font-family="${MONO_FONT}">×4</text>
        `;
        break;

      case '74HC04':
        // 矩形 1 框，1 左入 + 右红气泡 + ×6
        body = `
          <rect x="24" y="10" width="34" height="36" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="28" x2="24" y2="28" stroke="currentColor" stroke-width="1.5" />
          <circle cx="61.5" cy="28" r="3.5" fill="none" stroke="${RED}" stroke-width="1.5" />
          <line x1="65" y1="28" x2="82" y2="28" stroke="currentColor" stroke-width="1.5" />
          <text x="41" y="33.5" text-anchor="middle" fill="currentColor" font-size="16" font-weight="800" font-family="${MONO_FONT}">1</text>
          <text x="55" y="43.5" text-anchor="end" fill="currentColor" opacity="0.5" font-size="7.5" font-weight="700" font-family="${MONO_FONT}">×6</text>
        `;
        break;

      case '74LS04':
        // 矩形 1 框 + 右红气泡 + 右上角瑞士红 TTL 徽标以区分 HC04
        body = `
          <rect x="24" y="10" width="34" height="36" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="28" x2="24" y2="28" stroke="currentColor" stroke-width="1.5" />
          <circle cx="61.5" cy="28" r="3.5" fill="none" stroke="${RED}" stroke-width="1.5" />
          <line x1="65" y1="28" x2="82" y2="28" stroke="currentColor" stroke-width="1.5" />
          <text x="41" y="33.5" text-anchor="middle" fill="currentColor" font-size="16" font-weight="800" font-family="${MONO_FONT}">1</text>
          <text x="55" y="43.5" text-anchor="end" fill="currentColor" opacity="0.5" font-size="7.5" font-weight="700" font-family="${MONO_FONT}">×6</text>
          <rect x="61" y="4" width="23" height="11" fill="${RED}" />
          <text x="72.5" y="12" text-anchor="middle" fill="#ffffff" font-size="7.5" font-weight="800" letter-spacing="0.4" font-family="${MONO_FONT}">TTL</text>
        `;
        break;

      case '74HC20':
        // 矩形 & 框，4 左入 + 右红气泡
        body = `
          <rect x="24" y="8" width="34" height="40" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="14.5" x2="24" y2="14.5" stroke="currentColor" stroke-width="1.4" />
          <line x1="6" y1="23.5" x2="24" y2="23.5" stroke="currentColor" stroke-width="1.4" />
          <line x1="6" y1="32.5" x2="24" y2="32.5" stroke="currentColor" stroke-width="1.4" />
          <line x1="6" y1="41.5" x2="24" y2="41.5" stroke="currentColor" stroke-width="1.4" />
          <circle cx="61.5" cy="28" r="3.5" fill="none" stroke="${RED}" stroke-width="1.5" />
          <line x1="65" y1="28" x2="82" y2="28" stroke="currentColor" stroke-width="1.5" />
          <text x="41" y="33.5" text-anchor="middle" fill="currentColor" font-size="16" font-weight="800" font-family="${MONO_FONT}">&amp;</text>
          <text x="55" y="45" text-anchor="end" fill="currentColor" opacity="0.5" font-size="7.5" font-weight="700" font-family="${MONO_FONT}">×2</text>
        `;
        break;

      case '74HC86':
        // 矩形 =1 框，2 左入 + 右出（无气泡）
        body = `
          <rect x="24" y="10" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="20" x2="24" y2="20" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="36" x2="24" y2="36" stroke="currentColor" stroke-width="1.5" />
          <line x1="60" y1="28" x2="82" y2="28" stroke="currentColor" stroke-width="1.5" />
          <text x="42" y="33" text-anchor="middle" fill="currentColor" font-size="15" font-weight="800" font-family="${MONO_FONT}">=1</text>
          <text x="57" y="43.5" text-anchor="end" fill="currentColor" opacity="0.5" font-size="7.5" font-weight="700" font-family="${MONO_FONT}">×4</text>
        `;
        break;

      case '74HC138':
        // 矩形 BIN/OCT (3/8) 译码器框：左 3 地址 + 使能（含低有效红气泡），右 4 路带红气泡
        body = `
          <rect x="22" y="5" width="42" height="46" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="13" x2="22" y2="13" stroke="currentColor" stroke-width="1.35" />
          <line x1="6" y1="21" x2="22" y2="21" stroke="currentColor" stroke-width="1.35" />
          <line x1="6" y1="29" x2="22" y2="29" stroke="currentColor" stroke-width="1.35" />
          <line x1="6" y1="38.5" x2="22" y2="38.5" stroke="currentColor" stroke-width="1.35" />
          <line x1="6" y1="45.5" x2="16.8" y2="45.5" stroke="currentColor" stroke-width="1.35" />
          <circle cx="19.4" cy="45.5" r="2.5" fill="none" stroke="${RED}" stroke-width="1.4" />
          <text x="43" y="16" text-anchor="middle" fill="currentColor" font-size="7.5" font-weight="800" font-family="${MONO_FONT}">BIN/OCT</text>
          <text x="43" y="31.5" text-anchor="middle" fill="currentColor" font-size="11" font-weight="800" font-family="${MONO_FONT}">3/8</text>
          <text x="25.5" y="45" fill="currentColor" opacity="0.7" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">EN</text>
          <circle cx="66.6" cy="13" r="2.5" fill="none" stroke="${RED}" stroke-width="1.4" />
          <line x1="69.2" y1="13" x2="82" y2="13" stroke="currentColor" stroke-width="1.35" />
          <circle cx="66.6" cy="23" r="2.5" fill="none" stroke="${RED}" stroke-width="1.4" />
          <line x1="69.2" y1="23" x2="82" y2="23" stroke="currentColor" stroke-width="1.35" />
          <circle cx="66.6" cy="33" r="2.5" fill="none" stroke="${RED}" stroke-width="1.4" />
          <line x1="69.2" y1="33" x2="82" y2="33" stroke="currentColor" stroke-width="1.35" />
          <circle cx="66.6" cy="43" r="2.5" fill="none" stroke="${RED}" stroke-width="1.4" />
          <line x1="69.2" y1="43" x2="82" y2="43" stroke="currentColor" stroke-width="1.35" />
          <text x="61.5" y="15.5" text-anchor="end" fill="currentColor" opacity="0.65" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">0</text>
          <text x="61.5" y="45.5" text-anchor="end" fill="currentColor" opacity="0.65" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">7</text>
        `;
        break;

      case '74HC153':
        // 矩形 MUX (4→1) 框：上控区 G(气泡)+S，下数据区 4入 -> Y
        body = `
          <rect x="22" y="5" width="44" height="46" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="22" y1="22.5" x2="66" y2="22.5" stroke="currentColor" stroke-width="1.1" />
          <line x1="6" y1="11" x2="16.8" y2="11" stroke="currentColor" stroke-width="1.35" />
          <circle cx="19.4" cy="11" r="2.5" fill="none" stroke="${RED}" stroke-width="1.4" />
          <line x1="6" y1="17.5" x2="22" y2="17.5" stroke="currentColor" stroke-width="1.35" />
          <text x="25" y="13.5" fill="currentColor" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">G</text>
          <text x="25" y="20" fill="currentColor" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">S</text>
          <text x="50" y="17" text-anchor="middle" fill="currentColor" font-size="9" font-weight="800" font-family="${MONO_FONT}">MUX</text>
          <line x1="6" y1="28.5" x2="22" y2="28.5" stroke="currentColor" stroke-width="1.3" />
          <line x1="6" y1="34.5" x2="22" y2="34.5" stroke="currentColor" stroke-width="1.3" />
          <line x1="6" y1="40.5" x2="22" y2="40.5" stroke="currentColor" stroke-width="1.3" />
          <line x1="6" y1="46.5" x2="22" y2="46.5" stroke="currentColor" stroke-width="1.3" />
          <text x="43" y="40.5" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="800" font-family="${MONO_FONT}">4→1</text>
          <line x1="66" y1="37" x2="82" y2="37" stroke="currentColor" stroke-width="1.5" />
          <text x="63" y="39.5" text-anchor="end" fill="${RED}" font-size="7.5" font-weight="800" font-family="${MONO_FONT}">Y</text>
        `;
        break;

      case 'SN74LS48':
        // 矩形 BCD/7 译码驱动框：左 4 路 BCD，右 7 路 a..g（高电平有效无气泡）
        body = `
          <rect x="21" y="6" width="46" height="44" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="15" x2="21" y2="15" stroke="currentColor" stroke-width="1.4" />
          <line x1="6" y1="23.5" x2="21" y2="23.5" stroke="currentColor" stroke-width="1.4" />
          <line x1="6" y1="32.5" x2="21" y2="32.5" stroke="currentColor" stroke-width="1.4" />
          <line x1="6" y1="41" x2="21" y2="41" stroke="currentColor" stroke-width="1.4" />
          <text x="44" y="25.5" text-anchor="middle" fill="currentColor" font-size="10" font-weight="800" font-family="${MONO_FONT}">BCD/7</text>
          <line x1="30" y1="30" x2="58" y2="30" stroke="currentColor" opacity="0.35" stroke-width="1" />
          <text x="44" y="40.5" text-anchor="middle" fill="${RED}" font-size="8" font-weight="800" font-family="${MONO_FONT}">a–g</text>
          <line x1="67" y1="11.5" x2="82" y2="11.5" stroke="currentColor" stroke-width="1.25" />
          <line x1="67" y1="17" x2="82" y2="17" stroke="currentColor" stroke-width="1.25" />
          <line x1="67" y1="22.5" x2="82" y2="22.5" stroke="currentColor" stroke-width="1.25" />
          <line x1="67" y1="28" x2="82" y2="28" stroke="currentColor" stroke-width="1.25" />
          <line x1="67" y1="33.5" x2="82" y2="33.5" stroke="currentColor" stroke-width="1.25" />
          <line x1="67" y1="39" x2="82" y2="39" stroke="currentColor" stroke-width="1.25" />
          <line x1="67" y1="44.5" x2="82" y2="44.5" stroke="currentColor" stroke-width="1.25" />
        `;
        break;

      case 'SM4205':
        // 迷你深黑框瑞士红发光 "8." 七段数码管图标
        body = `
          <line x1="30" y1="2" x2="30" y2="6" stroke="currentColor" stroke-width="1.3" />
          <line x1="37" y1="2" x2="37" y2="6" stroke="currentColor" stroke-width="1.3" />
          <line x1="44" y1="2" x2="44" y2="6" stroke="currentColor" stroke-width="1.3" />
          <line x1="51" y1="2" x2="51" y2="6" stroke="currentColor" stroke-width="1.3" />
          <line x1="58" y1="2" x2="58" y2="6" stroke="currentColor" stroke-width="1.3" />
          <line x1="30" y1="50" x2="30" y2="54" stroke="currentColor" stroke-width="1.3" />
          <line x1="37" y1="50" x2="37" y2="54" stroke="currentColor" stroke-width="1.3" />
          <line x1="44" y1="50" x2="44" y2="54" stroke="currentColor" stroke-width="1.3" />
          <line x1="51" y1="50" x2="51" y2="54" stroke="currentColor" stroke-width="1.3" />
          <line x1="58" y1="50" x2="58" y2="54" stroke="currentColor" stroke-width="1.3" />
          <rect x="23" y="6" width="42" height="44" fill="#0d0f13" stroke="currentColor" stroke-width="1.5" />
          <g transform="translate(42,28) skewX(-6) scale(0.35) translate(-30,-50)">
            ${SEG_POLYS.map((seg) => `<polygon points="${seg.pts}" fill="#ff2a20" />`).join('')}
          </g>
          <circle cx="57" cy="42.5" r="2.2" fill="#ff2a20" />
        `;
        break;

      case '74HC74':
        // 矩形 D 触发器：D, ▷ C1, Q / Q̄(红气泡), 顶 S○ / 底 R○
        body = `
          <rect x="24" y="11" width="40" height="34" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="44" y1="1.5" x2="44" y2="5.6" stroke="currentColor" stroke-width="1.4" />
          <circle cx="44" cy="8.3" r="2.6" fill="none" stroke="${RED}" stroke-width="1.4" />
          <text x="44" y="18.5" text-anchor="middle" fill="currentColor" font-size="7.5" font-weight="700" font-family="${MONO_FONT}">S</text>
          <line x1="44" y1="50.4" x2="44" y2="54.5" stroke="currentColor" stroke-width="1.4" />
          <circle cx="44" cy="47.7" r="2.6" fill="none" stroke="${RED}" stroke-width="1.4" />
          <text x="44" y="42.5" text-anchor="middle" fill="currentColor" font-size="7.5" font-weight="700" font-family="${MONO_FONT}">R</text>
          <line x1="6" y1="21" x2="24" y2="21" stroke="currentColor" stroke-width="1.5" />
          <text x="27.5" y="24" fill="currentColor" font-size="8.5" font-weight="800" font-family="${MONO_FONT}">D</text>
          <line x1="6" y1="35" x2="24" y2="35" stroke="currentColor" stroke-width="1.5" />
          <polyline points="24,31.5 29.5,35 24,38.5" fill="none" stroke="${RED}" stroke-width="1.4" />
          <text x="32" y="38" fill="currentColor" font-size="7.8" font-weight="700" font-family="${MONO_FONT}">C1</text>
          <line x1="64" y1="21" x2="82" y2="21" stroke="currentColor" stroke-width="1.5" />
          <text x="60.5" y="24" text-anchor="end" fill="currentColor" font-size="8.5" font-weight="800" font-family="${MONO_FONT}">Q</text>
          <circle cx="66.7" cy="35" r="2.6" fill="none" stroke="${RED}" stroke-width="1.4" />
          <line x1="69.3" y1="35" x2="82" y2="35" stroke="currentColor" stroke-width="1.5" />
          <text x="60.5" y="38" text-anchor="end" fill="currentColor" font-size="8.5" font-weight="800" font-family="${MONO_FONT}">Q</text>
          <line x1="55.5" y1="30.5" x2="60.5" y2="30.5" stroke="currentColor" stroke-width="1.15" />
        `;
        break;

      case '74HC161':
        // 矩形 CTR 16 同步计数器：CLR○, LD○, ▷ CLK, 右 RCO + Q0..3
        body = `
          <rect x="22" y="5" width="44" height="46" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="22" y1="18" x2="66" y2="18" stroke="currentColor" stroke-width="1.1" />
          <text x="44" y="14.5" text-anchor="middle" fill="currentColor" font-size="8.5" font-weight="800" font-family="${MONO_FONT}">CTR 16</text>
          <line x1="6" y1="24.5" x2="16.9" y2="24.5" stroke="currentColor" stroke-width="1.35" />
          <circle cx="19.4" cy="24.5" r="2.4" fill="none" stroke="${RED}" stroke-width="1.4" />
          <text x="24.5" y="27" fill="currentColor" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">CLR</text>
          <line x1="6" y1="33.5" x2="16.9" y2="33.5" stroke="currentColor" stroke-width="1.35" />
          <circle cx="19.4" cy="33.5" r="2.4" fill="none" stroke="${RED}" stroke-width="1.4" />
          <text x="24.5" y="36" fill="currentColor" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">LD</text>
          <line x1="6" y1="43.5" x2="22" y2="43.5" stroke="currentColor" stroke-width="1.4" />
          <polyline points="22,40 27.2,43.5 22,47" fill="none" stroke="${RED}" stroke-width="1.35" />
          <text x="29.5" y="46" fill="currentColor" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">CLK</text>
          <line x1="66" y1="24.5" x2="82" y2="24.5" stroke="currentColor" stroke-width="1.35" />
          <text x="63.5" y="27" text-anchor="end" fill="${RED}" font-size="6.8" font-weight="800" font-family="${MONO_FONT}">CO</text>
          <line x1="66" y1="32.5" x2="82" y2="32.5" stroke="currentColor" stroke-width="1.25" />
          <line x1="66" y1="37" x2="82" y2="37" stroke="currentColor" stroke-width="1.25" />
          <line x1="66" y1="41.5" x2="82" y2="41.5" stroke="currentColor" stroke-width="1.25" />
          <line x1="66" y1="46" x2="82" y2="46" stroke="currentColor" stroke-width="1.25" />
          <text x="63.5" y="42" text-anchor="end" fill="currentColor" font-size="7.5" font-weight="800" font-family="${MONO_FONT}">Q</text>
        `;
        break;

      case '74HC191':
        // 矩形 CTR ± (16) 可逆计数器：LD○, CT○, D/Ū, ▷ CLK, 右 RCO○ + Q0..3
        body = `
          <rect x="22" y="5" width="44" height="46" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="22" y1="17.5" x2="66" y2="17.5" stroke="currentColor" stroke-width="1.1" />
          <text x="41" y="14.2" text-anchor="middle" fill="currentColor" font-size="8.5" font-weight="800" font-family="${MONO_FONT}">CTR</text>
          <text x="56" y="14.2" text-anchor="middle" fill="${RED}" font-size="9.5" font-weight="900" font-family="${MONO_FONT}">±</text>
          <line x1="6" y1="23" x2="17.2" y2="23" stroke="currentColor" stroke-width="1.3" />
          <circle cx="19.5" cy="23" r="2.2" fill="none" stroke="${RED}" stroke-width="1.35" />
          <text x="24.5" y="25.3" fill="currentColor" font-size="6.5" font-weight="700" font-family="${MONO_FONT}">LD</text>
          <line x1="6" y1="30.5" x2="17.2" y2="30.5" stroke="currentColor" stroke-width="1.3" />
          <circle cx="19.5" cy="30.5" r="2.2" fill="none" stroke="${RED}" stroke-width="1.35" />
          <text x="24.5" y="32.8" fill="currentColor" font-size="6.5" font-weight="700" font-family="${MONO_FONT}">CT</text>
          <line x1="6" y1="38" x2="22" y2="38" stroke="currentColor" stroke-width="1.3" />
          <text x="24.5" y="40.3" fill="currentColor" font-size="6.5" font-weight="700" font-family="${MONO_FONT}">D/U</text>
          <line x1="32.4" y1="34.2" x2="36.4" y2="34.2" stroke="currentColor" stroke-width="1.05" />
          <line x1="6" y1="45.8" x2="22" y2="45.8" stroke="currentColor" stroke-width="1.35" />
          <polyline points="22,42.8 26.8,45.8 22,48.8" fill="none" stroke="${RED}" stroke-width="1.3" />
          <text x="29" y="48" fill="currentColor" font-size="6.5" font-weight="700" font-family="${MONO_FONT}">CLK</text>
          <circle cx="68.4" cy="23.5" r="2.2" fill="none" stroke="${RED}" stroke-width="1.35" />
          <line x1="70.7" y1="23.5" x2="82" y2="23.5" stroke="currentColor" stroke-width="1.3" />
          <text x="63.5" y="25.8" text-anchor="end" fill="${RED}" font-size="6.5" font-weight="800" font-family="${MONO_FONT}">CO</text>
          <line x1="66" y1="32.5" x2="82" y2="32.5" stroke="currentColor" stroke-width="1.25" />
          <line x1="66" y1="37" x2="82" y2="37" stroke="currentColor" stroke-width="1.25" />
          <line x1="66" y1="41.5" x2="82" y2="41.5" stroke="currentColor" stroke-width="1.25" />
          <line x1="66" y1="46" x2="82" y2="46" stroke="currentColor" stroke-width="1.25" />
          <text x="63.5" y="42" text-anchor="end" fill="currentColor" font-size="7.5" font-weight="800" font-family="${MONO_FONT}">Q</text>
        `;
        break;

      case '74HC194':
        // 矩形 SRG 4 双向移位寄存器：→ ← 双向矢量箭头, CLR○, S, ▷ CLK, 右 Q0..3
        body = `
          <rect x="22" y="5" width="44" height="46" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="22" y1="18" x2="66" y2="18" stroke="currentColor" stroke-width="1.1" />
          <text x="44" y="14.5" text-anchor="middle" fill="currentColor" font-size="8.5" font-weight="800" font-family="${MONO_FONT}">SRG 4</text>
          <!-- 瑞士红双向移位箭头 → / ← -->
          <line x1="40" y1="23.5" x2="54" y2="23.5" stroke="${RED}" stroke-width="1.35" />
          <polyline points="51.2,21 54.5,23.5 51.2,26" fill="none" stroke="${RED}" stroke-width="1.35" />
          <line x1="40" y1="29.5" x2="54" y2="29.5" stroke="${RED}" stroke-width="1.35" />
          <polyline points="42.8,27 39.5,29.5 42.8,32" fill="none" stroke="${RED}" stroke-width="1.35" />
          <line x1="6" y1="24.5" x2="16.9" y2="24.5" stroke="currentColor" stroke-width="1.35" />
          <circle cx="19.4" cy="24.5" r="2.4" fill="none" stroke="${RED}" stroke-width="1.4" />
          <text x="24.5" y="27" fill="currentColor" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">CLR</text>
          <line x1="6" y1="34" x2="22" y2="34" stroke="currentColor" stroke-width="1.35" />
          <text x="24.5" y="36.5" fill="currentColor" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">S</text>
          <line x1="6" y1="44" x2="22" y2="44" stroke="currentColor" stroke-width="1.4" />
          <polyline points="22,40.5 27.2,44 22,47.5" fill="none" stroke="${RED}" stroke-width="1.35" />
          <text x="29.5" y="46.5" fill="currentColor" font-size="6.8" font-weight="700" font-family="${MONO_FONT}">CLK</text>
          <line x1="66" y1="32.5" x2="82" y2="32.5" stroke="currentColor" stroke-width="1.25" />
          <line x1="66" y1="37" x2="82" y2="37" stroke="currentColor" stroke-width="1.25" />
          <line x1="66" y1="41.5" x2="82" y2="41.5" stroke="currentColor" stroke-width="1.25" />
          <line x1="66" y1="46" x2="82" y2="46" stroke="currentColor" stroke-width="1.25" />
          <text x="63.5" y="42" text-anchor="end" fill="currentColor" font-size="7.5" font-weight="800" font-family="${MONO_FONT}">Q</text>
        `;
        break;

      default:
        body = `
          <rect x="22" y="10" width="44" height="36" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="22" x2="22" y2="22" stroke="currentColor" stroke-width="1.5" />
          <line x1="6" y1="34" x2="22" y2="34" stroke="currentColor" stroke-width="1.5" />
          <line x1="66" y1="28" x2="82" y2="28" stroke="currentColor" stroke-width="1.5" />
          <text x="44" y="32" text-anchor="middle" fill="currentColor" font-size="11" font-weight="800" font-family="${MONO_FONT}">IC</text>
        `;
        break;
    }

    return `<svg viewBox="0 0 88 56" width="88" height="56" class="gb-symbol-svg" role="img" aria-label="${chipId || 'IC'} GB/T 4728 国标逻辑符号">${body}</svg>`;
  }

  /* ========================================================================
     5. 主入口 3：renderMini7SegSVG(segsArray)
        紧凑实时发光红色七段数码管 (72×104)，供 SN74LS48N 工作台嵌入
     ======================================================================== */

  function renderMini7SegSVG(segsArray) {
    const arr = Array.isArray(segsArray)
      ? segsArray
      : (segsArray && typeof segsArray === 'object'
          ? [segsArray.a, segsArray.b, segsArray.c, segsArray.d, segsArray.e, segsArray.f, segsArray.g, segsArray.dp]
          : [0, 0, 0, 0, 0, 0, 0, 0]);

    let polyHtml = '<g transform="translate(34,52) skewX(-5) scale(0.84) translate(-30,-50)">';
    SEG_POLYS.forEach((seg, idx) => {
      const lit = Boolean(arr[idx]);
      if (lit) {
        polyHtml += `<polygon points="${seg.pts}" fill="#ff221a" stroke="#ff827b" stroke-width="0.65" filter="url(#mini7segLedGlow)" />`;
      } else {
        polyHtml += `<polygon points="${seg.pts}" fill="#231c1e" stroke="#151214" stroke-width="0.7" />`;
      }
    });
    polyHtml += '</g>';

    const dpLit = Boolean(arr[7]);
    const dpHtml = dpLit
      ? `<circle cx="63" cy="89" r="3.4" fill="#ff221a" stroke="#ff827b" stroke-width="0.6" filter="url(#mini7segLedGlow)" />`
      : `<circle cx="63" cy="89" r="3.4" fill="#231c1e" stroke="#151214" stroke-width="0.7" />`;

    return `
      <svg viewBox="0 0 72 104" width="72" height="104" class="mini-7seg-svg" style="display:block;user-select:none;" role="img" aria-label="实时七段数码管显示">
        <defs>
          <filter id="mini7segLedGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.1" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect x="1" y="1" width="70" height="102" fill="#0d0f13" stroke="#2e2e2e" stroke-width="1.5" />
        ${polyHtml}
        ${dpHtml}
      </svg>
    `;
  }

  return {
    renderChipSVG,
    renderGbSymbolSVG,
    renderMini7SegSVG
  };
})();
