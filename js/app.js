/* ==========================================================================
   app.js — SEU 数电离线芯片图鉴多页静态控制器（原生 <a> 历史导航版）
   经典 IIFE 脚本：零 ES Module / 零 fetch / 零外部 CDN，100% 兼容 file:// 多页离线双击
   支持 16 个静态页面：index.html / tools.html / parts.html / chips/<ID>.html
   依赖：window.SEU_DB, window.SEU_SVG, window.SEU_SIMS, window.SEU_TOOLS
   ========================================================================== */

(function () {
  'use strict';

  var THEME_KEY = 'seu-atlas-theme';

  // ---------- 动态模块读取 ----------
  function getDB() {
    return window.SEU_DB || { categories: [], chips: [], comparisons: {}, labParts: {} };
  }

  function getSVG() {
    return window.SEU_SVG || null;
  }

  function getSIMS() {
    return window.SEU_SIMS || null;
  }

  function getTOOLS() {
    return window.SEU_TOOLS || null;
  }

  // ---------- URL 查询参数读取（兼容离线 file://） ----------
  function getQueryParam(name) {
    var search = (window.location && window.location.search) ? window.location.search : '';
    if (!search) return '';
    if (typeof window.URLSearchParams === 'function') {
      try {
        return new window.URLSearchParams(search).get(name) || '';
      } catch (e) {
        // 回退手动解析
      }
    }
    var raw = search.charAt(0) === '?' ? search.slice(1) : search;
    if (!raw) return '';
    var pairs = raw.split('&');
    for (var i = 0; i < pairs.length; i++) {
      var kv = pairs[i].split('=');
      try {
        if (decodeURIComponent(kv[0] || '') === name) {
          return decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
        }
      } catch (err) {
        // 忽略非法编码段
      }
    }
    return '';
  }

  // ---------- DOM 引用 ----------
  var appRoot = document.getElementById('app-root');
  var navButtons = Array.prototype.slice.call(document.querySelectorAll('.nav-btn'));
  var searchInput = document.getElementById('global-search');
  var themeToggleBtn = document.getElementById('theme-toggle');
  var themeIconEl = document.getElementById('theme-icon');
  var compareModal = document.getElementById('compare-modal');
  var modalTitleEl = document.getElementById('modal-title');
  var modalBodyEl = document.getElementById('modal-body');
  var modalCloseBtn = document.getElementById('modal-close');

  // ---------- 多页上下文读取（document.body.dataset） ----------
  var bodyData = (document.body && document.body.dataset) ? document.body.dataset : {};
  var pageRoot = bodyData.root || '.';
  var queryChipId = getQueryParam('id').trim();
  var querySearch = getQueryParam('q').trim();
  var currentPage = bodyData.page || (queryChipId ? 'detail' : 'hall');
  var currentChipId = bodyData.chip || queryChipId || '';

  // 兼容 ?id=<chipId> 兜底直达详情页
  if (currentPage === 'hall' && queryChipId && getChipById(queryChipId)) {
    currentPage = 'detail';
    currentChipId = queryChipId;
  }

  // ---------- 页面局部状态 ----------
  var state = {
    category: 'all',    // 'all' | 'gates' | 'msi' | 'seq'
    search: currentPage === 'hall' ? querySearch : ''
  };

  // 5 颗基础门默认开启叠淡门丝印，支持页内即时切换
  var ghostPrefByChip = {};

  // 当前详情页模拟器最新输出状态（切换外壳模式时保留实时电平）
  var currentSimPayload = { levels: {}, comGrounded: true };

  // 当前详情页模拟器交互句柄、事件上下文与工作台闪烁计时器
  var currentSimHandle = null;
  var pendingSimEvent = null;
  var workbenchFlashTimer = null;

  // ---------- 相对路径构造 ----------
  function hallHref(query) {
    var base = pageRoot + '/index.html';
    return query ? base + '?q=' + encodeURIComponent(query) : base;
  }

  function chipHref(id) {
    return pageRoot + '/chips/' + encodeURIComponent(id) + '.html';
  }

  // ---------- 通用工具函数 ----------
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 单遍处理纯文本段落中的低有效上划线，绝不产生嵌套 span
  function formatPlainSegment(seg) {
    var escaped = escapeHtml(seg);
    return escaped.replace(
      /\(nA·nB\)\s*反|Y\s*=\s*A\s*反|CLR\(上划线，异步\)|LOAD\(上划线，同步\)|D\/U|\b(?:CLR|LOAD|CTEN|G2A|G2B|1G|2G|MR|PE|PRE|LT|BI|RBI)\b/g,
      function (m) {
        if (m.indexOf('nA·nB') !== -1) return '<span class="ov">nA·nB</span>';
        if (m.indexOf('Y') === 0) return 'Y = <span class="ov">A</span>';
        if (m.indexOf('上划线，异步') !== -1) return '<span class="ov">CLR</span>（异步）';
        if (m.indexOf('上划线，同步') !== -1) return '<span class="ov">LOAD</span>（同步）';
        if (m === 'D/U') return 'D/<span class="ov">U</span>';
        return '<span class="ov">' + m + '</span>';
      }
    );
  }

  // 保留 chips-data.js 中已写的白名单 <span class="ov|bit-hit|bit-on|bit-dim">...</span>，不重复包裹、不嵌套
  function formatPinText(str) {
    var raw = String(str == null ? '' : str);
    var tokenRe = /<span\s+class=["'](ov|bit-hit|bit-on|bit-dim)["']>([\s\S]*?)<\/span>/g;
    var out = '';
    var lastIdx = 0;
    var match;

    while ((match = tokenRe.exec(raw)) !== null) {
      if (match.index > lastIdx) {
        out += formatPlainSegment(raw.slice(lastIdx, match.index));
      }
      out += '<span class="' + match[1] + '">' + escapeHtml(match[2]) + '</span>';
      lastIdx = tokenRe.lastIndex;
    }

    if (lastIdx < raw.length) {
      out += formatPlainSegment(raw.slice(lastIdx));
    }

    return out;
  }

  function isTruthNoteHeader(headerHtml) {
    var plain = String(headerHtml || '').replace(/<[^>]+>/g, '').trim();
    if (/^(?:逻辑|实战|输出|显示|工作|对应|驱动|选通|可控|TTL|LED)/.test(plain)) return true;
    return /[\u4e00-\u9fff]/.test(plain) && !/^[a-zA-Z]/.test(plain);
  }

  // 为真值表单元格附加语义对比高亮（绝不产生嵌套 span）
  function formatTruthCell(chipId, cellRaw, colClass) {
    var raw = String(cellRaw == null ? '' : cellRaw).trim();
    var cls = String(colClass || '');

    // 输入列：无关项 × 淡化，突出有效 0/1/↑ 条件
    if (cls.indexOf('col-in') !== -1) {
      if (raw === '×') {
        return '<span class="bit-dc">×</span>';
      }
      return formatPinText(raw);
    }

    // 输出位列：按芯片极性突出少数/有效位，淡化非激活背景位
    if (cls.indexOf('col-out-bit') !== -1) {
      if (/<span\s+class=["']bit-(?:hit|on|dim)["']>/.test(raw)) {
        return formatPinText(raw);
      }

      // 低有效与非门 / 译码器：0 为少数激活输出，1 为背景态
      if (chipId === '74HC138' || chipId === '74HC00' || chipId === '74HC20') {
        if (raw === '0') return '<span class="bit-hit">0</span>';
        if (raw === '1') return '<span class="bit-dim">1</span>';
        return formatPinText(raw);
      }

      // 移位寄存器 74HC194：清零 0 淡化，新载入/移入数据 (SR/SL/A~D) 强调
      if (chipId === '74HC194') {
        if (raw === '0') return '<span class="bit-dim">0</span>';
        if (raw === 'SR' || raw === 'SL' || raw === 'A' || raw === 'B' || raw === 'C' || raw === 'D') {
          return '<span class="bit-on">' + escapeHtml(raw) + '</span>';
        }
        return formatPinText(raw);
      }

      // 反相器 74HC04 / 74LS04：带括号说明的高/低输出电平
      if (chipId === '74HC04' || chipId === '74LS04') {
        var invMatch = raw.match(/^([01])(\s*\([\s\S]*\))$/);
        if (invMatch) {
          var invCls = invMatch[1] === '1' ? 'bit-on' : 'bit-dim';
          return '<span class="' + invCls + '">' + invMatch[1] + '</span>' + formatPinText(invMatch[2]);
        }
      }

      // 默认高有效输出（SN74LS48 / 74HC86 / 74HC74）：1 强调，0 淡化
      if (raw === '1') return '<span class="bit-on">1</span>';
      if (raw === '0') return '<span class="bit-dim">0</span>';
      return formatPinText(raw);
    }

    return formatPinText(raw);
  }

  function getChipById(id) {
    var chips = getDB().chips;
    for (var i = 0; i < chips.length; i++) {
      if (chips[i].id === id) return chips[i];
    }
    return null;
  }

  function getChipIndex(id) {
    var chips = getDB().chips;
    for (var i = 0; i < chips.length; i++) {
      if (chips[i].id === id) return i;
    }
    return -1;
  }

  function getCategoryById(id) {
    var categories = getDB().categories;
    for (var i = 0; i < categories.length; i++) {
      if (categories[i].id === id) return categories[i];
    }
    return null;
  }

  function isGhostEnabledFor(chip) {
    if (!chip || !chip.hasGateOverlay) return false;
    if (Object.prototype.hasOwnProperty.call(ghostPrefByChip, chip.id)) {
      return Boolean(ghostPrefByChip[chip.id]);
    }
    return true;
  }

  function renderGbSymbol(chipId) {
    var svgMod = getSVG();
    if (svgMod && typeof svgMod.renderGbSymbolSVG === 'function') {
      return svgMod.renderGbSymbolSVG(chipId);
    }
    return '';
  }

  function stripTags(str) {
    return String(str == null ? '' : str).replace(/<[^>]+>/g, '');
  }

  function matchesSearch(chip, query) {
    var trimmed = String(query == null ? '' : query).trim();
    if (!trimmed) return true;
    var parts = [
      chip.model,
      chip.id,
      chip.silkscreen,
      chip.cnName,
      chip.scene,
      chip.tech,
      chip.pkg,
      chip.mnemonic
    ];
    if (Array.isArray(chip.pinGroups)) {
      for (var g = 0; g < chip.pinGroups.length; g++) {
        var grp = chip.pinGroups[g];
        if (grp) {
          parts.push(grp.group, grp.pins, grp.note);
        }
      }
    }
    if (Array.isArray(chip.tricks)) {
      for (var t = 0; t < chip.tricks.length; t++) {
        parts.push(chip.tricks[t]);
      }
    }
    if (Array.isArray(chip.pitfalls)) {
      for (var p = 0; p < chip.pitfalls.length; p++) {
        parts.push(chip.pitfalls[p]);
      }
    }
    if (Array.isArray(chip.topPins)) {
      for (var i = 0; i < chip.topPins.length; i++) {
        parts.push(chip.topPins[i].name);
      }
    }
    if (Array.isArray(chip.botPins)) {
      for (var j = 0; j < chip.botPins.length; j++) {
        parts.push(chip.botPins[j].name);
      }
    }
    var haystack = stripTags(parts.join(' ')).toLowerCase();
    var tokens = trimmed.toLowerCase().split(/\s+/);
    for (var k = 0; k < tokens.length; k++) {
      if (tokens[k] && haystack.indexOf(tokens[k]) === -1) {
        return false;
      }
    }
    return true;
  }

  // ---------- 主题切换与跨页安全持久化 ----------
  function loadSavedTheme() {
    try {
      var saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {
      // file:// 受限环境忽略读取异常
    }
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      // file:// 受限环境忽略持久化异常
    }
  }

  function applyTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    if (themeIconEl) {
      themeIconEl.textContent = next === 'dark' ? '☀' : '◐';
    }
    if (themeToggleBtn) {
      themeToggleBtn.title = next === 'dark'
        ? '当前：Swiss Dark 暗夜风（点击切回浅白瑞士风）'
        : '当前：Swiss Light 浅白风（点击切换暗夜瑞士风）';
      themeToggleBtn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
    }
  }

  function toggleTheme() {
    var current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    var next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    saveTheme(next);
  }

  // ---------- 快速对比弹窗 ----------
  function isModalOpen() {
    return compareModal && !compareModal.classList.contains('hidden');
  }

  function openCompareModal(compareKey) {
    if (!compareModal || !modalTitleEl || !modalBodyEl) return;
    var comparisons = getDB().comparisons;
    var comp = comparisons && comparisons[compareKey];
    if (!comp) return;

    modalTitleEl.textContent = comp.title;

    var headHtml = '<tr>' + comp.headers.map(function (h) {
      return '<th>' + formatPinText(h) + '</th>';
    }).join('') + '</tr>';

    var bodyHtml = comp.rows.map(function (row) {
      return '<tr>' + row.map(function (cell, idx) {
        var cls = idx === 0 ? ' class="mono"' : '';
        return '<td' + cls + '>' + formatPinText(cell) + '</td>';
      }).join('') + '</tr>';
    }).join('');

    modalBodyEl.innerHTML =
      '<table class="spec-table">' +
        '<thead>' + headHtml + '</thead>' +
        '<tbody>' + bodyHtml + '</tbody>' +
      '</table>';

    compareModal.classList.remove('hidden');
    if (modalCloseBtn) {
      modalCloseBtn.focus();
    }
  }

  function closeCompareModal() {
    if (!compareModal) return;
    compareModal.classList.add('hidden');
  }

  // ---------- 顶部导航高亮同步（仅在含 data-tab 时同步，尊重静态 HTML 的 active） ----------
  function syncNavTabs() {
    var targetTab = currentPage === 'detail' ? 'hall' : currentPage;
    for (var i = 0; i < navButtons.length; i++) {
      var btn = navButtons[i];
      if (btn.dataset && btn.dataset.tab) {
        btn.classList.toggle('active', btn.dataset.tab === targetTab);
      }
    }
  }

  // ---------- 导览大厅渲染（原生 <a> 瑞士极简卡片 + 国标逻辑符号） ----------
  function renderHall() {
    var db = getDB();
    var totalCount = db.chips.length;
    var pillsHtml =
      '<button type="button" class="pill-btn' + (state.category === 'all' ? ' active' : '') + '" data-app-action="filter-cat" data-cat="all">全部 (' + totalCount + ')</button>';

    for (var i = 0; i < db.categories.length; i++) {
      var cat = db.categories[i];
      var activeCls = state.category === cat.id ? ' active' : '';
      pillsHtml +=
        '<button type="button" class="pill-btn' + activeCls + '" data-app-action="filter-cat" data-cat="' + escapeHtml(cat.id) + '">' +
          escapeHtml(cat.code + ' ' + cat.name) +
        '</button>';
    }

    var sectionsHtml = '';
    var matchedTotal = 0;

    for (var c = 0; c < db.categories.length; c++) {
      var category = db.categories[c];
      if (state.category !== 'all' && state.category !== category.id) continue;

      var list = db.chips.filter(function (chip) {
        return chip.category === category.id && matchesSearch(chip, state.search);
      });

      if (list.length === 0) continue;
      matchedTotal += list.length;

      var cardsHtml = list.map(function (chip) {
        var globalIdx = getChipIndex(chip.id) + 1;
        var idxText = String(globalIdx).padStart(2, '0') + ' / ' + String(totalCount).padStart(2, '0');
        var symbolSvg = renderGbSymbol(chip.id);
        return (
          '<a class="chip-card" href="' + escapeHtml(chipHref(chip.id)) + '">' +
            '<div class="chip-card-top">' +
              '<span class="chip-card-idx">' + idxText + '</span>' +
              '<span class="chip-pkg">' + escapeHtml(chip.pkg) + '</span>' +
            '</div>' +
            '<div class="chip-card-body">' +
              '<div class="chip-card-main">' +
                '<div class="chip-model">' + escapeHtml(chip.model) + '</div>' +
                '<div class="chip-cn">' + escapeHtml(chip.cnName) + '</div>' +
              '</div>' +
              (symbolSvg ? '<div class="chip-card-symbol" aria-hidden="true">' + symbolSvg + '</div>' : '') +
            '</div>' +
            '<div class="chip-scene">' + escapeHtml(chip.scene) + '</div>' +
            '<div class="chip-card-foot">详情 ↗</div>' +
          '</a>'
        );
      }).join('');

      sectionsHtml +=
        '<section class="cat-section">' +
          '<div class="cat-head">' +
            '<span class="cat-code">' + escapeHtml(category.code) + '</span>' +
            '<h2 class="cat-title">' + escapeHtml(category.name) + '</h2>' +
            '<span class="cat-count">' + list.length + ' 颗</span>' +
          '</div>' +
          '<div class="chip-grid">' + cardsHtml + '</div>' +
        '</section>';
    }

    if (matchedTotal === 0) {
      sectionsHtml =
        '<div class="skeleton-note">' +
          '未找到匹配「<strong>' + escapeHtml(state.search) + '</strong>」的芯片。' +
          '<div style="margin-top:10px;">' +
            '<button type="button" class="btn" data-app-action="clear-search">清空搜索并显示全部</button>' +
          '</div>' +
        '</div>';
    }

    var searchHint = state.search
      ? 'SEARCH 「' + escapeHtml(state.search) + '」 · 命中 ' + matchedTotal + ' / ' + totalCount + ' 颗 · 按 ESC 清空'
      : 'STRUCTURE CREATES FREEDOM · 考前复习与断网速查工作台';

    appRoot.innerHTML =
      '<section class="hall-hero swiss-hero">' +
        '<div class="swiss-rail">' +
          '<div class="swiss-meta-row">' +
            '<span class="swiss-dot" aria-hidden="true"></span>' +
            '<span class="hero-eyebrow">SEU · INDEX 01—' + String(totalCount).padStart(2, '0') + ' / OFFLINE SYSTEM</span>' +
          '</div>' +
          '<h1 class="hero-title">数字逻辑电路 · 芯片图鉴</h1>' +
          '<p class="hero-sub mono">' + searchHint + '</p>' +
        '</div>' +
        '<div class="filter-pills" role="tablist" aria-label="芯片分类筛选">' + pillsHtml + '</div>' +
      '</section>' +
      sectionsHtml;
  }

  // ---------- 芯片 SVG 舞台与外壳切换 ----------
  function renderChipStageInner(chip) {
    var svgMod = getSVG();
    var svgHtml = '';
    if (svgMod && typeof svgMod.renderChipSVG === 'function') {
      svgHtml = svgMod.renderChipSVG(chip, {
        levels: currentSimPayload.levels || {},
        showGhost: isGhostEnabledFor(chip),
        comGrounded: currentSimPayload.comGrounded
      });
    }

    var legendHtml = chip.id === 'SM4205'
      ? '<div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:12.5px;color:var(--text-muted);" class="mono">' +
          '<span><span style="color:var(--high);">●</span> 高电平 1 (点亮)</span>' +
          '<span><span style="color:var(--low);">●</span> 低电平 0 (熄灭)</span>' +
          '<span><span style="color:#64748b;">●</span> COM- 公共阴极 (接 GND)</span>' +
        '</div>'
      : '<div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:12.5px;color:var(--text-muted);" class="mono">' +
          '<span><span style="color:var(--high);">●</span> 高电平 1 / VCC</span>' +
          '<span><span style="color:var(--low);">●</span> 低电平 0</span>' +
          '<span><span style="color:#ff4f00;">●</span> 时钟 CLK</span>' +
          '<span><span style="color:#64748b;">●</span> GND</span>' +
          '<span><span style="color:#d97706;">●</span> NC 空脚</span>' +
        '</div>';

    return svgHtml + legendHtml;
  }

  function renderGhostToggleLabel(chip) {
    return isGhostEnabledFor(chip)
      ? '外壳模式：叠淡门丝印（当前） / 纯净黑胶'
      : '外壳模式：纯净黑胶（当前） / 叠淡门丝印';
  }

  function refreshChipSvg(chip) {
    var stageEl = document.getElementById('ic-stage');
    if (stageEl && chip) {
      stageEl.innerHTML = renderChipStageInner(chip);
    }
  }

  // ---------- 双向真值表实时联动匹配（全 13 颗芯片精确引脚映射） ----------
  function getMatchedTruthRows(chip, payload, lastEvent) {
    if (!chip || !payload) return [];
    var id = chip.id;
    var lv = (payload.levels && typeof payload.levels === 'object') ? payload.levels : {};
    var hasLevels = Object.keys(lv).length > 0;
    if (!hasLevels && id !== 'SM4205') return [];

    function bit(pin) {
      return lv[pin] ? 1 : 0;
    }

    if (id === '74HC00') {
      // 门 1 引脚：1=1A, 2=1B -> 00:0, 01:1, 10:2, 11:3
      return [(bit(1) << 1) | bit(2)];
    }

    if (id === '74HC04' || id === '74LS04') {
      // 门 1 引脚：1=1A -> 0:0, 1:1
      return [bit(1)];
    }

    if (id === '74HC20') {
      // 门 1 引脚：1=1A, 2=1B, 4=1C, 5=1D（3=NC）；全 1 -> 行 4，否则标出全部为 0 的逻辑匹配行
      var zeroRows = [];
      if (bit(1) === 0) zeroRows.push(0);
      if (bit(2) === 0) zeroRows.push(1);
      if (bit(4) === 0) zeroRows.push(2);
      if (bit(5) === 0) zeroRows.push(3);
      return zeroRows.length > 0 ? zeroRows : [4];
    }

    if (id === '74HC86') {
      // 门 1 引脚：1=1A, 2=1B；表行序按 nB 分组：00->0, 10->1, 01->2, 11->3
      return [(bit(2) << 1) | bit(1)];
    }

    if (id === '74HC138') {
      // 6=G1, 4=G2A, 5=G2B, 3=A2, 2=A1, 1=A0
      if (bit(6) === 0) return [0];
      if (bit(4) === 1) return [1];
      if (bit(5) === 1) return [2];
      return [3 + ((bit(3) << 2) | (bit(2) << 1) | bit(1))];
    }

    if (id === '74HC153') {
      // MUX1 引脚：1=1G, 2=S1, 14=S0
      if (bit(1) === 1) return [0];
      return [1 + ((bit(2) << 1) | bit(14))];
    }

    if (id === 'SN74LS48') {
      // 4=BI(最高优), 3=LT, 5=RBI, 6=D, 2=C, 1=B, 7=A；行 0..15=BCD, 16=灭零, 17=试灯, 18=灭灯
      var bcd = (bit(6) << 3) | (bit(2) << 2) | (bit(1) << 1) | bit(7);
      if (bit(4) === 0) return [18];
      if (bit(3) === 0) return [17];
      if (bit(5) === 0 && bcd === 0) return [16];
      return [bcd];
    }

    if (id === 'SM4205') {
      // comGrounded + 段脚 7(a),6(b),4(c),2(d),1(e),9(f),10(g),5(dp)
      if (payload.comGrounded === false) return [2];
      var segPins = [7, 6, 4, 2, 1, 9, 10, 5];
      for (var s = 0; s < segPins.length; s++) {
        if (bit(segPins[s]) === 1) return [0];
      }
      return [1];
    }

    if (id === '74HC74') {
      // FF1 引脚：4=1PRE, 1=1CLR, 2=1D, 5=1Q
      var pre = bit(4);
      var clr = bit(1);
      if (pre === 0 && clr === 1) return [0];
      if (pre === 1 && clr === 0) return [1];
      if (pre === 0 && clr === 0) return [2];
      if (lastEvent && lastEvent.type === 'preset' && lastEvent.preset && lastEvent.preset.pulseClk1 === false) {
        return [5];
      }
      var d1 = bit(2);
      var q1 = bit(5);
      if (d1 === 0 && q1 === 0) return [3];
      if (d1 === 1 && q1 === 1) return [4];
      return [5];
    }

    if (id === '74HC161') {
      // 1=CLR, 9=LOAD, 7=ENP, 10=ENT
      if (bit(1) === 0) return [0];
      if (bit(9) === 0) return [1];
      if (bit(7) === 1 && bit(10) === 1) return [2];
      if (bit(10) === 0) return [4];
      return [3];
    }

    if (id === '74HC191') {
      // 11=LOAD, 4=CTEN, 5=D/U
      if (bit(11) === 0) return [0];
      if (bit(4) === 1) return [1];
      return bit(5) === 0 ? [2] : [3];
    }

    if (id === '74HC194') {
      // 1=CLR, 10=S1, 9=S0
      if (bit(1) === 0) return [0];
      return [1 + ((bit(10) << 1) | bit(9))];
    }

    return [];
  }

  function syncTruthTableHighlight(chip, payload, lastEvent) {
    if (!chip) return;
    var scope = (appRoot && typeof appRoot.querySelectorAll === 'function')
      ? appRoot
      : (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function' ? document : null);
    if (!scope) return;

    var rows = scope.querySelectorAll('.truth-table tbody tr');
    if (!rows || !rows.length) return;

    var matched = getMatchedTruthRows(chip, payload, lastEvent);
    var matchedSet = {};
    for (var i = 0; i < matched.length; i++) {
      matchedSet[matched[i]] = true;
    }

    var clearStaleApplied = !(lastEvent && lastEvent.type === 'preset');
    for (var r = 0; r < rows.length; r++) {
      var tr = rows[r];
      if (!tr || !tr.classList) continue;
      if (matchedSet[r]) {
        tr.classList.add('is-live-match');
      } else {
        tr.classList.remove('is-live-match');
      }
      if (clearStaleApplied) {
        tr.classList.remove('is-applied');
      }
    }
  }

  // ---------- 芯片详情页 Section 1：引脚速记口诀与分组速查表 ----------
  function renderPinoutSection(chip) {
    var pinGroupRows = (chip.pinGroups || []).map(function (g) {
      return (
        '<tr>' +
          '<td style="font-weight:700;white-space:nowrap;">' + escapeHtml(g.group) + '</td>' +
          '<td class="mono">' + formatPinText(g.pins) + '</td>' +
          '<td>' + formatPinText(g.note) + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<section class="panel-card full" style="margin-bottom:18px;">' +
        '<div class="sec-kicker">SECTION 01 · PINOUT CHEATSHEET</div>' +
        '<h2 class="sec-title">引脚速记口诀与分组速查表</h2>' +
        (chip.mnemonic ? '<div class="mnemonic-bar">💡 ' + formatPinText(chip.mnemonic) + '</div>' : '') +
        '<table class="spec-table">' +
          '<thead><tr><th>功能分组</th><th>引脚定义</th><th>备注 / 手册对照</th></tr></thead>' +
          '<tbody>' + pinGroupRows + '</tbody>' +
        '</table>' +
      '</section>'
    );
  }

  // ---------- 芯片详情页 Section 3 & 4：逻辑功能真值表 + 实战与避坑 ----------
  function renderInfoGrid(chip) {
    var headers = chip.truthHeaders || [];
    var rows = chip.truthRows || [];
    var hasPresets = Array.isArray(chip.truthPresets) && chip.truthPresets.length === rows.length && rows.length > 0;
    var split = typeof chip.truthSplit === 'number' && chip.truthSplit > 0 && chip.truthSplit < headers.length
      ? chip.truthSplit
      : 0;

    var colClasses = headers.map(function (h, idx) {
      if (split > 0) {
        if (idx < split) {
          return idx === split - 1 ? 'col-in col-split' : 'col-in';
        }
        return isTruthNoteHeader(h) ? 'col-note' : 'col-out-bit';
      }
      return idx === headers.length - 1 ? 'col-note' : 'mono';
    });

    var truthGroupRow = split > 0
      ? '<tr class="truth-group-row">' +
          '<th colspan="' + split + '" class="col-group-in col-split">输入 INPUTS</th>' +
          '<th colspan="' + (headers.length - split) + '" class="col-group-out">输出 OUTPUTS</th>' +
          (hasPresets ? '<th class="col-group-action">交互</th>' : '') +
        '</tr>'
      : '';

    var truthHeads = headers.map(function (h, idx) {
      return '<th class="' + colClasses[idx] + '">' + formatPinText(h) + '</th>';
    }).join('') + (hasPresets ? '<th class="col-action">演示</th>' : '');

    var truthRows = rows.map(function (row, rowIdx) {
      var cellsHtml = row.map(function (cell, idx) {
        var cls = colClasses[idx] || (idx === row.length - 1 ? 'col-note' : 'mono');
        return '<td class="' + cls + '">' + formatTruthCell(chip.id, cell, cls) + '</td>';
      }).join('');
      if (hasPresets) {
        cellsHtml +=
          '<td class="col-action">' +
            '<button type="button" class="truth-apply-btn" data-app-action="apply-preset" data-preset-idx="' + rowIdx + '">▶ 代入</button>' +
          '</td>';
      }
      return '<tr>' + cellsHtml + '</tr>';
    }).join('');

    var tricksHtml = (chip.tricks || []).map(function (t) {
      return '<li>' + formatPinText(t) + '</li>';
    }).join('');

    var pitfallsHtml = (chip.pitfalls || []).map(function (p) {
      return '<li>' + formatPinText(p) + '</li>';
    }).join('');

    return (
      '<section class="info-grid">' +
        '<article class="panel-card full">' +
          '<div class="sec-kicker">SECTION 03 · FUNCTION TABLE</div>' +
          '<h2 class="sec-title">逻辑功能真值表</h2>' +
          '<table class="spec-table truth-table">' +
            '<thead>' + truthGroupRow + '<tr>' + truthHeads + '</tr></thead>' +
            '<tbody>' + truthRows + '</tbody>' +
          '</table>' +
        '</article>' +

        '<article class="panel-card">' +
          '<div class="sec-kicker">SECTION 04 · EXAM TRICKS</div>' +
          '<h2 class="sec-title">高频实验用法与实战技巧</h2>' +
          '<ul class="bullet-list">' + tricksHtml + '</ul>' +
        '</article>' +

        '<article class="panel-card">' +
          '<div class="sec-kicker">SECTION 04 · BREADBOARD PITFALLS</div>' +
          '<h2 class="sec-title">面包板接线避坑指南</h2>' +
          '<ul class="bullet-list">' + pitfallsHtml + '</ul>' +
        '</article>' +
      '</section>'
    );
  }

  // ---------- 芯片详情页主渲染（原生 <a> 返回与上/下一颗链接） ----------
  function renderDetail(chipId) {
    var db = getDB();
    var chip = getChipById(chipId);
    if (!chip) {
      appRoot.innerHTML =
        '<div class="skeleton-note">' +
          '未找到指定芯片（ID：<code>' + escapeHtml(chipId || '未指定') + '</code>）。' +
          '<div style="margin-top:12px;">' +
            '<a class="btn" href="' + escapeHtml(hallHref()) + '">← 返回导览大厅</a>' +
          '</div>' +
        '</div>';
      return;
    }

    currentChipId = chip.id;
    currentSimPayload = { levels: {}, comGrounded: true };
    currentSimHandle = null;
    pendingSimEvent = null;
    if (workbenchFlashTimer) {
      clearTimeout(workbenchFlashTimer);
      workbenchFlashTimer = null;
    }

    var idx = getChipIndex(chip.id);
    var total = db.chips.length;
    var prevChip = db.chips[(idx - 1 + total) % total];
    var nextChip = db.chips[(idx + 1) % total];
    var cat = getCategoryById(chip.category);
    var hasCompare = Boolean(chip.compareKey && db.comparisons && db.comparisons[chip.compareKey]);
    var gbSymbolHtml = renderGbSymbol(chip.id);

    var topbarHtml =
      '<div class="detail-topbar">' +
        '<a class="btn" href="' + escapeHtml(hallHref()) + '">← 返回导览大厅</a>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
          '<a class="btn" href="' + escapeHtml(chipHref(prevChip.id)) + '" title="上一颗：' + escapeHtml(prevChip.model) + '">‹ ' + escapeHtml(prevChip.model) + '</a>' +
          '<a class="btn" href="' + escapeHtml(chipHref(nextChip.id)) + '" title="下一颗：' + escapeHtml(nextChip.model) + '">' + escapeHtml(nextChip.model) + ' ›</a>' +
          (hasCompare
            ? '<button type="button" class="btn btn-accent" data-app-action="open-compare" data-compare-key="' + escapeHtml(chip.compareKey) + '">⇄ 快速对比</button>'
            : '') +
        '</div>' +
      '</div>';

    var headerHtml =
      '<header class="detail-header">' +
        '<div>' +
          '<h1 class="detail-model">' + escapeHtml(chip.model) + '</h1>' +
          '<p class="detail-sub"><strong>' + escapeHtml(chip.cnName) + '</strong> · ' + escapeHtml(chip.scene) + '</p>' +
          '<div class="detail-tags" style="margin-top:10px;">' +
            '<span class="tag">' + escapeHtml(chip.pkg) + '</span>' +
            '<span class="tag">' + escapeHtml(chip.tech) + '</span>' +
            (cat ? '<span class="tag">' + escapeHtml(cat.code + ' ' + cat.name) + '</span>' : '') +
          '</div>' +
        '</div>' +
        (gbSymbolHtml
          ? '<div class="detail-gb-box">' +
              gbSymbolHtml +
              '<span class="detail-gb-caption">国标逻辑符号</span>' +
            '</div>'
          : '') +
      '</header>';

    var ghostOn = isGhostEnabledFor(chip);
    var ghostToggleHtml = chip.hasGateOverlay
      ? '<button type="button" id="btn-ghost-toggle" class="btn' + (ghostOn ? ' btn-accent' : '') + '" data-app-action="toggle-ghost">' +
          renderGhostToggleLabel(chip) +
        '</button>'
      : '';

    var workbenchHtml =
      '<section class="workbench-card">' +
        '<div class="workbench-head">' +
          '<div>' +
            '<div class="sec-kicker">SECTION 02 · PACKAGE &amp; LIVE CONSOLE</div>' +
            '<h2 class="sec-title">拟物芯片引脚与右侧硬件按钮工作台</h2>' +
          '</div>' +
          ghostToggleHtml +
        '</div>' +
        '<div class="workbench-grid">' +
          '<div id="ic-stage" class="ic-stage"></div>' +
          '<div id="console-box" class="console-box"></div>' +
        '</div>' +
      '</section>';

    appRoot.innerHTML = topbarHtml + headerHtml + renderPinoutSection(chip) + workbenchHtml + renderInfoGrid(chip);

    var consoleEl = document.getElementById('console-box');
    var sims = getSIMS();

    if (sims && typeof sims.mountConsole === 'function' && consoleEl) {
      var mountedChipId = chip.id;
      var didInitialUpdate = false;

      currentSimHandle = sims.mountConsole(chip, consoleEl, function (payload) {
        if (currentPage !== 'detail' || currentChipId !== mountedChipId) return;
        didInitialUpdate = true;
        currentSimPayload = {
          levels: (payload && payload.levels) ? payload.levels : {},
          comGrounded: (payload && Object.prototype.hasOwnProperty.call(payload, 'comGrounded'))
            ? payload.comGrounded
            : true
        };
        var ev = pendingSimEvent;
        pendingSimEvent = null;
        refreshChipSvg(chip);
        syncTruthTableHighlight(chip, currentSimPayload, ev);
      }) || null;

      if (!didInitialUpdate) {
        refreshChipSvg(chip);
        syncTruthTableHighlight(chip, currentSimPayload, null);
      }
    } else {
      refreshChipSvg(chip);
      if (consoleEl) {
        consoleEl.innerHTML = '<div class="skeleton-note">交互工作台模块（js/simulators.js）尚未加载。</div>';
      }
    }
  }

  // ---------- 按当前静态页面分派主视图 ----------
  function renderInitialPage() {
    syncNavTabs();
    var tools = getTOOLS();

    if (currentPage === 'tools') {
      if (tools && typeof tools.renderToolsView === 'function') {
        tools.renderToolsView(appRoot);
      } else {
        appRoot.innerHTML = '<div class="skeleton-note">搭电路工具模块（js/tools.js）尚未就绪。</div>';
      }
      return;
    }

    if (currentPage === 'parts') {
      if (tools && typeof tools.renderPartsView === 'function') {
        tools.renderPartsView(appRoot);
      } else {
        appRoot.innerHTML = '<div class="skeleton-note">基础元件模块（js/tools.js）尚未就绪。</div>';
      }
      return;
    }

    if (currentPage === 'detail') {
      renderDetail(currentChipId);
      return;
    }

    if (searchInput && state.search) {
      searchInput.value = state.search;
    }
    renderHall();
  }

  // ---------- 页内动作处理（事件委托） ----------
  function handleAppClick(e) {
    var rawTarget = e && e.target;
    var target = (rawTarget && typeof rawTarget.closest === 'function')
      ? rawTarget.closest('[data-app-action], .truth-apply-btn')
      : rawTarget;
    if (!target) return;

    var action = (typeof target.getAttribute === 'function' ? target.getAttribute('data-app-action') : '') ||
      (target.classList && target.classList.contains('truth-apply-btn') ? 'apply-preset' : '');
    if (!action) return;

    if (action === 'apply-preset') {
      var activeChip = currentChipId ? getChipById(currentChipId) : null;
      var idxAttr = typeof target.getAttribute === 'function'
        ? target.getAttribute('data-preset-idx')
        : (target.dataset ? target.dataset.presetIdx : '');
      var presetIdx = parseInt(idxAttr, 10);
      if (!activeChip || !Array.isArray(activeChip.truthPresets) || isNaN(presetIdx) || presetIdx < 0 || presetIdx >= activeChip.truthPresets.length) {
        return;
      }

      if (currentSimHandle && typeof currentSimHandle.applyPreset === 'function') {
        pendingSimEvent = {
          type: 'preset',
          presetIdx: presetIdx,
          preset: activeChip.truthPresets[presetIdx]
        };
        try {
          currentSimHandle.applyPreset(activeChip.truthPresets[presetIdx]);
        } finally {
          pendingSimEvent = null;
        }
      }

      var tableEl = typeof target.closest === 'function' ? target.closest('table') : null;
      if (tableEl && typeof tableEl.querySelectorAll === 'function') {
        var prevRows = tableEl.querySelectorAll('tr.is-applied');
        for (var r = 0; r < prevRows.length; r++) {
          prevRows[r].classList.remove('is-applied');
        }
      }
      var rowEl = typeof target.closest === 'function' ? target.closest('tr') : null;
      if (rowEl && rowEl.classList) {
        rowEl.classList.add('is-applied');
      }

      var wbCard = typeof document.querySelector === 'function' ? document.querySelector('.workbench-card') : null;
      if (wbCard && wbCard.classList) {
        wbCard.classList.remove('is-flash');
        void wbCard.offsetWidth;
        wbCard.classList.add('is-flash');
        if (workbenchFlashTimer) {
          clearTimeout(workbenchFlashTimer);
        }
        workbenchFlashTimer = setTimeout(function () {
          wbCard.classList.remove('is-flash');
          workbenchFlashTimer = null;
        }, 650);
        if (typeof wbCard.scrollIntoView === 'function') {
          wbCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
      return;
    }

    if (action === 'filter-cat') {
      state.category = target.getAttribute('data-cat') || 'all';
      renderHall();
      return;
    }

    if (action === 'clear-search') {
      state.search = '';
      if (searchInput) searchInput.value = '';
      renderHall();
      return;
    }

    if (action === 'open-compare') {
      openCompareModal(target.getAttribute('data-compare-key'));
      return;
    }

    if (action === 'toggle-ghost') {
      var chip = currentChipId ? getChipById(currentChipId) : null;
      if (!chip || !chip.hasGateOverlay) return;
      var nextGhost = !isGhostEnabledFor(chip);
      ghostPrefByChip[chip.id] = nextGhost;
      var ghostBtn = document.getElementById('btn-ghost-toggle');
      if (ghostBtn) {
        ghostBtn.textContent = renderGhostToggleLabel(chip);
        ghostBtn.classList.toggle('btn-accent', nextGhost);
      }
      refreshChipSvg(chip);
    }
  }

  // ---------- 全局事件绑定 ----------
  function bindGlobalEvents() {
    if (appRoot) {
      appRoot.addEventListener('click', handleAppClick);
    }

    if (searchInput) {
      if (currentPage === 'hall') {
        searchInput.addEventListener('input', function () {
          var val = searchInput.value.trim();
          state.search = val;
          if (val) {
            state.category = 'all';
          }
          renderHall();
        });
        searchInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
          }
        });
      } else {
        searchInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            var val = searchInput.value.trim();
            window.location.href = hallHref(val);
          }
        });
      }
    }

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', toggleTheme);
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeCompareModal);
    }

    if (compareModal) {
      compareModal.addEventListener('click', function (e) {
        if (e.target === compareModal) {
          closeCompareModal();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (isModalOpen()) {
          closeCompareModal();
          return;
        }
        if (searchInput && (document.activeElement === searchInput || (currentPage === 'hall' && state.search !== ''))) {
          searchInput.value = '';
          if (currentPage === 'hall' && state.search !== '') {
            state.search = '';
            renderHall();
          }
          if (document.activeElement === searchInput) {
            searchInput.blur();
          }
        }
        return;
      }

      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (isModalOpen()) return;
        var active = document.activeElement;
        var tag = active && active.tagName ? active.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (active && active.isContentEditable)) {
          return;
        }
        if (searchInput) {
          e.preventDefault();
          searchInput.focus();
          searchInput.select();
        }
      }
    });
  }

  // ---------- PWA Service Worker 安全注册（仅 HTTPS / localhost，file:// 下零调用零报错） ----------
  function registerServiceWorker() {
    var loc = window.location;
    if (
      !loc ||
      loc.protocol === 'file:' ||
      !(loc.protocol === 'https:' || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1')
    ) {
      return;
    }
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      navigator.serviceWorker &&
      typeof navigator.serviceWorker.register === 'function'
    ) {
      try {
        var reg = navigator.serviceWorker.register(pageRoot + '/sw.js', { scope: pageRoot + '/' });
        if (reg && typeof reg.catch === 'function') {
          reg.catch(function () {});
        }
      } catch (e) {
        // 忽略受限环境下的 Service Worker 注册异常
      }
    }
  }

  // ---------- 启动初始化 ----------
  applyTheme(loadSavedTheme());
  bindGlobalEvents();
  renderInitialPage();
  registerServiceWorker();
})();
