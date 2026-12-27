/* ==========================================================================
   tools.js — 「搭电路工具」&「基础元件」频道交互模块
   挂载到 window.SEU_TOOLS，提供 renderToolsView(container) 与 renderPartsView(container)
   100% 经典脚本、零 ES 模块、零 fetch、零外部依赖，支持 file:// 离线双击
   ========================================================================== */

window.SEU_TOOLS = (function () {
  'use strict';

  // ---------- 模块内部状态（切频道返回时保留上次操作） ----------
  const state = {
    toolTab: 'counter', // 'counter' | 'debug'
    counter: {
      mode: '161-load', // '161-load' | '161-clr' | '191-up' | '191-down'
      n: 10,
      s: 0
    },
    symptomId: 'seg-dark',
    resistor: {
      b1: 4,   // 黄 (4)
      b2: 7,   // 紫 (7)
      mul: 1,  // 棕 (×10) -> 默认 470Ω（最常用 LED 限流电阻）
      tol: 'gold'
    }
  };

  // ---------- 注入轻量局部样式（仅用 style.css 变量，同步兼容浅色风格 B / 暗夜风格 A） ----------
  function ensureScopedStyles() {
    if (document.getElementById('seu-tools-scoped-style')) return;
    const style = document.createElement('style');
    style.id = 'seu-tools-scoped-style';
    style.textContent = `
      .st-preset-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 12px;
      }
      .st-preset-label {
        font-size: 11.5px;
        font-weight: 700;
        color: var(--text-muted);
        margin-right: 2px;
      }
      .st-alert {
        margin-top: 12px;
        padding: 9px 12px;
        border-radius: 0px;
        font-size: 12.5px;
        line-height: 1.55;
        border-left: 3px solid var(--warn);
        background: var(--warn-soft);
        color: var(--text-main);
      }
      .st-alert.is-ok {
        border-left-color: var(--ok);
        background: var(--ok-soft);
      }
      .st-alert.is-danger {
        border-left-color: var(--high);
        background: var(--high-soft);
      }
      .st-seq-chain {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 8px;
      }
      .st-seq-node {
        font-family: var(--font-mono);
        font-size: 12px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 0px;
        background: var(--bg-surface);
        border: 1px solid var(--border-main);
        color: var(--text-main);
      }
      .st-seq-node.is-start {
        border-color: var(--ok);
        background: var(--ok-soft);
        color: var(--ok);
      }
      .st-seq-node.is-target {
        border-color: var(--accent);
        background: var(--accent-soft);
        color: var(--accent-text);
      }
      .st-seq-node.is-transient {
        border: 1px dashed var(--high);
        background: var(--high-soft);
        color: var(--high);
      }
      .st-seq-arrow {
        font-family: var(--font-mono);
        font-size: 11px;
        color: var(--text-faint);
      }
      .st-kv-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
        margin-top: 14px;
      }
      @media (max-width: 780px) {
        .st-kv-grid { grid-template-columns: 1fr; }
      }
      .st-subbox {
        background: var(--bg-surface);
        border: 1px solid var(--border-main);
        border-radius: 0px;
        padding: 12px 14px;
      }
      .st-subbox-title {
        font-family: var(--font-mono);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: var(--accent-text);
        margin-bottom: 8px;
      }
      .st-bit-row {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        margin-top: 6px;
      }
      .st-bit-cell {
        text-align: center;
        padding: 7px 6px;
        border-radius: 0px;
        border: 1px solid var(--border-main);
        background: var(--bg-subtle);
        font-family: var(--font-mono);
      }
      .st-bit-cell.is-hi {
        border-color: var(--high);
        background: var(--high-soft);
      }
      .st-bit-cell.is-lo {
        border-color: var(--low);
        background: var(--low-soft);
      }
      .st-bit-cell.is-picked {
        box-shadow: 0 0 0 2px var(--accent);
      }
      .st-bit-name {
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .st-bit-val {
        font-size: 18px;
        font-weight: 800;
        line-height: 1.2;
        margin: 2px 0;
      }
      .st-bit-cell.is-hi .st-bit-val { color: var(--high); }
      .st-bit-cell.is-lo .st-bit-val { color: var(--low); }
      .st-bit-pin {
        font-size: 10.5px;
        color: var(--text-muted);
      }
      .st-wire-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 0px;
        font-family: var(--font-mono);
        font-size: 12px;
        font-weight: 700;
        background: var(--accent-soft);
        color: var(--accent-text);
        margin: 2px 4px 2px 0;
      }
      .st-wire-badge.is-inv {
        background: var(--low-soft);
        color: var(--low);
      }
      .st-step-list {
        list-style: none;
        padding: 0;
        margin: 12px 0 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .st-step-item {
        display: grid;
        grid-template-columns: 28px minmax(0, 1fr);
        gap: 10px;
        padding: 11px 13px;
        border-radius: 0px;
        background: var(--bg-surface);
        border: 1px solid var(--border-main);
      }
      .st-step-num {
        width: 26px;
        height: 26px;
        border-radius: 0px;
        background: var(--text-main);
        color: var(--bg-surface);
        font-family: var(--font-mono);
        font-size: 12px;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .st-step-title {
        font-size: 13.5px;
        font-weight: 700;
        margin-bottom: 3px;
      }
      .st-step-body {
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--text-muted);
      }
      .st-sym-code {
        font-family: var(--font-mono);
        font-size: 10.5px;
        font-weight: 800;
        color: var(--accent-text);
        margin-bottom: 4px;
      }
      .st-sym-title {
        font-size: 13.5px;
        font-weight: 800;
        margin-bottom: 3px;
      }
      .st-sym-hint {
        font-size: 11.5px;
        color: var(--text-muted);
        line-height: 1.4;
      }
      /* 电阻色环速查器 */
      .st-res-stage {
        background: var(--bg-subtle);
        border: 1px solid var(--border-main);
        border-radius: var(--radius-md);
        padding: 16px 12px 12px;
      }
      .st-res-readout {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
        padding: 12px 14px;
        border-radius: 0px;
        background: var(--bg-panel);
        color: #f1f5f9;
        border: 1px solid #2b3343;
        margin-bottom: 12px;
      }
      .st-res-val {
        font-family: var(--font-mono);
        font-size: 28px;
        font-weight: 800;
        color: #ff6b2b;
        line-height: 1.1;
      }
      .st-res-bands-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-top: 14px;
      }
      @media (max-width: 820px) {
        .st-res-bands-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      .st-band-col {
        background: var(--bg-subtle);
        border: 1px solid var(--border-main);
        border-radius: 0px;
        padding: 10px;
      }
      .st-band-col-head {
        font-family: var(--font-mono);
        font-size: 11px;
        font-weight: 800;
        color: var(--text-muted);
        margin-bottom: 8px;
        display: flex;
        justify-content: space-between;
      }
      .st-swatch-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .st-swatch-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        width: 100%;
        padding: 5px 8px;
        border-radius: 0px;
        border: 1px solid var(--border-main);
        background: var(--bg-surface);
        color: var(--text-main);
        font-family: var(--font-mono);
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        transition: border-color 0.12s ease, transform 0.08s ease;
      }
      .st-swatch-btn:hover {
        border-color: var(--accent);
      }
      .st-swatch-btn.active {
        border-color: var(--accent);
        background: var(--accent-soft);
        box-shadow: inset 3px 0 0 var(--accent);
      }
      .st-swatch-dot {
        width: 14px;
        height: 14px;
        border-radius: 0px;
        border: 1px solid rgba(15, 23, 42, 0.25);
        flex-shrink: 0;
      }
      .st-stock-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 10px;
      }
      .st-stock-btn {
        font-family: var(--font-mono);
        font-size: 12px;
        font-weight: 700;
        padding: 5px 10px;
        border-radius: 0px;
        border: 1px solid var(--border-main);
        background: var(--bg-surface);
        color: var(--text-main);
        cursor: pointer;
        transition: all 0.12s ease;
      }
      .st-stock-btn:hover {
        border-color: var(--accent);
      }
      .st-stock-btn.active {
        background: var(--accent);
        border-color: var(--accent);
        color: #ffffff;
      }
      .st-part-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        margin-top: 10px;
      }
      .st-part-pill {
        font-family: var(--font-mono);
        font-size: 12px;
        font-weight: 700;
        padding: 5px 10px;
        border-radius: 0px;
        border: 1px solid var(--border-main);
        background: var(--bg-subtle);
        color: var(--text-main);
      }
      .st-part-pill.is-key {
        background: var(--accent-soft);
        border-color: var(--accent);
        color: var(--accent-text);
      }
      .st-led-grid {
        display: grid;
        grid-template-columns: minmax(0, 7fr) minmax(260px, 5fr);
        gap: 16px;
        align-items: start;
        margin-top: 12px;
      }
      @media (max-width: 820px) {
        .st-led-grid { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  // ========================================================================
  // 1. 任意 N 进制计数器设计器 核心算法与数据
  // ========================================================================

  const COUNTER_MODES = {
    '161-load': {
      label: '74HC161 (同步置数 LOAD，推荐)',
      chip: '74HC161',
      dir: 'up',
      isAsync: false,
      forceZeroStart: false,
      ctrlHtml: '<span class="ov">LOAD</span> (9脚)',
      dPins: { D: 6, C: 5, B: 4, A: 3 },
      qPins: { QD: 11, QC: 12, QB: 13, QA: 14 }
    },
    '161-clr': {
      label: '74HC161 (异步清零 CLR)',
      chip: '74HC161',
      dir: 'up',
      isAsync: true,
      forceZeroStart: true,
      ctrlHtml: '<span class="ov">CLR</span> (1脚)',
      dPins: { D: 6, C: 5, B: 4, A: 3 },
      qPins: { QD: 11, QC: 12, QB: 13, QA: 14 }
    },
    '191-up': {
      label: '74HC191 (异步置数 LOAD · 加计数)',
      chip: '74HC191',
      dir: 'up',
      isAsync: true,
      forceZeroStart: false,
      ctrlHtml: '<span class="ov">LOAD</span> (11脚)',
      dPins: { D: 9, C: 10, B: 1, A: 15 },
      qPins: { QD: 7, QC: 6, QB: 2, QA: 3 }
    },
    '191-down': {
      label: '74HC191 (异步置数 LOAD · 减计数)',
      chip: '74HC191',
      dir: 'down',
      isAsync: true,
      forceZeroStart: false,
      ctrlHtml: '<span class="ov">LOAD</span> (11脚)',
      dPins: { D: 9, C: 10, B: 1, A: 15 },
      qPins: { QD: 7, QC: 6, QB: 2, QA: 3 }
    }
  };

  const BIT_INFO = [
    { bit: 3, qName: 'QD', dName: 'D' },
    { bit: 2, qName: 'QC', dName: 'C' },
    { bit: 1, qName: 'QB', dName: 'B' },
    { bit: 0, qName: 'QA', dName: 'A' }
  ];

  function toBin4(val) {
    return ((val >>> 0) & 0xf).toString(2).padStart(4, '0');
  }

  /**
   * 精确求解最小译码与非门输入集合（针对 4 位二进制计数器）
   * 规则：目标状态 target 需使控制脚为 0（低有效），循环内其余所有状态 forbiddenStates 需保持控制脚为 1。
   * 优先级：
   *   1) 零门直连（若单个 bit 在 target 为 0 且在所有 forbiddenStates 为 1，可直连输出脚到控制脚）
   *   2) 最少反相器数量（优先只用 target 中为 1 的 Q 端，零反相器！）
   *   3) 最少门输入端数（优先 1 路反相 / 2 输入 74HC00，再 4 输入 74HC20）
   *   4) 同成本优先高位（QD > QC > QB > QA）
   */
  function solveMinimalDecode(target, forbiddenStates) {
    let best = null;

    for (let mask = 1; mask < 16; mask++) {
      // 检查是否把所有 forbiddenStates 均区分开
      let valid = true;
      for (let i = 0; i < forbiddenStates.length; i++) {
        const st = forbiddenStates[i];
        if ((st & mask) === (target & mask)) {
          valid = false;
          break;
        }
      }
      if (!valid) continue;

      const selectedBits = [];
      let invCount = 0;
      for (let b = 3; b >= 0; b--) {
        if ((mask >> b) & 1) {
          const bitVal = (target >> b) & 1;
          selectedBits.push({ bit: b, bitVal: bitVal });
          if (bitVal === 0) invCount++;
        }
      }

      const isDirectWire = selectedBits.length === 1 && selectedBits[0].bitVal === 0;
      const effectiveInv = isDirectWire ? 0 : invCount;
      // 成本排序元组
      const scoreDirect = isDirectWire ? 0 : 1;
      const scoreInv = effectiveInv;
      const scoreInputs = selectedBits.length;
      const scoreTie = -mask; // 高位 mask 更大 -> 负数更小

      if (
        !best ||
        scoreDirect < best.scoreDirect ||
        (scoreDirect === best.scoreDirect && scoreInv < best.scoreInv) ||
        (scoreDirect === best.scoreDirect && scoreInv === best.scoreInv && scoreInputs < best.scoreInputs) ||
        (scoreDirect === best.scoreDirect && scoreInv === best.scoreInv && scoreInputs === best.scoreInputs && scoreTie < best.scoreTie)
      ) {
        best = {
          mask: mask,
          bits: selectedBits,
          isDirectWire: isDirectWire,
          invCount: effectiveInv,
          scoreDirect: scoreDirect,
          scoreInv: scoreInv,
          scoreInputs: scoreInputs,
          scoreTie: scoreTie
        };
      }
    }

    return best;
  }

  function computeCounterDesign(modeKey, rawN, rawS) {
    const cfg = COUNTER_MODES[modeKey] || COUNTER_MODES['161-load'];
    let n = parseInt(rawN, 10);
    if (isNaN(n)) n = 10;
    if (n < 2) n = 2;
    if (n > 16) n = 16;

    let s = parseInt(rawS, 10);
    if (isNaN(s)) s = 0;
    if (s < 0) s = 0;
    if (s > 15) s = 15;

    const warnings = [];

    if (cfg.forceZeroStart) {
      if (s !== 0) {
        warnings.push('异步清零 <span class="ov">CLR</span> 只能将输出强行归零（0000），已自动将起始值锁定为 <strong>S = 0</strong>。');
      }
      s = 0;
    } else if (cfg.dir === 'up') {
      if (s + n - 1 > 15) {
        const clamped = 16 - n;
        warnings.push(
          '4 位加计数单芯片上限为 15（1111₂），当前 S + N - 1 = ' + (s + n - 1) +
          ' 超界；已自动钳位起始值为 <strong>S = ' + clamped + '</strong>（计数范围 ' + clamped + ' → 15）。'
        );
        s = clamped;
      }
    } else {
      // down-count
      if (s - (n - 1) < 0) {
        const clamped = n - 1;
        warnings.push(
          '4 位减计数单芯片下限为 0（0000₂），当前 S - (N - 1) = ' + (s - (n - 1)) +
          ' 下溢；已自动钳位起始值为 <strong>S = ' + clamped + '</strong>（倒计时范围 ' + clamped + ' → 0）。'
        );
        s = clamped;
      }
    }

    // 生成有效循环状态序列
    const stableStates = [];
    for (let i = 0; i < n; i++) {
      stableStates.push(cfg.dir === 'up' ? s + i : s - i);
    }
    const endState = stableStates[stableStates.length - 1];

    // 判断是否为天然 16 进制（无需反馈门）
    const isNatural16 = n === 16;
    let target = null;
    let forbiddenStates = [];
    let minimal = null;

    if (!isNatural16) {
      if (!cfg.isAsync) {
        // 同步置数：译码循环末态 endState
        target = endState;
        forbiddenStates = stableStates.filter(function (x) { return x !== target; });
      } else {
        // 异步清零 / 异步置数：译码离开末态后的瞬态
        target = cfg.dir === 'up' ? (endState + 1) & 0xf : (endState + 15) & 0xf;
        forbiddenStates = stableStates.slice();
      }
      minimal = solveMinimalDecode(target, forbiddenStates);
    }

    return {
      cfg: cfg,
      modeKey: modeKey,
      n: n,
      s: s,
      endState: endState,
      stableStates: stableStates,
      isNatural16: isNatural16,
      target: target,
      minimal: minimal,
      warnings: warnings
    };
  }

  function renderCounterResultHtml(design) {
    const cfg = design.cfg;
    const warningsHtml = design.warnings.map(function (w) {
      return '<div class="st-alert">⚠ ' + w + '</div>';
    }).join('');

    // 计数状态序列链
    let seqHtml = '';
    design.stableStates.forEach(function (st, idx) {
      let cls = 'st-seq-node';
      if (idx === 0) cls += ' is-start';
      else if (!design.isNatural16 && !cfg.isAsync && st === design.target) cls += ' is-target';
      seqHtml += '<span class="' + cls + '">' + st + '</span>';
      seqHtml += '<span class="st-seq-arrow">→</span>';
    });
    if (!design.isNatural16 && cfg.isAsync) {
      seqHtml += '<span class="st-seq-node is-transient" title="约 15~25ns 瞬态触发反馈">' + design.target + ' 瞬态</span>';
      seqHtml += '<span class="st-seq-arrow">→</span>';
    }
    seqHtml += '<span class="st-seq-node is-start">' + design.s + ' (循环)</span>';

    // 预置输入 DCBA 连线卡片
    const presetBin = toBin4(design.s);
    const presetCellsHtml = BIT_INFO.map(function (info) {
      const bitVal = (design.s >> info.bit) & 1;
      const pinNo = cfg.dPins[info.dName];
      const rail = bitVal ? 'VCC (+5V)' : 'GND (0V)';
      return (
        '<div class="st-bit-cell ' + (bitVal ? 'is-hi' : 'is-lo') + '">' +
          '<div class="st-bit-name">' + info.dName + ' (' + pinNo + '脚)</div>' +
          '<div class="st-bit-val">' + bitVal + '</div>' +
          '<div class="st-bit-pin">' + rail + '</div>' +
        '</div>'
      );
    }).join('');

    let presetNote = '';
    if (design.isNatural16) {
      presetNote = cfg.chip === '74HC161'
        ? '天然 16 进制无需反馈置数/清零，1 脚 <span class="ov">CLR</span> 与 9 脚 <span class="ov">LOAD</span> 均直接接 <strong>VCC (+5V)</strong>；CMOS 建议将 A~D（3~6 脚）接地防悬空。'
        : '天然 16 进制无需反馈置数，11 脚 <span class="ov">LOAD</span> 直接接 <strong>VCC (+5V)</strong>；CMOS 建议将并行输入 A/B/C/D（15/1/10/9 脚）接地防悬空。';
    } else if (cfg.forceZeroStart) {
      presetNote = '异步清零模式下不使用 <span class="ov">LOAD</span>（9 脚接 VCC），但 CMOS 建议将 A~D（3~6 脚）接地防悬空。';
    } else {
      presetNote = '每次反馈触发 ' + cfg.ctrlHtml + ' 时，芯片将自动装入起始值 <strong class="mono">' + design.s + ' (' + presetBin + '₂)</strong>。';
    }

    // 目标译码态 + 极简门推荐
    let decodeBoxHtml = '';
    if (design.isNatural16) {
      decodeBoxHtml =
        '<div class="st-subbox">' +
          '<div class="st-subbox-title">TARGET DECODE · 天然 16 进制免反馈</div>' +
          '<div class="st-alert is-ok" style="margin-top:0;">✓ <strong>无需任何译码与非门！</strong> 4 位二进制计数器天然满 16 态自动回绕，将 ' +
            cfg.ctrlHtml + ' 直接拉高接 <strong>VCC (+5V)</strong> 即可。</div>' +
        '</div>';
    } else {
      const targetBin = toBin4(design.target);
      const min = design.minimal;
      const pickedMask = min ? min.mask : 0;

      const targetCellsHtml = BIT_INFO.map(function (info) {
        const bitVal = (design.target >> info.bit) & 1;
        const pinNo = cfg.qPins[info.qName];
        const isPicked = Boolean((pickedMask >> info.bit) & 1);
        return (
          '<div class="st-bit-cell ' + (bitVal ? 'is-hi' : 'is-lo') + (isPicked ? ' is-picked' : '') + '">' +
            '<div class="st-bit-name">' + info.qName + ' (' + pinNo + '脚)</div>' +
            '<div class="st-bit-val">' + bitVal + '</div>' +
            '<div class="st-bit-pin">' + (isPicked ? '★ 接入译码' : '可省去') + '</div>' +
          '</div>'
        );
      }).join('');

      // 组织推荐门芯片与接线说明
      const wireBadges = min.bits.map(function (bObj) {
        const info = BIT_INFO.find(function (x) { return x.bit === bObj.bit; });
        const pinNo = cfg.qPins[info.qName];
        if (min.isDirectWire) {
          return '<span class="st-wire-badge">' + info.qName + ' (' + pinNo + '脚) 直连</span>';
        }
        if (bObj.bitVal === 1) {
          return '<span class="st-wire-badge">' + info.qName + ' (' + pinNo + '脚)</span>';
        }
        return '<span class="st-wire-badge is-inv"><span class="ov">' + info.qName + '</span> (' + pinNo + '脚经 74HC04 反相)</span>';
      }).join('');

      let gatePlan = '';
      if (min.isDirectWire) {
        const info0 = BIT_INFO.find(function (x) { return x.bit === min.bits[0].bit; });
        const pin0 = cfg.qPins[info0.qName];
        gatePlan =
          '<strong>极简零门直连：</strong>在有效循环内 ' + info0.qName + ' 恒为 1，仅在目标态 ' + design.target +
          ' 变为 0；可直接把 <strong>' + info0.qName + ' (' + pin0 + '脚)</strong> 接到 ' + cfg.ctrlHtml + '，一颗门芯片都不用！';
      } else if (min.bits.length === 1) {
        const info1 = BIT_INFO.find(function (x) { return x.bit === min.bits[0].bit; });
        const pin1 = cfg.qPins[info1.qName];
        gatePlan =
          '<strong>1 路反相器（74HC04 或 74HC00 两脚并接）：</strong>将 <strong>' + info1.qName + ' (' + pin1 + '脚)</strong> ' +
          '反相后输出至 ' + cfg.ctrlHtml + '。';
      } else if (min.bits.length === 2) {
        gatePlan =
          '<strong>推荐 74HC00（2 输入与非门 1 路）' + (min.invCount > 0 ? ' + 74HC04 (' + min.invCount + ' 路反相)' : '') +
          '：</strong>以上 2 路信号接入同一 2 输入与非门，其输出 Y 接 ' + cfg.ctrlHtml + '。';
      } else if (min.bits.length === 3) {
        gatePlan =
          '<strong>推荐 74HC20（4 输入与非门 1 路）' + (min.invCount > 0 ? ' + 74HC04 (' + min.invCount + ' 路反相)' : '') +
          '：</strong>以上 3 路接入 74HC20，第 4 个空输入脚接 <strong>VCC</strong>（或并接任一有效输入），输出 Y 接 ' + cfg.ctrlHtml + '。';
      } else {
        gatePlan =
          '<strong>推荐 74HC20（4 输入与非门 1 路）' + (min.invCount > 0 ? ' + 74HC04 (' + min.invCount + ' 路反相)' : '') +
          '：</strong>4 路全部接入 74HC20（如 1/2/4/5 脚，注意 3/11 脚为 NC 空脚！），输出 6 脚接 ' + cfg.ctrlHtml + '。';
      }

      // 反相器节省分析
      const totalOnes = [3, 2, 1, 0].filter(function (b) { return (design.target >> b) & 1; });
      const totalZeros = 4 - totalOnes.length;
      let invSaveNote = '';
      if (min.invCount === 0 && !min.isDirectWire) {
        if (totalZeros > 0) {
          invSaveNote =
            '✓ <strong>零反相器优化生效：</strong>目标态 <span class="mono">' + targetBin + '₂</span> 虽有 ' + totalZeros +
            ' 个 0 位，但循环内所有前置状态均不同时满足选中位全为 1，因此<strong>省去全部 ' + totalZeros + ' 路反相器</strong>！';
        } else {
          invSaveNote =
            '✓ <strong>免反相且精简引脚：</strong>目标态为 <span class="mono">1111₂</span>，仅需选取 ' + min.bits.length +
            ' 位（' + min.bits.map(function (b) { return BIT_INFO.find(function (x) { return x.bit === b.bit; }).qName; }).join('、') +
            '）即可与循环内其余状态完全隔离。';
        }
      } else if (min.isDirectWire) {
        invSaveNote = '✓ <strong>最高级简化：</strong>无需任何与非门或反相器，一根跳线即可完成反馈！';
      } else {
        invSaveNote =
          '⚠ <strong>必须加反相器（' + min.invCount + ' 路）：</strong>目标态 <span class="mono">' + targetBin +
          '₂</span> 的 1 位组合在循环前置状态中已经出现过，必须借助 ' + min.invCount + ' 路反相器（74HC04）对 0 位取反才能避免提前误触发。';
      }

      // 74HC161 末态 = 15 的 RCO 彩蛋技巧
      let rcoBonusHtml = '';
      if (design.modeKey === '161-load' && design.target === 15 && design.s > 0) {
        rcoBonusHtml =
          '<div class="st-alert is-ok" style="margin-top:8px;">💡 <strong>74HC161 专属捷径：</strong>因译码末态正好为 15（1111₂），此时 <strong>RCO (15 脚)</strong> 天然输出高电平！只需把 <strong>RCO (15 脚)</strong> 经 1 路反相器（74HC04）接入 <span class="ov">LOAD</span> (9 脚)，连多输入与非门都省了！</div>';
      }

      decodeBoxHtml =
        '<div class="st-subbox">' +
          '<div class="st-subbox-title">TARGET DECODE · ' + (cfg.isAsync ? '瞬态译码态（进位瞬间触发）' : '末态译码态（下个 CLK↑ 装数）') + '</div>' +
          '<div style="font-size:12.5px;margin-bottom:6px;">译码目标值：<strong class="mono" style="font-size:15px;color:var(--accent-text);">' +
            design.target + ' = ' + targetBin + '₂</strong>（红框为极简译码实际接线脚）</div>' +
          '<div class="st-bit-row">' + targetCellsHtml + '</div>' +
          '<div style="margin-top:10px;font-size:12.5px;line-height:1.6;">' +
            '<div>接入译码门引脚：' + wireBadges + '</div>' +
            '<div style="margin-top:6px;">' + gatePlan + '</div>' +
          '</div>' +
          '<div class="st-alert ' + (min.invCount === 0 ? 'is-ok' : '') + '" style="margin-top:8px;">' + invSaveNote + '</div>' +
          rcoBonusHtml +
        '</div>';
    }

    // 面包板必查提醒（按芯片/模式精准定制；N=16 天然回绕时明确全部直连 VCC，无任何反馈译码）
    const reminders = [];
    if (cfg.chip === '74HC161') {
      if (design.isNatural16) {
        reminders.push('<strong>常高控制脚（无需反馈门）：</strong>天然 16 进制满态自动回绕，1 脚 <span class="ov">CLR</span>、9 脚 <span class="ov">LOAD</span>、7 脚 ENP、10 脚 ENT <strong>全部直接接 VCC (+5V)</strong> 即可自由循环 0 → 15 → 0。');
        reminders.push('<strong>同步级联进位：</strong>计数至 15（1111₂）且 ENT = 1 时，15 脚 RCO 自动输出一个时钟周期的高电平进位脉冲，可直接接高位芯片的 ENP (7 脚) / ENT (10 脚) 实现同步级联。');
      } else if (design.modeKey === '161-load') {
        reminders.push('<strong>常高控制脚：</strong>1 脚 <span class="ov">CLR</span>、7 脚 ENP、10 脚 ENT 必须全部接 <strong>VCC (+5V)</strong>；仅 9 脚 <span class="ov">LOAD</span> 接反馈译码输出。');
        reminders.push('<strong>为何推荐同步置数：</strong><span class="ov">LOAD</span> 仅在 CLK (2 脚) 上升沿生效，完全消除异步清零的十几 ns 竞争毛刺，译码末态为 <strong>' + design.endState + '</strong>（不是 ' + (design.endState + 1) + '）。');
      } else {
        reminders.push('<strong>常高控制脚：</strong>9 脚 <span class="ov">LOAD</span>、7 脚 ENP、10 脚 ENT 必须全部接 <strong>VCC (+5V)</strong>；1 脚 <span class="ov">CLR</span> 接反馈译码输出。');
        reminders.push('<strong>异步清零注意：</strong>计数到 ' + design.endState + ' 后下个上升沿会瞬间跳入 <strong>' + design.target + ' 瞬态</strong> 并在约 15~25ns 内拉低 <span class="ov">CLR</span> 归零；若用它作下级时钟会带毛刺，级联时优先改用同步 <span class="ov">LOAD</span>。');
      }
      reminders.push('<strong>电源与时钟：</strong>16 脚 VCC (+5V)、8 脚 GND，2 脚 CLK（上升沿 ↑），强烈建议在 16 与 8 脚间就近跨接 <strong>0.1μF (104)</strong> 去耦电容。');
    } else {
      reminders.push('<strong>反逻辑使能（头号深坑）：</strong>74HC191 的 4 脚 <span class="ov">CTEN</span> 为低电平有效，正常计数必须接 <strong>GND (0V)</strong>！接 VCC 会完全卡死不走。');
      reminders.push('<strong>加/减方向控制（5 脚 D/<span class="ov">U</span>）：</strong>当前为' + (cfg.dir === 'up' ? '<strong>加计数</strong>，5 脚接 <strong>GND (0V)</strong>' : '<strong>减计数</strong>，5 脚接 <strong>VCC (+5V)</strong>') + '。');
      reminders.push('<strong>异序引脚防插错：</strong>74HC191 的 CLK 在<strong>上排 14 脚</strong>；预置输入分散在 <strong>15(A)、1(B)、10(C)、9(D)</strong>；输出在 <strong>3(QA)、2(QB)、6(QC)、7(QD)</strong>，11 脚为异步 <span class="ov">LOAD</span>。');
      if (design.isNatural16) {
        reminders.push('<strong>天然 16 进制免反馈：</strong>无需外接任何译码与非门，将 11 脚 <span class="ov">LOAD</span> 直接接 <strong>VCC (+5V)</strong> 即可自由 16 态循环（74HC191 无独立 <span class="ov">CLR</span> 脚）；16=VCC、8=GND 并跨接 <strong>0.1μF (104)</strong> 电容。');
      } else {
        reminders.push('<strong>异步置数提醒：</strong>74HC191 的 <span class="ov">LOAD</span> (11 脚) 为异步低有效，反馈译码的是越界瞬态（' + design.target + '）；16=VCC、8=GND 并跨接 <strong>0.1μF (104)</strong> 电容。');
      }
    }

    return (
      warningsHtml +
      '<div class="result-box">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
          '<div><span class="sec-kicker">CYCLE SEQUENCE · 实际计数循环</span></div>' +
          '<span class="tag accent">' + cfg.chip + ' · 模 ' + design.n + ' (' + design.s + ' → ' + design.endState + ')</span>' +
        '</div>' +
        '<div class="st-seq-chain">' + seqHtml + '</div>' +
        '<div class="st-kv-grid">' +
          '<div class="st-subbox">' +
            '<div class="st-subbox-title">PRESET INPUT · 并行预置端 DCBA 连线</div>' +
            '<div style="font-size:12.5px;margin-bottom:6px;">起始值：<strong class="mono" style="font-size:15px;">' + design.s + ' = ' + presetBin + '₂</strong></div>' +
            '<div class="st-bit-row">' + presetCellsHtml + '</div>' +
            '<div style="margin-top:9px;font-size:12px;color:var(--text-muted);line-height:1.55;">' + presetNote + '</div>' +
          '</div>' +
          decodeBoxHtml +
        '</div>' +
        '<div class="st-subbox" style="margin-top:12px;">' +
          '<div class="st-subbox-title">BREADBOARD CHECKLIST · 搭面包板关键防坑提醒</div>' +
          '<ul class="bullet-list" style="margin-top:6px;">' +
            reminders.map(function (r) { return '<li>' + r + '</li>'; }).join('') +
          '</ul>' +
        '</div>' +
      '</div>'
    );
  }

  // ========================================================================
  // 2. 考试症状急诊排错向导 知识库（6 大真实实验急诊）
  // ========================================================================

  const SYMPTOMS = [
    {
      id: 'seg-dark',
      code: 'EM-01',
      title: '数码管全黑不亮',
      shortHint: '通电毫无显示，连小数点也不亮',
      instrument: '万用表 DCV 直流电压档 + 二极管档',
      summary: '优先排查共阴极公共端（3/8 脚）是否误接 VCC，其次用 74LS48 3 脚灯测试一口气切分“前后级故障”。',
      steps: [
        {
          title: '核对 SM4205 公共阴极 3/8 脚是否接地',
          body: '本实验盒数码管为<strong>共阴极 SM4205</strong>，上下排正中间的 <strong>3 脚与 8 脚（COM-）必须接 GND</strong>（至少接其一，推荐全接）。万用表黑表笔接电源负极、红表笔点 3/8 脚应为 <code>0.00V</code>；若误接了 +5V 会全黑。'
        },
        {
          title: '查 SN74LS48N 供电与消隐脚 4 / 5 脚',
          body: '直测 74LS48 本体 <strong>16 脚 = +5.0V、8 脚 = 0V</strong>。重点检查 <strong>4 脚 <span class="ov">BI</span>/<span class="ov">RBO</span></strong>：若被拉低至 0V 会强制全灭！正常应接 VCC 或悬空；<strong>5 脚 <span class="ov">RBI</span></strong> 若接地，输入 <code>0000</code> 时会主动灭零，调试阶段也先拉高。'
        },
        {
          title: '用 3 脚灯测试（LT）秒分前后级故障',
          body: '确保 4 脚为高电平，拿一根跳线把 74LS48 的 <strong>3 脚 <span class="ov">LT</span></strong> 临时碰一下 <strong>GND</strong>：若数码管立刻全亮显示 <code>8</code>，说明 48 与数码管连线完好，问题出在上游计数器；若依然全黑，断电用万用表二极管档（红笔点段脚、黑笔点 3/8 脚）测数码管单体是否损坏。'
        },
        {
          title: '排查面包板电源轨中段断开与芯片浮插',
          body: 'SYB-118 等面包板左右电源轨中段常无内部连通，务必用万用表直接搭在芯片金属脚根部测电压，不要只测电源入口红黑线。'
        }
      ]
    },
    {
      id: 'seg-garbled',
      code: 'EM-02',
      title: '数码管显示乱码 / 缺段',
      shortHint: '出现怪字符、跳出非 0~9 符号或少一两笔',
      instrument: '万用表 DCV 档逐脚核对 + 静态给码',
      summary: '80% 的乱码源于 SN74LS48N 的 A/B/C/D 输入脚位非顺序排列，或计数器跑到 10~15 超出 BCD 码范围。',
      steps: [
        {
          title: '重查 74LS48 极易插错的 A/B/C/D 脚位',
          body: 'SN74LS48N 的 4 位 BCD 输入<strong>不是按顺序排的</strong>！正确映射为：<strong>7 脚 = A (最低位 2⁰)</strong>、<strong>1 脚 = B (2¹)</strong>、<strong>2 脚 = C (2²)</strong>、<strong>6 脚 = D (最高位 2³)</strong>。若把计数器 QA~QD 顺手接到了 1-2-6-7，数字会完全乱套。'
        },
        {
          title: '检查输入是否越界到 10~15（非 BCD 码）',
          body: '74LS48 输入 <code>1010~1110</code>（10~14）会显示怪异半截符号，输入 <code>1111</code>（15）直接全灭！用万用表测 <strong>D(6)、C(2)、B(1)、A(7)</strong> 四脚电平拼出二进制数，若超过 9，说明前级 161/191 反馈置数/清零未生效。'
        },
        {
          title: '强制全亮 8 精准抓出缺段线',
          body: '临时将 74LS48 <strong>3 脚 <span class="ov">LT</span></strong> 接 GND 应显示完整 <code>8</code>。哪一段不亮就单独顺线复查：<strong>74LS48 (13=a, 12=b, 11=c, 10=d, 9=e, 15=f, 14=g)</strong> ↔ <strong>SM4205 (7=a, 6=b, 4=c, 2=d, 1=e, 9=f, 10=g)</strong>（5 脚为 dp 小数点）。'
        },
        {
          title: '检查同列短路与悬空虚接',
          body: '检查是否不小心将两根段线插进了面包板同一纵列（5 孔互通），以及跳线针脚是否插歪未接触簧片。'
        }
      ]
    },
    {
      id: 'cnt-stuck',
      code: 'EM-03',
      title: '计数器给时钟不走',
      shortHint: '输出始终停在 0 或固定数字，怎么发脉冲都不动',
      instrument: '万用表 DCV 档 + 示波器 / Scopy',
      summary: '90% 是漏拉高/拉低使能控制脚（161 的 1/7/9/10 或 191 的 4 脚），或信号源没设成 0~5V 方波/未共地。',
      steps: [
        {
          title: '核对 74HC161 四大控制脚（1、7、9、10 全接电）',
          body: '用万用表逐脚测 74HC161：<strong>1 脚 <span class="ov">CLR</span></strong>、<strong>9 脚 <span class="ov">LOAD</span></strong>、<strong>7 脚 ENP</strong>、<strong>10 脚 ENT</strong> 全部必须为高电平（≈ +5V）。任意一脚悬空或为 0V 都会锁死或清零。'
        },
        {
          title: '核对 74HC191 反向使能与时钟脚位',
          body: '若用的是 74HC191：<strong>4 脚 <span class="ov">CTEN</span> 必须接 GND（0V 低有效）</strong> 才能计数！<strong>11 脚 <span class="ov">LOAD</span></strong> 必须为高电平，且时钟脚在<strong>上排 14 脚</strong>（切勿按 161 习惯插到 2 脚）。'
        },
        {
          title: '断开反馈门，排除逻辑死锁',
          body: '拔掉接入 161 的 1/9 脚（或 191 的 11 脚）的译码反馈线并临时改接 VCC：若松手立刻开始正常 0~15 计数，说明译码与非门接错，一直在当前状态输出低电平把计数器锁死了。'
        },
        {
          title: '示波器直测芯片 CLK 脚波形与共地',
          body: '探头直接点在 <strong>161 (2 脚)</strong> 或 <strong>191 (14 脚)</strong> 金属腿上：方波必须为 <strong>0V ~ +5V 单极性脉冲</strong>（信号源若设成 ±2.5V 对称波会导致逻辑误判或损坏输入保护二极管），且信号源黑夹子必须与面包板 <strong>GND 共地</strong>。'
        }
      ]
    },
    {
      id: 'cnt-glitch',
      code: 'EM-04',
      title: '计数器多跳 / 手靠近乱闪',
      shortHint: '按一次跳好几格，或者手一靠近芯片数字就疯狂乱跳',
      instrument: '示波器单次触发 (Single) 抓 CLK 与电源轨',
      summary: '典型 CMOS 悬空感应 + 按键机械抖动 + 缺少 0.1μF 去耦电容三大元凶同时作祟。',
      steps: [
        {
          title: '消灭全板所有 CMOS 悬空输入脚',
          body: '74HC 系列输入阻抗极高，手靠近就像天线耦合 50Hz 干扰！请把同板 <code>74HC00 / 74HC04 / 74HC20 / 74HC161 / 191</code> <strong>所有未用门的输入端全接 GND 或 VCC</strong>（输出脚留空即可）。'
        },
        {
          title: '紧贴时序芯片电源脚加 0.1μF (104) 去耦电容',
          body: '在每片时序芯片（161/191/74/194）的 <strong>VCC (16/14 脚) 与 GND (8/7 脚)</strong> 之间就近跨接一颗 <strong>0.1μF（丝印 104）瓷片电容</strong>，滤除同时翻转造成的电源轨瞬间塌陷毛刺。'
        },
        {
          title: '排除手动开关/跳线抖动',
          body: '直接用普通拨动开关或手拿跳线碰 VCC/GND 充当 CLK，机械弹跳会在几毫秒内发出十几个上升沿！调试必须改用信号源方波（1Hz~10Hz）、实验箱消抖单脉冲源，或用两路 <strong>74HC00 搭基本 RS 消抖锁存器</strong>。'
        },
        {
          title: '把异步清零/纹波级联改成同步方案',
          body: '多片级联时严禁把低位进位 RCO 直接塞进高位 CLK（异步纹波易出竞争毛刺），应采用<strong>同步级联</strong>（两片 CLK 并联，低位 161 的 15 脚 RCO 接高位 7 脚 ENP 与 10 脚 ENT），改进制优先选同步 <span class="ov">LOAD</span>。'
        }
      ]
    },
    {
      id: 'ic-hot',
      code: 'EM-05',
      title: '芯片通电 3 秒发烫',
      shortHint: '手指轻触封装明显灼热，电源电流表飙升或限流保护',
      instrument: '立即断电！万用表蜂鸣档（断电测通断）',
      summary: '第一秒务必先关电源！99% 是芯片插反导致电源反接，或两个输出脚硬连在一起短路“打架”。',
      steps: [
        {
          title: '立刻断电，核查缺口朝向是否插反',
          body: '检查所有 DIP 芯片的半圆<strong>缺口是否统一朝左</strong>：DIP-14 必须<strong>左上 14=VCC、右下 7=GND</strong>；DIP-16 必须<strong>左上 16=VCC、右下 8=GND</strong>。芯片插反会使内部衬底二极管正向导通大电流短路，几秒内烫手甚至烧毁。'
        },
        {
          title: '断电蜂鸣档查输出脚短路与“双输出互连”',
          body: '拔掉电源，用蜂鸣档测面包板 VCC 与 GND 是否直通。顺线逐一检查是否有<strong>两个芯片输出脚误插同一列</strong>（如把 161 的 QA 接到 74HC00 的输出 3 脚，一高一低硬拉短路），或把输出脚错接到了电源/地轨。'
        },
        {
          title: '核对稳压电源电压是否为 +5.0V',
          body: '确认直流稳压源输出准确为 <strong>+5.0V</strong>（TTL 如 74LS04/74LS48 严苛要求 4.75~5.25V，误调到 9V/12V 会秒烧），同时核对红黑鳄鱼夹极性未反接。'
        },
        {
          title: '单芯片空载复测，隔离已损坏芯片',
          body: '曾剧烈发烫的芯片可能内部已击穿，拔下后换新片空插仅接 VCC/GND，正常单颗静态电流应 <code>&lt; 10mA</code>；确认坏片务必单独标记放回，避免下一位继续踩坑。'
        }
      ]
    },
    {
      id: 'led-dim',
      code: 'EM-06',
      title: 'LED 极其暗淡',
      shortHint: '灯珠微弱发亮几乎看不清，或仅隐约泛红/发白',
      instrument: '万用表 DCV 档 + 电阻档（断电复测阻值）',
      summary: '最常见元凶是用 74LS 高电平硬推 LED（拉电流仅 0.4mA），或把 470Ω 拿成了 47kΩ。',
      steps: [
        {
          title: '检查是否用 74LS04 等 TTL 高电平推 LED',
          body: '<strong>74LS 系列高电平拉电流 IOH 仅 0.4mA</strong>，接成“输出脚 → 电阻 → LED(+) → GND”会极其暗淡！请改用<strong>灌电流低电平点亮接法</strong>：<code>+5V → 470Ω~1kΩ → LED 长脚(+) → 短脚(-) → 74LS 输出脚</code>（灌电流高达 8mA），或换用对称驱动的 <strong>74HC04AP (±4mA)</strong>。'
        },
        {
          title: '断电实测限流电阻，防色环看错倍率',
          body: '4 色环电阻极易把 <strong>470Ω（黄紫棕）</strong> 误拿成 <strong>47kΩ（黄紫橙）</strong>，或把 <strong>1kΩ（棕黑红）</strong> 拿成 <strong>100kΩ（棕黑黄）</strong>！断电拆下一脚用万用表电阻档复测，5V 下推荐 <strong>470Ω ~ 1kΩ</strong>。'
        },
        {
          title: '区分白光 LED 压降偏高特性',
          body: '白光 LED 导通压降约 <code>3.0~3.2V</code>（红光仅 <code>1.8~2.0V</code>），若串 2kΩ~4.7kΩ 电流不足 0.5mA 会极暗；白 LED 建议配 <strong>470Ω</strong>，且每颗 LED 独立配一只限流电阻。'
        },
        {
          title: '测芯片输出脚空载电压排除“漏接 VCC 寄生供电”',
          body: '拔掉 LED 测芯片输出脚：正常高电平 CMOS 应为 <code>4.8~5.0V</code>、TTL 为 <code>3.4V+</code>。若空载只有 <code>1.5~2.5V</code>，往往是芯片<strong>漏接 VCC</strong>，靠输入引脚二极管“偷电”勉强亮灯；也可能是输出在高频振荡（用示波器确认占空比）。'
        }
      ]
    }
  ];

  // ========================================================================
  // 3. 互动 4 色环电阻速查器 数据与 SVG 渲染
  // ========================================================================

  const BAND_COLORS = [
    { val: 0, name: '黑', en: 'BLK', hex: '#1c1e24', text: '#f8fafc', mulExp: 0,  mulLabel: '×1Ω' },
    { val: 1, name: '棕', en: 'BRN', hex: '#7c3f1d', text: '#f8fafc', mulExp: 1,  mulLabel: '×10Ω' },
    { val: 2, name: '红', en: 'RED', hex: '#dc2626', text: '#ffffff', mulExp: 2,  mulLabel: '×100Ω' },
    { val: 3, name: '橙', en: 'ORG', hex: '#f97316', text: '#ffffff', mulExp: 3,  mulLabel: '×1kΩ' },
    { val: 4, name: '黄', en: 'YEL', hex: '#facc15', text: '#18181b', mulExp: 4,  mulLabel: '×10kΩ' },
    { val: 5, name: '绿', en: 'GRN', hex: '#16a34a', text: '#ffffff', mulExp: 5,  mulLabel: '×100kΩ' },
    { val: 6, name: '蓝', en: 'BLU', hex: '#2563eb', text: '#ffffff', mulExp: 6,  mulLabel: '×1MΩ' },
    { val: 7, name: '紫', en: 'VIO', hex: '#7c3aed', text: '#ffffff', mulExp: 7,  mulLabel: '×10MΩ' },
    { val: 8, name: '灰', en: 'GRY', hex: '#64748b', text: '#ffffff', mulExp: null, mulLabel: '' },
    { val: 9, name: '白', en: 'WHT', hex: '#f8fafc', text: '#18181b', mulExp: null, mulLabel: '' }
  ];

  const MUL_OPTIONS = [
    { exp: -2, name: '银', en: 'SLV', hex: '#cbd5e1', label: '×0.01Ω' },
    { exp: -1, name: '金', en: 'GLD', hex: '#d4a017', label: '×0.1Ω' },
    { exp: 0,  name: '黑', en: 'BLK', hex: '#1c1e24', label: '×1Ω' },
    { exp: 1,  name: '棕', en: 'BRN', hex: '#7c3f1d', label: '×10Ω' },
    { exp: 2,  name: '红', en: 'RED', hex: '#dc2626', label: '×100Ω' },
    { exp: 3,  name: '橙', en: 'ORG', hex: '#f97316', label: '×1kΩ' },
    { exp: 4,  name: '黄', en: 'YEL', hex: '#facc15', label: '×10kΩ' },
    { exp: 5,  name: '绿', en: 'GRN', hex: '#16a34a', label: '×100kΩ' },
    { exp: 6,  name: '蓝', en: 'BLU', hex: '#2563eb', label: '×1MΩ' }
  ];

  const TOL_OPTIONS = [
    { key: 'gold',   name: '金', en: 'GLD', hex: '#d4a017', label: '±5% (碳膜常用)' },
    { key: 'brown',  name: '棕', en: 'BRN', hex: '#7c3f1d', label: '±1%' },
    { key: 'red',    name: '红', en: 'RED', hex: '#dc2626', label: '±2%' },
    { key: 'silver', name: '银', en: 'SLV', hex: '#cbd5e1', label: '±10%' }
  ];

  const RESISTOR_USAGE_HINTS = {
    '100Ω':  '低阻限流 / 信号阻尼测试',
    '470Ω':  '5V 下 LED 限流主力（约 4~6.5mA，亮度清晰且护芯）',
    '1kΩ':   '通用 LED 限流（约 2~3mA）或基础门上拉/下拉电阻',
    '2kΩ':   '小电流 LED 指示或 TTL-CMOS 级间上拉',
    '3kΩ':   '分压偏置 / 中等上拉电阻',
    '4.7kΩ': '74LS 驱动 74HC 必配电平上拉电阻，或按键上拉',
    '6.8kΩ': 'RC 定时网络 / 分压电阻',
    '10kΩ':  'CMOS 闲置脚上拉/下拉、按键上拉经典阻值',
    '20kΩ':  'RC 延时与分压网络',
    '30kΩ':  'RC 定时 / 运算比例电阻',
    '47kΩ':  '易与 470Ω 混淆！常用于较长 RC 延时或弱上拉',
    '62kΩ':  'RC 定时 / 滤波匹配电阻',
    '100kΩ': '易与 1kΩ 混淆！CMOS 弱下拉 / 长周期 RC 定时',
    '120kΩ': 'RC 振荡与慢速充放电定时',
    '200kΩ': '高阻 RC 定时网络',
    '470kΩ': '极高阻弱偏置 / 长延时充放电',
    '1MΩ':   '高输入阻抗偏置 / 极长周期 RC 延时'
  };

  function parseResistorLabelToOhms(label) {
    const clean = String(label || '').replace(/\s+/g, '');
    const m = clean.match(/^([0-9]+(?:\.[0-9]+)?)(M|k|K)?Ω?$/);
    if (!m) return null;
    const base = parseFloat(m[1]);
    const unit = m[2];
    if (unit === 'M') return Math.round(base * 1000000);
    if (unit === 'k' || unit === 'K') return Math.round(base * 1000);
    return base;
  }

  function ohmsToBands(ohms) {
    if (!ohms || ohms <= 0) return null;
    let val = ohms;
    let exp = 0;
    while (val >= 100 && exp < 6) {
      val = val / 10;
      exp++;
    }
    while (val < 10 && exp > -2) {
      val = val * 10;
      exp--;
    }
    const rounded = Math.round(val);
    if (rounded < 10 || rounded > 99) return null;
    return {
      b1: Math.floor(rounded / 10),
      b2: rounded % 10,
      mul: exp
    };
  }

  function formatOhms(ohms) {
    if (ohms >= 1000000) {
      return Number((ohms / 1000000).toFixed(3)) + 'MΩ';
    }
    if (ohms >= 1000) {
      return Number((ohms / 1000).toFixed(3)) + 'kΩ';
    }
    return Number(ohms.toFixed(2)) + 'Ω';
  }

  function renderResistorSVG(b1Obj, b2Obj, mulObj, tolObj) {
    // 100% 离线内联 SVG（无外部命名空间 URL）
    return `
      <svg viewBox="0 0 560 150" style="width:100%;max-width:560px;display:block;margin:0 auto;user-select:none;" role="img" aria-label="4色环电阻实体示意图">
        <defs>
          <linearGradient id="resLeadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#94a3b8" />
            <stop offset="38%" stop-color="#f8fafc" />
            <stop offset="72%" stop-color="#cbd5e1" />
            <stop offset="100%" stop-color="#64748b" />
          </linearGradient>
          <linearGradient id="resBodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f5e3be" />
            <stop offset="25%" stop-color="#ebd09e" />
            <stop offset="76%" stop-color="#cfa96f" />
            <stop offset="100%" stop-color="#a88148" />
          </linearGradient>
          <linearGradient id="bandSheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.32" />
            <stop offset="30%" stop-color="#ffffff" stop-opacity="0.06" />
            <stop offset="78%" stop-color="#000000" stop-opacity="0.08" />
            <stop offset="100%" stop-color="#000000" stop-opacity="0.34" />
          </linearGradient>
          <filter id="resDrop" x="-5%" y="-10%" width="110%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#000000" flood-opacity="0.22" />
          </filter>
        </defs>

        <!-- 左右镀锡金属引线 -->
        <rect x="20" y="59" width="118" height="12" rx="3" fill="url(#resLeadGrad)" stroke="#64748b" stroke-width="0.8" />
        <rect x="422" y="59" width="118" height="12" rx="3" fill="url(#resLeadGrad)" stroke="#64748b" stroke-width="0.8" />

        <!-- 经典碳膜哑铃状主体 -->
        <g filter="url(#resDrop)">
          <path d="M 134 38
                   C 134 26, 174 26, 186 35
                   L 374 35
                   C 386 26, 426 26, 426 38
                   L 426 92
                   C 426 104, 386 104, 374 95
                   L 186 95
                   C 174 104, 134 104, 134 92 Z"
                fill="url(#resBodyGrad)" stroke="#8c6a38" stroke-width="1.3" />

          <!-- 第 1 环（十位） -->
          <rect x="196" y="35" width="22" height="60" fill="${b1Obj.hex}" />
          <rect x="196" y="35" width="22" height="60" fill="url(#bandSheen)" />

          <!-- 第 2 环（个位） -->
          <rect x="238" y="35" width="22" height="60" fill="${b2Obj.hex}" />
          <rect x="238" y="35" width="22" height="60" fill="url(#bandSheen)" />

          <!-- 第 3 环（倍率） -->
          <rect x="280" y="35" width="22" height="60" fill="${mulObj.hex}" />
          <rect x="280" y="35" width="22" height="60" fill="url(#bandSheen)" />

          <!-- 第 4 环（误差，右侧拉开间距） -->
          <rect x="342" y="35" width="22" height="60" fill="${tolObj.hex}" />
          <rect x="342" y="35" width="22" height="60" fill="url(#bandSheen)" />
        </g>

        <!-- 下方引线标注 -->
        <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
          <line x1="207" y1="98" x2="207" y2="115" stroke="var(--text-faint)" stroke-width="1" stroke-dasharray="2 2" />
          <text x="207" y="129" fill="var(--text-main)">1环 ${b1Obj.name}(${b1Obj.val})</text>

          <line x1="249" y1="98" x2="249" y2="115" stroke="var(--text-faint)" stroke-width="1" stroke-dasharray="2 2" />
          <text x="249" y="143" fill="var(--text-main)">2环 ${b2Obj.name}(${b2Obj.val})</text>

          <line x1="291" y1="98" x2="291" y2="115" stroke="var(--text-faint)" stroke-width="1" stroke-dasharray="2 2" />
          <text x="291" y="129" fill="var(--text-main)">3环 ${mulObj.name}(${mulObj.label})</text>

          <line x1="353" y1="98" x2="353" y2="115" stroke="var(--text-faint)" stroke-width="1" stroke-dasharray="2 2" />
          <text x="353" y="143" fill="var(--accent-text)">4环 ${tolObj.name}(${tolObj.label.split(' ')[0]})</text>
        </g>
      </svg>
    `;
  }

  function renderLedPolaritySVG() {
    return `
      <svg viewBox="0 0 320 176" style="width:100%;max-width:320px;display:block;margin:0 auto;user-select:none;" role="img" aria-label="LED 正负极与切平缺口识别图">
        <!-- LED 侧视图 -->
        <text x="82" y="18" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="700" font-family="ui-monospace, monospace">侧视：长正短负</text>
        <!-- 穹顶 -->
        <path d="M 52 86 L 52 50 A 30 30 0 0 1 112 50 L 112 86 Z" fill="rgba(225, 29, 72, 0.16)" stroke="var(--high)" stroke-width="1.6" />
        <!-- 底座法兰（右侧平切示意） -->
        <rect x="46" y="84" width="68" height="9" rx="2" fill="rgba(225, 29, 72, 0.25)" stroke="var(--high)" stroke-width="1.4" />
        <!-- 内部支架：左小(+) 右大旗帜(-) -->
        <path d="M 68 86 L 68 58 L 74 58" fill="none" stroke="var(--text-muted)" stroke-width="1.8" />
        <path d="M 94 86 L 94 55 L 82 55 L 82 67 L 94 67" fill="var(--text-muted)" opacity="0.55" stroke="var(--text-muted)" stroke-width="1.2" />
        <!-- 长脚 (+) 与 短脚 (-) -->
        <line x1="68" y1="93" x2="68" y2="152" stroke="var(--high)" stroke-width="3" stroke-linecap="round" />
        <line x1="94" y1="93" x2="94" y2="134" stroke="var(--low)" stroke-width="3" stroke-linecap="round" />
        <text x="53" y="148" text-anchor="middle" fill="var(--high)" font-size="11.5" font-weight="800" font-family="ui-monospace, monospace">+ 长</text>
        <text x="112" y="132" text-anchor="middle" fill="var(--low)" font-size="11.5" font-weight="800" font-family="ui-monospace, monospace">- 短</text>
        <text x="82" y="168" text-anchor="middle" fill="var(--text-faint)" font-size="10.5">内部大旗帜 = 负极(-)</text>

        <!-- 分割线 -->
        <line x1="164" y1="16" x2="164" y2="164" stroke="var(--border-main)" stroke-width="1" stroke-dasharray="3 3" />

        <!-- LED 俯视图（平切口） -->
        <text x="242" y="18" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="700" font-family="ui-monospace, monospace">俯视：切平缺口为负</text>
        <!-- 带右侧平切的圆底 -->
        <path d="M 271 58 A 34 34 0 1 0 271 106 L 271 58 Z" fill="rgba(225, 29, 72, 0.14)" stroke="var(--high)" stroke-width="1.6" />
        <line x1="271" y1="56" x2="271" y2="108" stroke="var(--low)" stroke-width="3.2" />
        <circle cx="228" cy="82" r="4" fill="var(--high)" />
        <circle cx="254" cy="82" r="4" fill="var(--low)" />
        <text x="228" y="100" text-anchor="middle" fill="var(--high)" font-size="11" font-weight="800" font-family="ui-monospace, monospace">+</text>
        <text x="254" y="100" text-anchor="middle" fill="var(--low)" font-size="11" font-weight="800" font-family="ui-monospace, monospace">-</text>
        <text x="242" y="136" text-anchor="middle" fill="var(--low)" font-size="11" font-weight="700">右侧平边 = 阴极 (-)</text>
        <text x="242" y="154" text-anchor="middle" fill="var(--text-faint)" font-size="10.5">剪短引脚后靠平边照样辨认</text>
      </svg>
    `;
  }

  // ========================================================================
  // 4. 公开视图渲染 1：renderToolsView(container) — 搭电路工具
  // ========================================================================

  function renderCounterSubTab(panel) {
    const modeOptionsHtml = Object.keys(COUNTER_MODES).map(function (key) {
      const selected = key === state.counter.mode ? ' selected' : '';
      return '<option value="' + key + '"' + selected + '>' + COUNTER_MODES[key].label + '</option>';
    }).join('');

    const isClr = COUNTER_MODES[state.counter.mode].forceZeroStart;

    panel.innerHTML =
      '<div class="panel-card">' +
        '<div class="sec-kicker">MOD-N COUNTER DESIGNER · 自动译码与极简门求解</div>' +
        '<h3 class="sec-title">任意 N 进制计数器设计器（支持自定义起始值 S）</h3>' +

        '<div class="form-row">' +
          '<label class="field" style="min-width:255px;flex:1 1 255px;">' +
            '<span>芯片与反馈方式</span>' +
            '<select id="st-cnt-mode">' + modeOptionsHtml + '</select>' +
          '</label>' +
          '<label class="field" style="width:120px;">' +
            '<span>目标进制 N (2~16)</span>' +
            '<input id="st-cnt-n" type="number" min="2" max="16" value="' + state.counter.n + '" />' +
          '</label>' +
          '<label class="field" style="width:130px;">' +
            '<span>起始值 S (0~15)</span>' +
            '<input id="st-cnt-s" type="number" min="0" max="15" value="' + (isClr ? 0 : state.counter.s) + '"' + (isClr ? ' disabled' : '') + ' />' +
          '</label>' +
        '</div>' +

        '<div class="st-preset-row">' +
          '<span class="st-preset-label">考题速选：</span>' +
          '<button type="button" class="pill-btn" data-preset="161-load,10,0">161 同步十进制 (0~9)</button>' +
          '<button type="button" class="pill-btn" data-preset="161-load,6,0">161 同步六进制 (0~5)</button>' +
          '<button type="button" class="pill-btn" data-preset="161-load,12,1">1~12 小时计数 (S=1)</button>' +
          '<button type="button" class="pill-btn" data-preset="161-clr,10,0">161 异步清零十进制</button>' +
          '<button type="button" class="pill-btn" data-preset="191-down,10,9">191 倒计时 9→0</button>' +
          '<button type="button" class="pill-btn" data-preset="191-up,10,0">191 加计数 0~9</button>' +
        '</div>' +

        '<div id="st-cnt-output"></div>' +
      '</div>';

    const modeEl = panel.querySelector('#st-cnt-mode');
    const nEl = panel.querySelector('#st-cnt-n');
    const sEl = panel.querySelector('#st-cnt-s');
    const outEl = panel.querySelector('#st-cnt-output');

    function updateCounterView(syncInputs) {
      const design = computeCounterDesign(state.counter.mode, state.counter.n, state.counter.s);
      state.counter.n = design.n;
      state.counter.s = design.s;

      const lockS = design.cfg.forceZeroStart;
      sEl.disabled = lockS;
      if (syncInputs || lockS) {
        modeEl.value = state.counter.mode;
        nEl.value = String(design.n);
        sEl.value = String(design.s);
      }
      outEl.innerHTML = renderCounterResultHtml(design);

      // 高亮匹配的快捷按钮
      panel.querySelectorAll('[data-preset]').forEach(function (btn) {
        const parts = btn.getAttribute('data-preset').split(',');
        const active =
          parts[0] === state.counter.mode &&
          Number(parts[1]) === state.counter.n &&
          Number(parts[2]) === state.counter.s;
        btn.classList.toggle('active', active);
      });
    }

    modeEl.addEventListener('change', function () {
      state.counter.mode = modeEl.value;
      // 切换到减计数且当前 S 明显小于 N-1 时，仍由 computeCounterDesign 统一自动钳位并提示
      updateCounterView(true);
    });

    nEl.addEventListener('input', function () {
      if (nEl.value === '') return;
      const v = parseInt(nEl.value, 10);
      if (!isNaN(v)) {
        state.counter.n = v;
        updateCounterView(false);
      }
    });
    nEl.addEventListener('change', function () {
      state.counter.n = parseInt(nEl.value, 10);
      updateCounterView(true);
    });

    sEl.addEventListener('input', function () {
      if (sEl.value === '') return;
      const v = parseInt(sEl.value, 10);
      if (!isNaN(v)) {
        state.counter.s = v;
        updateCounterView(false);
      }
    });
    sEl.addEventListener('change', function () {
      state.counter.s = parseInt(sEl.value, 10);
      updateCounterView(true);
    });

    panel.querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const parts = btn.getAttribute('data-preset').split(',');
        state.counter.mode = parts[0];
        state.counter.n = Number(parts[1]);
        state.counter.s = Number(parts[2]);
        updateCounterView(true);
      });
    });

    updateCounterView(true);
  }

  function renderDebugSubTab(panel) {
    const buttonsHtml = SYMPTOMS.map(function (sym) {
      const active = sym.id === state.symptomId ? ' active' : '';
      return (
        '<button type="button" class="symptom-btn' + active + '" data-symptom="' + sym.id + '">' +
          '<div class="st-sym-code">' + sym.code + '</div>' +
          '<div class="st-sym-title">' + sym.title + '</div>' +
          '<div class="st-sym-hint">' + sym.shortHint + '</div>' +
        '</button>'
      );
    }).join('');

    panel.innerHTML =
      '<div class="panel-card">' +
        '<div class="sec-kicker">LAB EMERGENCY TRIAGE · 6 大考场高频急诊</div>' +
        '<h3 class="sec-title">考试症状急诊排错向导（点击症状按序查脚）</h3>' +
        '<div class="symptom-grid">' + buttonsHtml + '</div>' +
        '<div id="st-sym-detail"></div>' +
      '</div>';

    const detailEl = panel.querySelector('#st-sym-detail');

    function renderSymptomDetail() {
      const sym = SYMPTOMS.find(function (x) { return x.id === state.symptomId; }) || SYMPTOMS[0];
      const stepsHtml = sym.steps.map(function (step, idx) {
        return (
          '<li class="st-step-item">' +
            '<span class="st-step-num">' + (idx + 1) + '</span>' +
            '<div>' +
              '<div class="st-step-title">' + step.title + '</div>' +
              '<div class="st-step-body">' + step.body + '</div>' +
            '</div>' +
          '</li>'
        );
      }).join('');

      detailEl.innerHTML =
        '<div class="result-box">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
            '<div>' +
              '<span class="sec-kicker">' + sym.code + ' · 排查流程</span>' +
              '<h4 style="margin:2px 0 0;font-size:16px;font-weight:800;">' + sym.title + '</h4>' +
            '</div>' +
            '<span class="tag accent">推荐仪表：' + sym.instrument + '</span>' +
          '</div>' +
          '<div class="mnemonic-bar" style="margin-bottom:4px;">首诊判断：' + sym.summary + '</div>' +
          '<ol class="st-step-list">' + stepsHtml + '</ol>' +
        '</div>';
    }

    panel.querySelectorAll('[data-symptom]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.symptomId = btn.getAttribute('data-symptom');
        panel.querySelectorAll('[data-symptom]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-symptom') === state.symptomId);
        });
        renderSymptomDetail();
      });
    });

    renderSymptomDetail();
  }

  function renderToolsView(container) {
    if (!container) return;
    ensureScopedStyles();

    container.innerHTML =
      '<section class="hall-hero">' +
        '<div>' +
          '<div class="hero-eyebrow">WORKBENCH TOOLS · 实战搭电路工具</div>' +
          '<h1 class="hero-title">搭电路工具</h1>' +
          '<p class="hero-sub">任意 N 进制计数器自动译码求解（支持自定义起始值）与 6 大面包板急诊排错流程。</p>' +
        '</div>' +
      '</section>' +
      '<div class="tool-tabs" role="tablist">' +
        '<button type="button" class="tool-tab-btn' + (state.toolTab === 'counter' ? ' active' : '') + '" data-tool-tab="counter">任意 N 进制计数器设计器</button>' +
        '<button type="button" class="tool-tab-btn' + (state.toolTab === 'debug' ? ' active' : '') + '" data-tool-tab="debug">考试症状急诊排错向导</button>' +
      '</div>' +
      '<div id="st-tools-stage"></div>';

    const stage = container.querySelector('#st-tools-stage');

    function mountActiveSubTab() {
      container.querySelectorAll('[data-tool-tab]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-tool-tab') === state.toolTab);
      });
      if (state.toolTab === 'counter') {
        renderCounterSubTab(stage);
      } else {
        renderDebugSubTab(stage);
      }
    }

    container.querySelectorAll('[data-tool-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.toolTab = btn.getAttribute('data-tool-tab');
        mountActiveSubTab();
      });
    });

    mountActiveSubTab();
  }

  // ========================================================================
  // 5. 公开视图渲染 2：renderPartsView(container) — 基础元件
  // ========================================================================

  function renderPartsView(container) {
    if (!container) return;
    ensureScopedStyles();

    const dbParts = (window.SEU_DB && window.SEU_DB.labParts) || {
      resistors: ['100Ω', '470Ω', '1kΩ', '2kΩ', '4.7kΩ', '10kΩ', '47kΩ', '100kΩ', '1MΩ'],
      ceramicCaps: ['1nF', '10nF', '0.1μF (104 去耦主力)', '1μF'],
      electroCaps: ['4.7μF', '10μF', '100μF'],
      inductors: ['1μH', '10μH', '47μH', '100μH', '470μH', '1mH'],
      leds: ['红 LED (~1.8-2.0V)', '黄 LED (~2.0-2.1V)', '绿 LED (~2.1-2.4V)', '白 LED (~3.0-3.2V)']
    };

    const stockResistors = dbParts.resistors.map(function (label) {
      const ohms = parseResistorLabelToOhms(label);
      const bands = ohmsToBands(ohms);
      return { label: label, ohms: ohms, bands: bands };
    });

    // 瓷片电容 3 位码映射补充
    const capCodeHints = {
      '1nF': '码值 102',
      '10nF': '码值 103',
      '1μF': '码值 105'
    };

    const ceramicPillsHtml = dbParts.ceramicCaps.map(function (item) {
      const isDecouple = item.indexOf('104') !== -1 || item.indexOf('0.1μF') !== -1;
      const extra = capCodeHints[item] ? ' · ' + capCodeHints[item] : '';
      return '<span class="st-part-pill' + (isDecouple ? ' is-key' : '') + '">' + (isDecouple ? '★ ' : '') + item + extra + '</span>';
    }).join('');

    const electroPillsHtml = dbParts.electroCaps.map(function (item) {
      return '<span class="st-part-pill">' + item + '</span>';
    }).join('');

    const inductorPillsHtml = dbParts.inductors.map(function (item) {
      return '<span class="st-part-pill">' + item + '</span>';
    }).join('');

    // LED 表格行（基于 labParts.leds 自动附带 5V 限流估算）
    const ledRowsHtml = dbParts.leds.map(function (item) {
      let vfMid = 2.0;
      let recR = '470Ω ~ 1kΩ';
      if (item.indexOf('红') !== -1) { vfMid = 1.9; recR = '470Ω ~ 1kΩ'; }
      else if (item.indexOf('黄') !== -1) { vfMid = 2.05; recR = '470Ω ~ 1kΩ'; }
      else if (item.indexOf('绿') !== -1) { vfMid = 2.25; recR = '470Ω ~ 1kΩ'; }
      else if (item.indexOf('白') !== -1) { vfMid = 3.1; recR = '470Ω（优先）'; }
      const i470 = ((5.0 - vfMid) / 0.47).toFixed(1);
      const i1k = ((5.0 - vfMid) / 1.0).toFixed(1);
      return (
        '<tr>' +
          '<td><strong>' + item + '</strong></td>' +
          '<td class="mono">' + i470 + ' mA</td>' +
          '<td class="mono">' + i1k + ' mA</td>' +
          '<td class="mono">' + recR + '</td>' +
        '</tr>'
      );
    }).join('');

    // 生成 4 环色块选择列
    const b1BtnsHtml = BAND_COLORS.filter(function (c) { return c.val >= 1; }).map(function (c) {
      return (
        '<button type="button" class="st-swatch-btn" data-band="b1" data-val="' + c.val + '">' +
          '<span style="display:inline-flex;align-items:center;gap:6px;"><span class="st-swatch-dot" style="background:' + c.hex + ';"></span>' + c.name + '</span>' +
          '<span>' + c.val + '</span>' +
        '</button>'
      );
    }).join('');

    const b2BtnsHtml = BAND_COLORS.map(function (c) {
      return (
        '<button type="button" class="st-swatch-btn" data-band="b2" data-val="' + c.val + '">' +
          '<span style="display:inline-flex;align-items:center;gap:6px;"><span class="st-swatch-dot" style="background:' + c.hex + ';"></span>' + c.name + '</span>' +
          '<span>' + c.val + '</span>' +
        '</button>'
      );
    }).join('');

    const mulBtnsHtml = MUL_OPTIONS.map(function (m) {
      return (
        '<button type="button" class="st-swatch-btn" data-band="mul" data-val="' + m.exp + '">' +
          '<span style="display:inline-flex;align-items:center;gap:6px;"><span class="st-swatch-dot" style="background:' + m.hex + ';"></span>' + m.name + '</span>' +
          '<span>' + m.label + '</span>' +
        '</button>'
      );
    }).join('');

    const tolBtnsHtml = TOL_OPTIONS.map(function (t) {
      return (
        '<button type="button" class="st-swatch-btn" data-band="tol" data-val="' + t.key + '">' +
          '<span style="display:inline-flex;align-items:center;gap:6px;"><span class="st-swatch-dot" style="background:' + t.hex + ';"></span>' + t.name + '</span>' +
          '<span>' + t.label.split(' ')[0] + '</span>' +
        '</button>'
      );
    }).join('');

    const stockBtnsHtml = stockResistors.map(function (r) {
      return '<button type="button" class="st-stock-btn" data-stock-label="' + r.label + '">' + r.label + '</button>';
    }).join('');

    container.innerHTML =
      '<section class="hall-hero">' +
        '<div>' +
          '<div class="hero-eyebrow">LAB PARTS & PASSIVES · 实验盒基础元件速查</div>' +
          '<h1 class="hero-title">基础元件与色环速查</h1>' +
          '<p class="hero-sub">4 色环电阻正反速算（联动实验盒 17 种阻值）、电容电感库存极性及 LED 限流/驱动规范。</p>' +
        '</div>' +
      '</section>' +

      // 板块 A：互动 4 色环电阻速查器
      '<section class="workbench-card">' +
        '<div class="workbench-head">' +
          '<div>' +
            '<div class="sec-kicker">4-BAND RESISTOR DECODER · 互动 4 色环电阻速查器</div>' +
            '<h2 class="sec-title">点色环算阻值 ↔ 点实验盒阻值反查色环</h2>' +
          '</div>' +
          '<span class="tag">实验盒共 ' + stockResistors.length + ' 种标称电阻</span>' +
        '</div>' +

        '<div class="st-res-stage">' +
          '<div class="st-res-readout" id="st-res-readout"></div>' +
          '<div id="st-res-svg-wrap"></div>' +
        '</div>' +

        '<div style="margin-top:14px;">' +
          '<div class="sw-label">实验盒库存电阻快选（点击自动反查对应 4 色环）：</div>' +
          '<div class="st-stock-grid" id="st-res-stock-grid">' + stockBtnsHtml + '</div>' +
        '</div>' +

        '<div class="st-res-bands-grid">' +
          '<div class="st-band-col">' +
            '<div class="st-band-col-head"><span>第 1 环 · 十位</span><span>1~9</span></div>' +
            '<div class="st-swatch-list">' + b1BtnsHtml + '</div>' +
          '</div>' +
          '<div class="st-band-col">' +
            '<div class="st-band-col-head"><span>第 2 环 · 个位</span><span>0~9</span></div>' +
            '<div class="st-swatch-list">' + b2BtnsHtml + '</div>' +
          '</div>' +
          '<div class="st-band-col">' +
            '<div class="st-band-col-head"><span>第 3 环 · 倍率</span><span>10ⁿ</span></div>' +
            '<div class="st-swatch-list">' + mulBtnsHtml + '</div>' +
          '</div>' +
          '<div class="st-band-col">' +
            '<div class="st-band-col-head"><span>第 4 环 · 误差</span><span>TOL</span></div>' +
            '<div class="st-swatch-list">' + tolBtnsHtml + '</div>' +
            '<div class="st-alert" style="margin-top:10px;font-size:11.5px;">💡 <strong>防拿错提示：</strong>若实验盒拿到<strong>蓝色底 5 色环</strong>精密金属膜电阻，前 3 环为数字、第 4 环为倍率、第 5 环为误差（棕 ±1%）；拿不准直接用万用表电阻档复测。</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      // 板块 B：实验盒库存清单 & LED 极性/限流速查
      '<section class="info-grid">' +
        '<div class="panel-card">' +
          '<div class="sec-kicker">CAPACITORS · 瓷片电容 & 电解电容</div>' +
          '<h3 class="sec-title">实验盒电容库存与去耦/极性须知</h3>' +
          '<div class="sw-label" style="margin-top:12px;">瓷片电容（无极性，正反随便插）：</div>' +
          '<div class="st-part-pills">' + ceramicPillsHtml + '</div>' +
          '<div class="mnemonic-bar" style="margin-top:12px;">★ 去耦主力 0.1μF（丝印 104）：每片 74HC161 / 191 / 74 / 194 旁就近跨接在 VCC 与 GND 之间，专治计数器乱跳与毛刺！</div>' +
          '<div class="sw-label" style="margin-top:12px;">铝电解电容（有极性，严禁反接！）：</div>' +
          '<div class="st-part-pills">' + electroPillsHtml + '</div>' +
          '<ul class="bullet-list">' +
            '<li><strong>正极 (+)：</strong>长引脚一侧，接高电位。</li>' +
            '<li><strong>负极 (-)：</strong>短引脚 + <strong>外壳白色/灰色条纹（带“-”号）</strong>一侧，接 GND 或低电位；反接会剧烈发热漏液甚至鼓包。</li>' +
          '</ul>' +
        '</div>' +

        '<div class="panel-card">' +
          '<div class="sec-kicker">INDUCTORS & IDENTIFICATION · 电感库存与混料防坑</div>' +
          '<h3 class="sec-title">实验盒电感清单与外观区分</h3>' +
          '<div class="sw-label" style="margin-top:12px;">库存标称电感值：</div>' +
          '<div class="st-part-pills">' + inductorPillsHtml + '</div>' +
          '<ul class="bullet-list" style="margin-top:12px;">' +
            '<li><strong>外观防混淆：</strong>色环电感通常呈<strong>墨绿/蓝绿色且鼓肚较胖</strong>，别当作色环电阻插进限流回路！数字逻辑主干实验几乎不用电感，仅部分选做滤波/振荡实验涉及。</li>' +
            '<li><strong>万用表秒辨电阻 vs 电感：</strong>电感直流电阻极小（通常仅 <code>0.5Ω ~ 几十 Ω</code>），蜂鸣档往往会响；470Ω 以上电阻绝不会蜂鸣。</li>' +
            '<li><strong>瓷片电容 3 位码口诀：</strong>前两位为有效数字，第 3 位为补零个数（单位 pF）：<code>102 = 1nF</code>、<code>103 = 10nF</code>、<code>104 = 100nF = 0.1μF</code>、<code>105 = 1μF</code>。</li>' +
          '</ul>' +
        '</div>' +

        '<div class="panel-card full">' +
          '<div class="sec-kicker">LED POLARITY & CURRENT LIMIT · LED 极性 / 限流 / 驱动速查</div>' +
          '<h3 class="sec-title">LED 极性识别、5V 限流电阻速查与 74LS vs 74HC 驱动警告</h3>' +
          '<div class="st-led-grid">' +
            '<div>' +
              '<table class="spec-table" style="margin-top:0;">' +
                '<thead><tr><th>实验盒 LED 型号与压降 VF</th><th>5V 串 470Ω</th><th>5V 串 1kΩ</th><th>推荐限流阻值</th></tr></thead>' +
                '<tbody>' + ledRowsHtml + '</tbody>' +
              '</table>' +
              '<ul class="bullet-list">' +
                '<li><strong>极性双保险口诀：</strong><strong>长脚正极 (+ 阳极)</strong>、<strong>短脚 / 底座切平缺口 / 内部大旗帜支架 = 负极 (- 阴极)</strong>。</li>' +
                '<li><strong>5V 供电限流规范：</strong>严禁无电阻直连电源或芯片输出！常规推荐 <strong>470Ω ~ 1kΩ</strong>（工作电流 <code>2 ~ 6.6 mA</code>，清晰不刺眼且远低于芯片单脚限流上限）。</li>' +
              '</ul>' +
              '<div class="st-alert is-danger">' +
                '⚡ <strong>74LS (TTL) vs 74HC (CMOS) 点灯生死差：</strong>' +
                '<code>74HC</code>（如 74HC04AP / 74HC00 / 74HC161）拉/灌电流对称（<code>±4mA</code>），高电平推亮或低电平灌亮都亮；' +
                '而 <code>74LS</code>（如 74LS04）高电平拉电流极弱（仅 <strong>0.4mA</strong>）、低电平灌电流很强（<strong>8mA</strong>）——<strong>74LS 点 LED 务必用低电平灌电流接法</strong>（<code>+5V → 470Ω~1kΩ → LED(+) → LED(-) → 74LS 输出脚</code>）！' +
              '</div>' +
            '</div>' +
            '<div class="st-subbox" style="padding:12px;">' +
              renderLedPolaritySVG() +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';

    const readoutEl = container.querySelector('#st-res-readout');
    const svgWrapEl = container.querySelector('#st-res-svg-wrap');

    function updateResistorUI() {
      const b1Obj = BAND_COLORS.find(function (c) { return c.val === state.resistor.b1; }) || BAND_COLORS[4];
      const b2Obj = BAND_COLORS.find(function (c) { return c.val === state.resistor.b2; }) || BAND_COLORS[7];
      const mulObj = MUL_OPTIONS.find(function (m) { return m.exp === state.resistor.mul; }) || MUL_OPTIONS[3];
      const tolObj = TOL_OPTIONS.find(function (t) { return t.key === state.resistor.tol; }) || TOL_OPTIONS[0];

      const ohms = (b1Obj.val * 10 + b2Obj.val) * Math.pow(10, mulObj.exp);
      const formatted = formatOhms(ohms);

      // 检查是否命中实验盒库存电阻
      const matchedStock = stockResistors.find(function (r) {
        return r.ohms !== null && Math.abs(r.ohms - ohms) / Math.max(ohms, 1e-9) < 1e-6;
      });

      const hintText = matchedStock && RESISTOR_USAGE_HINTS[matchedStock.label]
        ? RESISTOR_USAGE_HINTS[matchedStock.label]
        : '自定义色环组合（非实验盒标配阻值，可用串联/并联凑出）';

      const stockBadge = matchedStock
        ? '<span class="tag" style="background:rgba(52,211,153,0.18);color:#34d399;border-color:transparent;">✓ 实验盒库存：' + matchedStock.label + '</span>'
        : '<span class="tag" style="background:rgba(148,163,184,0.16);color:#cbd5e1;border-color:transparent;">非标配阻值</span>';

      readoutEl.innerHTML =
        '<div>' +
          '<div class="st-res-val">' + formatted + ' <span style="font-size:15px;color:#cbd5e1;font-weight:600;">' + tolObj.label.split(' ')[0] + '</span></div>' +
          '<div class="screen-bin">色环口诀：' + b1Obj.name + ' - ' + b2Obj.name + ' - ' + mulObj.name + ' - ' + tolObj.name +
            ' （' + b1Obj.val + b2Obj.val + ' ' + mulObj.label + '）</div>' +
        '</div>' +
        '<div style="text-align:right;max-width:360px;">' +
          '<div style="margin-bottom:5px;">' + stockBadge + '</div>' +
          '<div style="font-size:12px;color:#cbd5e1;line-height:1.45;">' + hintText + '</div>' +
        '</div>';

      svgWrapEl.innerHTML = renderResistorSVG(b1Obj, b2Obj, mulObj, tolObj);

      // 同步高亮 4 环选中态
      container.querySelectorAll('[data-band]').forEach(function (btn) {
        const band = btn.getAttribute('data-band');
        const val = btn.getAttribute('data-val');
        const cur = String(state.resistor[band]);
        btn.classList.toggle('active', val === cur);
      });

      // 同步高亮实验盒库存快选按钮
      container.querySelectorAll('[data-stock-label]').forEach(function (btn) {
        const lbl = btn.getAttribute('data-stock-label');
        btn.classList.toggle('active', Boolean(matchedStock && matchedStock.label === lbl));
      });
    }

    container.querySelectorAll('[data-band]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const band = btn.getAttribute('data-band');
        const raw = btn.getAttribute('data-val');
        state.resistor[band] = band === 'tol' ? raw : Number(raw);
        updateResistorUI();
      });
    });

    container.querySelectorAll('[data-stock-label]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const lbl = btn.getAttribute('data-stock-label');
        const found = stockResistors.find(function (r) { return r.label === lbl; });
        if (found && found.bands) {
          state.resistor.b1 = found.bands.b1;
          state.resistor.b2 = found.bands.b2;
          state.resistor.mul = found.bands.mul;
          updateResistorUI();
        }
      });
    });

    updateResistorUI();
  }

  return {
    renderToolsView: renderToolsView,
    renderPartsView: renderPartsView
  };
})();
