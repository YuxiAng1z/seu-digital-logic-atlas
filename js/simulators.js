/* ==========================================================================
   simulators.js — SEU 数电离线芯片图鉴 · 13 款芯片硬件按钮工作台引擎
   经典 IIFE 脚本：零 ES Module / 零 fetch / 零外部 URL，100% 兼容 file:// 离线双击
   唯一公开入口：window.SEU_SIMS.mountConsole(chip, consoleEl, onUpdate)
   返回控制器句柄：{ applyPreset: function (preset) { ... } }
   ========================================================================== */

window.SEU_SIMS = (function () {
  'use strict';

  // ---------- 通用 UI 与预设辅助 ----------
  function hasVal(obj, key) {
    return Boolean(obj) && obj[key] !== undefined && obj[key] !== null;
  }

  function toBit(val) {
    return val ? 1 : 0;
  }

  function ov(text) {
    return '<span class="ov">' + text + '</span>';
  }

  function bitBtn(act, attrs, labelHtml, val, title, extraClass, extraStyle) {
    var v = val ? 1 : 0;
    var cls = 'hw-btn ' + (v ? 'is-high' : 'is-low') + (extraClass ? ' ' + extraClass : '');
    var attrStr = attrs ? ' ' + attrs : '';
    var titleStr = title ? ' title="' + title + '"' : '';
    var styleStr = extraStyle ? ' style="' + extraStyle + '"' : '';
    return (
      '<button type="button" class="' + cls + '" data-sim-act="' + act + '"' + attrStr + titleStr + styleStr + '>' +
        '<span>' + labelHtml + '</span>' +
        '<span>' + v + '</span>' +
      '</button>'
    );
  }

  function ledItem(labelHtml, on, dim) {
    var dotCls = 'led-dot' + (on ? ' on' : '');
    var dotStyle = '';
    if (dim) {
      dotCls = 'led-dot dim';
      dotStyle = ' style="background:radial-gradient(circle at 35% 35%, #8a443f, #5e1f1c 60%, #3a1210);border-color:#782925;box-shadow:0 0 4px rgba(255,46,34,0.28);opacity:0.65;"';
    }
    return (
      '<div class="led-item">' +
        '<span class="' + dotCls + '"' + dotStyle + '></span>' +
        '<span>' + labelHtml + '</span>' +
      '</div>'
    );
  }

  function noteBar(html, tone) {
    var style = 'padding:8px 10px;font-size:11.5px;border-style:solid;';
    if (tone === 'danger') {
      style += 'border-color:var(--high);background:var(--high-soft);color:var(--high);font-weight:700;';
    } else if (tone === 'warn') {
      style += 'border-color:var(--warn);background:var(--warn-soft);color:var(--warn);font-weight:700;';
    } else if (tone === 'ok') {
      style += 'border-color:var(--ok);background:var(--ok-soft);color:var(--ok);font-weight:700;';
    }
    return '<div class="skeleton-note" style="' + style + '">' + html + '</div>';
  }

  // ---------- 1. 74HC00：四 2 输入与非门 ----------
  function createSim74HC00() {
    var s = {
      invPreset: false,
      gates: {
        1: { a: 1, b: 1 },
        2: { a: 1, b: 0 },
        3: { a: 0, b: 1 },
        4: { a: 0, b: 0 }
      }
    };

    function outputs() {
      var g = s.gates;
      return {
        1: (g[1].a && g[1].b) ? 0 : 1,
        2: (g[2].a && g[2].b) ? 0 : 1,
        3: (g[3].a && g[3].b) ? 0 : 1,
        4: (g[4].a && g[4].b) ? 0 : 1
      };
    }

    function payload() {
      var g = s.gates;
      var y = outputs();
      return {
        levels: {
          1: g[1].a, 2: g[1].b, 3: y[1],
          4: g[2].a, 5: g[2].b, 6: y[2],
          8: y[3],   9: g[3].a, 10: g[3].b,
          11: y[4],  12: g[4].a, 13: g[4].b
        }
      };
    }

    function render() {
      var g = s.gates;
      var y = outputs();
      var leds = [1, 2, 3, 4].map(function (n) {
        return ledItem(n + 'Y=' + y[n], y[n] === 1, false);
      }).join('');

      function gBtn(num, side, pin) {
        return bitBtn(
          'toggle',
          'data-gate="' + num + '" data-side="' + side + '"',
          num + side.toUpperCase(),
          g[num][side],
          '脚 ' + pin + ' · 点击翻转电平'
        );
      }

      return (
        '<div class="console-screen">' +
          '<div class="led-row">' + leds + '</div>' +
          '<div class="screen-meta">' +
            '<div class="mono">Y = ' + ov('A·B') + '</div>' +
            '<div>' + (s.invPreset ? '门1反相模式 (1A≡1B)' : '有0出1 · 全1出0') + '</div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">下排门 1 / 门 2 输入（脚 1,2 / 4,5）</div>' +
          '<div class="sw-grid-4">' +
            gBtn(1, 'a', 1) + gBtn(1, 'b', 2) + gBtn(2, 'a', 4) + gBtn(2, 'b', 5) +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">上排门 3 / 门 4 输入（脚 9,10 / 12,13）</div>' +
          '<div class="sw-grid-4">' +
            gBtn(3, 'a', 9) + gBtn(3, 'b', 10) + gBtn(4, 'a', 12) + gBtn(4, 'b', 13) +
          '</div>' +
        '</div>' +
        '<div class="sw-grid-2">' +
          '<button type="button" class="hw-btn' + (s.invPreset ? ' is-ok' : '') + '" data-sim-act="inv-preset">' +
            '<span>门1客串反相器</span>' +
            '<span>' + (s.invPreset ? 'ON' : 'OFF') + '</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset">' +
            '<span>复位</span><span>↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var num = parseInt(el.getAttribute('data-gate'), 10);
        var side = el.getAttribute('data-side');
        if (s.gates[num] && (side === 'a' || side === 'b')) {
          var next = s.gates[num][side] ? 0 : 1;
          s.gates[num][side] = next;
          if (num === 1 && s.invPreset) {
            s.gates[1].a = next;
            s.gates[1].b = next;
          }
          return true;
        }
      } else if (act === 'inv-preset') {
        s.invPreset = !s.invPreset;
        if (s.invPreset) {
          s.gates[1].a = 1;
          s.gates[1].b = 1;
        }
        return true;
      } else if (act === 'reset') {
        s.invPreset = false;
        s.gates = {
          1: { a: 0, b: 0 },
          2: { a: 0, b: 0 },
          3: { a: 0, b: 0 },
          4: { a: 0, b: 0 }
        };
        return true;
      }
      return false;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (Array.isArray(preset.g1) && preset.g1.length >= 2) {
        s.invPreset = false;
        s.gates[1].a = toBit(preset.g1[0]);
        s.gates[1].b = toBit(preset.g1[1]);
      }
      var gKeys = ['g2', 'g3', 'g4'];
      for (var i = 0; i < gKeys.length; i++) {
        var arr = preset[gKeys[i]];
        if (Array.isArray(arr) && arr.length >= 2) {
          s.gates[i + 2].a = toBit(arr[0]);
          s.gates[i + 2].b = toBit(arr[1]);
        }
      }
      if (typeof preset.invPreset === 'boolean') {
        s.invPreset = preset.invPreset;
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 2. 74HC04：六反相器（CMOS） ----------
  function createSim74HC04() {
    // 脚位：1->2, 3->4, 5->6, 9->8, 11->10, 13->12
    var IN_PINS = [1, 3, 5, 9, 11, 13];
    var OUT_PINS = [2, 4, 6, 8, 10, 12];
    var s = { a: [0, 1, 0, 1, 0, 1] };

    function payload() {
      var lv = {};
      for (var i = 0; i < 6; i++) {
        lv[IN_PINS[i]] = s.a[i];
        lv[OUT_PINS[i]] = s.a[i] ? 0 : 1;
      }
      return { levels: lv };
    }

    function render() {
      var leds = '';
      for (var i = 0; i < 6; i++) {
        var y = s.a[i] ? 0 : 1;
        leds += ledItem((i + 1) + 'Y=' + y, y === 1, false);
      }

      var botBtns = '';
      for (var b = 0; b < 3; b++) {
        botBtns += bitBtn('toggle', 'data-idx="' + b + '"', (b + 1) + 'A', s.a[b], '脚 ' + IN_PINS[b] + ' → 脚 ' + OUT_PINS[b]);
      }
      var topBtns = '';
      for (var t = 3; t < 6; t++) {
        topBtns += bitBtn('toggle', 'data-idx="' + t + '"', (t + 1) + 'A', s.a[t], '脚 ' + IN_PINS[t] + ' → 脚 ' + OUT_PINS[t]);
      }

      return (
        '<div class="console-screen" style="flex-direction:column;align-items:stretch;gap:10px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
            '<span class="mono" style="font-size:12px;font-weight:800;color:#FF2E22;">Y = ' + ov('A') + '</span>' +
            '<span class="mono" style="font-size:11px;color:#D4D4CE;">CMOS 拉/灌对称 ±4mA</span>' +
          '</div>' +
          '<div class="led-row" style="justify-content:space-between;gap:6px;flex-wrap:wrap;">' + leds + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">下排反相器 1~3 输入（1→2 · 3→4 · 5→6）</div>' +
          '<div class="sw-grid-3">' + botBtns + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">上排反相器 4~6 输入（9→8 · 11→10 · 13→12）</div>' +
          '<div class="sw-grid-3">' + topBtns + '</div>' +
        '</div>' +
        '<div class="sw-grid-2">' +
          '<button type="button" class="hw-btn is-ok" data-sim-act="invert-all">' +
            '<span>全部翻转</span><span>⇄</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset">' +
            '<span>复位</span><span>↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        if (idx >= 0 && idx < 6) {
          s.a[idx] = s.a[idx] ? 0 : 1;
          return true;
        }
      } else if (act === 'invert-all') {
        for (var i = 0; i < 6; i++) s.a[i] = s.a[i] ? 0 : 1;
        return true;
      } else if (act === 'reset') {
        s.a = [0, 0, 0, 0, 0, 0];
        return true;
      }
      return false;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (hasVal(preset, 'a1')) {
        s.a[0] = toBit(preset.a1);
      }
      if (Array.isArray(preset.a)) {
        for (var i = 0; i < 6 && i < preset.a.length; i++) {
          if (hasVal(preset.a, i)) {
            s.a[i] = toBit(preset.a[i]);
          }
        }
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 3. 74LS04：六反相器（TTL 灌/拉电流对比） ----------
  function createSim74LS04() {
    var IN_PINS = [1, 3, 5, 9, 11, 13];
    var OUT_PINS = [2, 4, 6, 8, 10, 12];
    var s = {
      a: [1, 0, 1, 0, 1, 0],
      sinkMode: true // true=灌电流(IOL=8mA, 低电平亮), false=拉电流(IOH=-0.4mA, 高电平极暗)
    };

    function payload() {
      var lv = {};
      for (var i = 0; i < 6; i++) {
        lv[IN_PINS[i]] = s.a[i];
        lv[OUT_PINS[i]] = s.a[i] ? 0 : 1;
      }
      return { levels: lv };
    }

    function render() {
      var leds = '';
      for (var i = 0; i < 6; i++) {
        var y = s.a[i] ? 0 : 1;
        if (s.sinkMode) {
          // 灌电流：输出 0 时强烈点亮
          leds += ledItem((i + 1) + 'Y=' + y, y === 0, false);
        } else {
          // 拉电流：输出 1 时微弱发光（极暗）
          leds += ledItem((i + 1) + 'Y=' + y, false, y === 1);
        }
      }

      var botBtns = '';
      for (var b = 0; b < 3; b++) {
        botBtns += bitBtn('toggle', 'data-idx="' + b + '"', (b + 1) + 'A', s.a[b], '脚 ' + IN_PINS[b] + ' → 脚 ' + OUT_PINS[b]);
      }
      var topBtns = '';
      for (var t = 3; t < 6; t++) {
        topBtns += bitBtn('toggle', 'data-idx="' + t + '"', (t + 1) + 'A', s.a[t], '脚 ' + IN_PINS[t] + ' → 脚 ' + OUT_PINS[t]);
      }

      var modeBadge = s.sinkMode
        ? '<span class="mono" style="font-size:11px;font-weight:800;color:#10B981;">灌电流亮 · IOL=8mA ✓</span>'
        : '<span class="mono" style="font-size:11px;font-weight:800;color:#F59E0B;">拉电流极暗 · IOH=-0.4mA ⚠</span>';

      var tipHtml = s.sinkMode
        ? '当前为 <strong>灌电流接法（VCC→R→LED→nY）</strong>：nY=0 时吸入 <strong>8mA</strong>，LED 明亮清晰。'
        : '当前为 <strong>拉电流接法（nY→R→LED→GND）</strong>：TTL 高电平仅能拉出 <strong>0.4mA</strong>，LED 几乎不亮！';

      return (
        '<div class="console-screen" style="flex-direction:column;align-items:stretch;gap:10px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<span class="mono" style="font-size:12px;font-weight:800;color:#FF2E22;">TTL · Y=' + ov('A') + '</span>' +
            modeBadge +
          '</div>' +
          '<div class="led-row" style="justify-content:space-between;gap:6px;flex-wrap:wrap;">' + leds + '</div>' +
        '</div>' +
        noteBar(tipHtml, s.sinkMode ? 'ok' : 'warn') +
        '<button type="button" class="hw-btn ' + (s.sinkMode ? 'is-ok' : 'is-high') + '" data-sim-act="toggle-drive">' +
          '<span>LED 接法：' + (s.sinkMode ? '灌电流(亮)' : '拉电流(极暗)') + '</span>' +
          '<span>' + (s.sinkMode ? 'IOL 8mA' : 'IOH 0.4mA') + '</span>' +
        '</button>' +
        '<div>' +
          '<div class="sw-label">下排反相器 1~3 输入（1→2 · 3→4 · 5→6）</div>' +
          '<div class="sw-grid-3">' + botBtns + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">上排反相器 4~6 输入（9→8 · 11→10 · 13→12）</div>' +
          '<div class="sw-grid-3">' + topBtns + '</div>' +
        '</div>' +
        '<div class="sw-grid-2">' +
          '<button type="button" class="hw-btn" data-sim-act="invert-all">' +
            '<span>全部翻转</span><span>⇄</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset">' +
            '<span>复位</span><span>↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        if (idx >= 0 && idx < 6) {
          s.a[idx] = s.a[idx] ? 0 : 1;
          return true;
        }
      } else if (act === 'toggle-drive') {
        s.sinkMode = !s.sinkMode;
        return true;
      } else if (act === 'invert-all') {
        for (var i = 0; i < 6; i++) s.a[i] = s.a[i] ? 0 : 1;
        return true;
      } else if (act === 'reset') {
        s.a = [0, 0, 0, 0, 0, 0];
        s.sinkMode = true;
        return true;
      }
      return false;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (hasVal(preset, 'a1')) {
        s.a[0] = toBit(preset.a1);
      }
      if (Array.isArray(preset.a)) {
        for (var i = 0; i < 6 && i < preset.a.length; i++) {
          if (hasVal(preset.a, i)) {
            s.a[i] = toBit(preset.a[i]);
          }
        }
      }
      if (typeof preset.sinkMode === 'boolean') {
        s.sinkMode = preset.sinkMode;
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 4. 74HC20：双 4 输入与非门 ----------
  function createSim74HC20() {
    // 门1: 1A(1),1B(2),[3=NC],1C(4),1D(5) -> 1Y(6)
    // 门2: 2A(9),2B(10),[11=NC],2C(12),2D(13) -> 2Y(8)
    var s = {
      g1: { a: 1, b: 1, c: 1, d: 1 },
      g2: { a: 1, b: 1, c: 0, d: 1 },
      mode3In: false
    };

    function y1() {
      return (s.g1.a && s.g1.b && s.g1.c && s.g1.d) ? 0 : 1;
    }

    function y2() {
      return (s.g2.a && s.g2.b && s.g2.c && s.g2.d) ? 0 : 1;
    }

    function payload() {
      return {
        levels: {
          1: s.g1.a, 2: s.g1.b, 4: s.g1.c, 5: s.g1.d, 6: y1(),
          9: s.g2.a, 10: s.g2.b, 12: s.g2.c, 13: s.g2.d, 8: y2()
        }
      };
    }

    function render() {
      var o1 = y1();
      var o2 = y2();

      function pBtn(gate, key, label, pin, pinned) {
        var extra = pinned ? 'box-shadow:inset 0 0 0 2px var(--ok);' : '';
        return bitBtn(
          'toggle',
          'data-gate="' + gate + '" data-key="' + key + '"',
          label + (pinned ? '·V' : ''),
          s[gate][key],
          '脚 ' + pin + (pinned ? '（3输入模式已绑 VCC）' : ''),
          '',
          extra
        );
      }

      return (
        '<div class="console-screen">' +
          '<div class="led-row" style="gap:18px;">' +
            ledItem('1Y(6)=' + o1, o1 === 1, false) +
            ledItem('2Y(8)=' + o2, o2 === 1, false) +
          '</div>' +
          '<div class="screen-meta">' +
            '<div class="mono">Y = ' + ov('A·B·C·D') + '</div>' +
            '<div>' + (s.mode3In ? '3输入模式 (1D=VCC)' : '脚 3 / 11 为 NC 空脚') + '</div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">下排门 1 输入（脚 1 / 2 / 4 / 5，脚 3=NC）→ 1Y(6)</div>' +
          '<div class="sw-grid-4">' +
            pBtn('g1', 'a', '1A', 1, false) +
            pBtn('g1', 'b', '1B', 2, false) +
            pBtn('g1', 'c', '1C', 4, false) +
            pBtn('g1', 'd', '1D', 5, s.mode3In) +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">上排门 2 输入（脚 9 / 10 / 12 / 13，脚 11=NC）→ 2Y(8)</div>' +
          '<div class="sw-grid-4">' +
            pBtn('g2', 'a', '2A', 9, false) +
            pBtn('g2', 'b', '2B', 10, false) +
            pBtn('g2', 'c', '2C', 12, false) +
            pBtn('g2', 'd', '2D', 13, false) +
          '</div>' +
        '</div>' +
        '<div class="sw-grid-3">' +
          '<button type="button" class="hw-btn" data-sim-act="all-high" style="justify-content:center;font-size:11px;">' +
            '<span>门1全高(出0)</span>' +
          '</button>' +
          '<button type="button" class="hw-btn' + (s.mode3In ? ' is-ok' : '') + '" data-sim-act="mode-3in" style="justify-content:center;font-size:11px;">' +
            '<span>3输入模式(1D=1)</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset" style="justify-content:center;font-size:11px;">' +
            '<span>复位 ↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var gate = el.getAttribute('data-gate');
        var key = el.getAttribute('data-key');
        if (s[gate] && typeof s[gate][key] === 'number') {
          if (gate === 'g1' && key === 'd' && s.mode3In) {
            s.mode3In = false;
          }
          s[gate][key] = s[gate][key] ? 0 : 1;
          return true;
        }
      } else if (act === 'all-high') {
        s.g1 = { a: 1, b: 1, c: 1, d: 1 };
        return true;
      } else if (act === 'mode-3in') {
        s.mode3In = !s.mode3In;
        if (s.mode3In) {
          s.g1.d = 1;
        }
        return true;
      } else if (act === 'reset') {
        s.mode3In = false;
        s.g1 = { a: 0, b: 0, c: 0, d: 0 };
        s.g2 = { a: 0, b: 0, c: 0, d: 0 };
        return true;
      }
      return false;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (Array.isArray(preset.g1) && preset.g1.length >= 4) {
        s.mode3In = false;
        s.g1.a = toBit(preset.g1[0]);
        s.g1.b = toBit(preset.g1[1]);
        s.g1.c = toBit(preset.g1[2]);
        s.g1.d = toBit(preset.g1[3]);
      }
      if (Array.isArray(preset.g2) && preset.g2.length >= 4) {
        s.g2.a = toBit(preset.g2[0]);
        s.g2.b = toBit(preset.g2[1]);
        s.g2.c = toBit(preset.g2[2]);
        s.g2.d = toBit(preset.g2[3]);
      }
      if (typeof preset.mode3In === 'boolean') {
        s.mode3In = preset.mode3In;
        if (s.mode3In) s.g1.d = 1;
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 5. 74HC86：四 2 输入异或门 ----------
  function createSim74HC86() {
    var s = {
      g1Mode: 'free', // 'free' | 'buf' | 'inv'
      gates: {
        1: { a: 1, b: 0 },
        2: { a: 1, b: 1 },
        3: { a: 0, b: 1 },
        4: { a: 0, b: 0 }
      }
    };

    function outputs() {
      var g = s.gates;
      return {
        1: (g[1].a ^ g[1].b) ? 1 : 0,
        2: (g[2].a ^ g[2].b) ? 1 : 0,
        3: (g[3].a ^ g[3].b) ? 1 : 0,
        4: (g[4].a ^ g[4].b) ? 1 : 0
      };
    }

    function payload() {
      var g = s.gates;
      var y = outputs();
      return {
        levels: {
          1: g[1].a, 2: g[1].b, 3: y[1],
          4: g[2].a, 5: g[2].b, 6: y[2],
          8: y[3],   9: g[3].a, 10: g[3].b,
          11: y[4],  12: g[4].a, 13: g[4].b
        }
      };
    }

    function render() {
      var g = s.gates;
      var y = outputs();
      var leds = [1, 2, 3, 4].map(function (n) {
        return ledItem(n + 'Y=' + y[n], y[n] === 1, false);
      }).join('');

      function gBtn(num, side, pin) {
        return bitBtn(
          'toggle',
          'data-gate="' + num + '" data-side="' + side + '"',
          num + side.toUpperCase(),
          g[num][side],
          '脚 ' + pin + ' · 点击翻转电平'
        );
      }

      var modeDesc = '相异出1 · 相同出0';
      if (s.g1Mode === 'buf') modeDesc = '门1直通：1Y = 1A (1B=0)';
      else if (s.g1Mode === 'inv') modeDesc = '门1反相：1Y = ' + ov('1A') + ' (1B=1)';

      return (
        '<div class="console-screen">' +
          '<div class="led-row">' + leds + '</div>' +
          '<div class="screen-meta">' +
            '<div class="mono">Y = A ⊕ B</div>' +
            '<div>' + modeDesc + '</div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">下排门 1 / 门 2 输入（脚 1,2 / 4,5）</div>' +
          '<div class="sw-grid-4">' +
            gBtn(1, 'a', 1) + gBtn(1, 'b', 2) + gBtn(2, 'a', 4) + gBtn(2, 'b', 5) +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">上排门 3 / 门 4 输入（脚 9,10 / 12,13）</div>' +
          '<div class="sw-grid-4">' +
            gBtn(3, 'a', 9) + gBtn(3, 'b', 10) + gBtn(4, 'a', 12) + gBtn(4, 'b', 13) +
          '</div>' +
        '</div>' +
        '<div class="sw-grid-3">' +
          '<button type="button" class="hw-btn' + (s.g1Mode === 'buf' ? ' is-ok' : '') + '" data-sim-act="mode-buf" style="justify-content:center;font-size:11px;">' +
            '<span>门1直通(1B=0)</span>' +
          '</button>' +
          '<button type="button" class="hw-btn' + (s.g1Mode === 'inv' ? ' is-ok' : '') + '" data-sim-act="mode-inv" style="justify-content:center;font-size:11px;">' +
            '<span>门1反相(1B=1)</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset" style="justify-content:center;font-size:11px;">' +
            '<span>复位 ↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var num = parseInt(el.getAttribute('data-gate'), 10);
        var side = el.getAttribute('data-side');
        if (s.gates[num] && (side === 'a' || side === 'b')) {
          s.gates[num][side] = s.gates[num][side] ? 0 : 1;
          if (num === 1 && side === 'b') {
            s.g1Mode = 'free';
          }
          return true;
        }
      } else if (act === 'mode-buf') {
        s.g1Mode = 'buf';
        s.gates[1].b = 0;
        return true;
      } else if (act === 'mode-inv') {
        s.g1Mode = 'inv';
        s.gates[1].b = 1;
        return true;
      } else if (act === 'reset') {
        s.g1Mode = 'free';
        s.gates = {
          1: { a: 0, b: 0 },
          2: { a: 0, b: 0 },
          3: { a: 0, b: 0 },
          4: { a: 0, b: 0 }
        };
        return true;
      }
      return false;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (Array.isArray(preset.g1) && preset.g1.length >= 2) {
        s.g1Mode = 'free';
        s.gates[1].a = toBit(preset.g1[0]);
        s.gates[1].b = toBit(preset.g1[1]);
      }
      var gKeys = ['g2', 'g3', 'g4'];
      for (var i = 0; i < gKeys.length; i++) {
        var arr = preset[gKeys[i]];
        if (Array.isArray(arr) && arr.length >= 2) {
          s.gates[i + 2].a = toBit(arr[0]);
          s.gates[i + 2].b = toBit(arr[1]);
        }
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 6. 74HC138：3-8 线译码器 ----------
  function createSim74HC138() {
    var Y_PINS = [15, 14, 13, 12, 11, 10, 9, 7]; // 注意：Y7 是 7 脚，GND 是 8 脚
    var s = {
      a2: 0, a1: 0, a0: 0,
      g2a: 0, g2b: 0, g1: 1
    };

    function isEnabled() {
      return s.g2a === 0 && s.g2b === 0 && s.g1 === 1;
    }

    function addr() {
      return (s.a2 << 2) | (s.a1 << 1) | s.a0;
    }

    function outputs() {
      var en = isEnabled();
      var idx = addr();
      var arr = [];
      for (var i = 0; i < 8; i++) {
        arr.push((en && i === idx) ? 0 : 1);
      }
      return arr;
    }

    function payload() {
      var ys = outputs();
      var lv = {
        1: s.a0, 2: s.a1, 3: s.a2,
        4: s.g2a, 5: s.g2b, 6: s.g1
      };
      for (var i = 0; i < 8; i++) {
        lv[Y_PINS[i]] = ys[i];
      }
      return { levels: lv };
    }

    function render() {
      var en = isEnabled();
      var idx = addr();
      var ys = outputs();
      var leds = '';
      for (var i = 0; i < 8; i++) {
        // 低电平有效：输出 0 时点亮 LED
        leds += ledItem(ov('Y' + i), ys[i] === 0, false);
      }

      var statusText = en
        ? ov('Y' + idx) + ' = 0 选中'
        : '已锁死 (全1)';

      return (
        '<div class="console-screen" style="flex-direction:column;align-items:stretch;gap:10px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
            '<div>' +
              '<div class="screen-big" style="font-size:24px;color:' + (en ? '#FF2E22' : '#A3A39E') + ';">' + statusText + '</div>' +
              '<div class="screen-bin">A2 A1 A0 = ' + s.a2 + ' ' + s.a1 + ' ' + s.a0 + ' (m' + idx + ')</div>' +
            '</div>' +
            '<div class="screen-meta">' +
              '<div class="mono" style="color:' + (en ? '#10B981' : '#F59E0B') + ';font-weight:800;">' + (en ? '0-0-1 已解锁' : '使能未满足') + '</div>' +
              '<div>低有效 (Y=0 亮)</div>' +
            '</div>' +
          '</div>' +
          '<div class="led-row" style="justify-content:space-between;gap:4px;flex-wrap:wrap;">' + leds + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">3 位地址输入 A2 A1 A0（脚 3 / 2 / 1）</div>' +
          '<div class="sw-grid-3">' +
            bitBtn('toggle', 'data-key="a2"', 'A2', s.a2, '脚 3 (MSB · 2²)') +
            bitBtn('toggle', 'data-key="a1"', 'A1', s.a1, '脚 2 (2¹)') +
            bitBtn('toggle', 'data-key="a0"', 'A0', s.a0, '脚 1 (LSB · 2⁰)') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">三把使能钥匙（必须 0-0-1 才能解锁译码：脚 4 / 5 / 6）</div>' +
          '<div class="sw-grid-3">' +
            bitBtn('toggle', 'data-key="g2a"', ov('G2A'), s.g2a, '脚 4（低电平有效）') +
            bitBtn('toggle', 'data-key="g2b"', ov('G2B'), s.g2b, '脚 5（低电平有效）') +
            bitBtn('toggle', 'data-key="g1"', 'G1', s.g1, '脚 6（高电平有效）') +
          '</div>' +
        '</div>' +
        '<div class="sw-grid-3">' +
          '<button type="button" class="hw-btn is-clk" data-sim-act="step" style="padding:7px 8px;font-size:11.5px;">' +
            '<span>地址 +1 步进</span>' +
          '</button>' +
          '<button type="button" class="hw-btn' + (en ? ' is-ok' : '') + '" data-sim-act="unlock" style="justify-content:center;font-size:11px;">' +
            '<span>解锁(0-0-1)</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="lock" style="justify-content:center;font-size:11px;">' +
            '<span>锁死</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var key = el.getAttribute('data-key');
        if (typeof s[key] === 'number') {
          s[key] = s[key] ? 0 : 1;
          return true;
        }
      } else if (act === 'step') {
        var next = (addr() + 1) & 7;
        s.a2 = (next >> 2) & 1;
        s.a1 = (next >> 1) & 1;
        s.a0 = next & 1;
        return true;
      } else if (act === 'unlock') {
        s.g2a = 0;
        s.g2b = 0;
        s.g1 = 1;
        return true;
      } else if (act === 'lock') {
        s.g2a = 1;
        s.g2b = 1;
        s.g1 = 0;
        return true;
      }
      return false;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      var keys = ['g1', 'g2a', 'g2b', 'a2', 'a1', 'a0'];
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (hasVal(preset, k)) {
          s[k] = toBit(preset[k]);
        }
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 7. 74HC153：双 4 选 1 数据选择器 ----------
  function createSim74HC153() {
    var C1_PINS = [6, 5, 4, 3];    // 1C0..1C3
    var C2_PINS = [10, 11, 12, 13]; // 2C0..2C3
    var s = {
      s1: 0, s0: 0,
      g1: 0, g2: 0,
      c1: [1, 0, 1, 0],
      c2: [0, 1, 0, 1]
    };

    function sel() {
      return (s.s1 << 1) | s.s0;
    }

    function y1() {
      return s.g1 === 0 ? s.c1[sel()] : 0;
    }

    function y2() {
      return s.g2 === 0 ? s.c2[sel()] : 0;
    }

    function payload() {
      return {
        levels: {
          1: s.g1, 2: s.s1,
          6: s.c1[0], 5: s.c1[1], 4: s.c1[2], 3: s.c1[3], 7: y1(),
          15: s.g2, 14: s.s0,
          10: s.c2[0], 11: s.c2[1], 12: s.c2[2], 13: s.c2[3], 9: y2()
        }
      };
    }

    function render() {
      var idx = sel();
      var o1 = y1();
      var o2 = y2();

      var c1Btns = '';
      var c2Btns = '';
      for (var i = 0; i < 4; i++) {
        var mark1 = (s.g1 === 0 && i === idx);
        var mark2 = (s.g2 === 0 && i === idx);
        c1Btns += bitBtn(
          'toggle-c',
          'data-ch="1" data-idx="' + i + '"',
          (mark1 ? '▸' : '') + '1C' + i,
          s.c1[i],
          '脚 ' + C1_PINS[i] + (mark1 ? '（当前选通 → 1Y）' : ''),
          '',
          mark1 ? 'box-shadow:inset 0 0 0 2px var(--accent);' : ''
        );
        c2Btns += bitBtn(
          'toggle-c',
          'data-ch="2" data-idx="' + i + '"',
          (mark2 ? '▸' : '') + '2C' + i,
          s.c2[i],
          '脚 ' + C2_PINS[i] + (mark2 ? '（当前选通 → 2Y）' : ''),
          '',
          mark2 ? 'box-shadow:inset 0 0 0 2px var(--accent);' : ''
        );
      }

      return (
        '<div class="console-screen">' +
          '<div>' +
            '<div class="screen-big" style="font-size:28px;">C' + idx + '</div>' +
            '<div class="screen-bin">S1 S0 = ' + s.s1 + ' ' + s.s0 + '</div>' +
          '</div>' +
          '<div class="led-row" style="gap:16px;">' +
            ledItem('1Y(7)=' + o1 + (s.g1 ? ' 锁' : ''), o1 === 1, false) +
            ledItem('2Y(9)=' + o2 + (s.g2 ? ' 锁' : ''), o2 === 1, false) +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">公共地址 S1(2)/S0(14) 与 独立使能 ' + ov('1G') + '(1)/' + ov('2G') + '(15)</div>' +
          '<div class="sw-grid-4">' +
            bitBtn('toggle', 'data-key="s1"', 'S1', s.s1, '脚 2 (高位选择)') +
            bitBtn('toggle', 'data-key="s0"', 'S0', s.s0, '脚 14 (低位选择)') +
            bitBtn('toggle', 'data-key="g1"', ov('1G'), s.g1, '脚 1（0使能 / 1强制1Y=0）') +
            bitBtn('toggle', 'data-key="g2"', ov('2G'), s.g2, '脚 15（0使能 / 1强制2Y=0）') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">通道 1 数据输入（脚 6 / 5 / 4 / 3 → 1Y 脚 7）</div>' +
          '<div class="sw-grid-4">' + c1Btns + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">通道 2 数据输入（脚 10 / 11 / 12 / 13 → 2Y 脚 9）</div>' +
          '<div class="sw-grid-4">' + c2Btns + '</div>' +
        '</div>' +
        '<div class="sw-grid-2">' +
          '<button type="button" class="hw-btn is-clk" data-sim-act="step" style="padding:7px 10px;font-size:12px;">' +
            '<span>道岔 +1 (S1S0)</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset">' +
            '<span>复位</span><span>↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var key = el.getAttribute('data-key');
        if (typeof s[key] === 'number') {
          s[key] = s[key] ? 0 : 1;
          return true;
        }
      } else if (act === 'toggle-c') {
        var ch = el.getAttribute('data-ch');
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        var arr = ch === '1' ? s.c1 : (ch === '2' ? s.c2 : null);
        if (arr && idx >= 0 && idx < 4) {
          arr[idx] = arr[idx] ? 0 : 1;
          return true;
        }
      } else if (act === 'step') {
        var next = (sel() + 1) & 3;
        s.s1 = (next >> 1) & 1;
        s.s0 = next & 1;
        return true;
      } else if (act === 'reset') {
        s.s1 = 0; s.s0 = 0;
        s.g1 = 0; s.g2 = 0;
        s.c1 = [1, 0, 1, 0];
        s.c2 = [0, 1, 0, 1];
        return true;
      }
      return false;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      var keys = ['g1', 'g2', 's1', 's0'];
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (hasVal(preset, k)) {
          s[k] = toBit(preset[k]);
        }
      }
      if (Array.isArray(preset.c1)) {
        for (var j = 0; j < 4 && j < preset.c1.length; j++) {
          if (hasVal(preset.c1, j)) {
            s.c1[j] = toBit(preset.c1[j]);
          }
        }
      }
      if (Array.isArray(preset.c2)) {
        for (var m = 0; m < 4 && m < preset.c2.length; m++) {
          if (hasVal(preset.c2, m)) {
            s.c2[m] = toBit(preset.c2[m]);
          }
        }
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 8. SN74LS48：BCD-七段译码驱动器 ----------
  // TI SN74LS48 精确真值表 [a, b, c, d, e, f, g] (0..15)
  var LS48_TABLE = [
    [1, 1, 1, 1, 1, 1, 0], // 0
    [0, 1, 1, 0, 0, 0, 0], // 1
    [1, 1, 0, 1, 1, 0, 1], // 2
    [1, 1, 1, 1, 0, 0, 1], // 3
    [0, 1, 1, 0, 0, 1, 1], // 4
    [1, 0, 1, 1, 0, 1, 1], // 5
    [0, 0, 1, 1, 1, 1, 1], // 6（无顶横 a=0）
    [1, 1, 1, 0, 0, 0, 0], // 7
    [1, 1, 1, 1, 1, 1, 1], // 8
    [1, 1, 1, 0, 0, 1, 1], // 9（无底横 d=0）
    [0, 0, 0, 1, 1, 0, 1], // 10
    [0, 0, 1, 1, 0, 0, 1], // 11
    [0, 1, 0, 0, 0, 1, 1], // 12
    [1, 0, 0, 1, 0, 1, 1], // 13
    [0, 0, 0, 1, 1, 1, 1], // 14
    [0, 0, 0, 0, 0, 0, 0]  // 15（全灭）
  ];

  function createSimSN74LS48() {
    var s = {
      d: 0, c: 0, b: 0, a: 0,
      lt: 1, bi: 1, rbi: 1
    };

    function bcdVal() {
      return (s.d << 3) | (s.c << 2) | (s.b << 1) | s.a;
    }

    function evalSegs() {
      var val = bcdVal();
      // BI(4脚) 最高优先级，压制 LT 与所有译码输出！
      if (s.bi === 0) {
        return {
          segs: [0, 0, 0, 0, 0, 0, 0],
          status: s.lt === 0 ? ov('BI') + '=0 灭灯优先（压制 ' + ov('LT') + ' 试灯）' : ov('BI') + '=0 强制灭灯',
          tone: 'warn'
        };
      }
      if (s.lt === 0) {
        return {
          segs: [1, 1, 1, 1, 1, 1, 1],
          status: ov('LT') + '=0 试灯全亮 (8)',
          tone: 'ok'
        };
      }
      if (s.rbi === 0 && val === 0) {
        return {
          segs: [0, 0, 0, 0, 0, 0, 0],
          status: ov('RBI') + '=0 前导零消隐 (BCD=0)',
          tone: 'warn'
        };
      }
      var segs = LS48_TABLE[val];
      var desc = '正常 BCD 译码 · 输出数字 ' + val;
      if (val === 6) desc = 'TI 74LS48 特色：数字 6 无顶横 (a=0)';
      else if (val === 9) desc = 'TI 74LS48 特色：数字 9 无底横 (d=0)';
      else if (val === 15) desc = '非 BCD 码 15 (1111)：全灭消隐';
      else if (val >= 10) desc = '非 BCD 码 ' + val + '：输出特殊过渡字形';
      return { segs: segs, status: desc, tone: '' };
    }

    function payload() {
      var segs = evalSegs().segs;
      // 输出脚：13=a, 12=b, 11=c, 10=d, 9=e, 15=f, 14=g
      // 输入脚：6=D, 2=C, 1=B, 7=A；控制：3=LT, 4=BI, 5=RBI
      return {
        levels: {
          1: s.b, 2: s.c, 3: s.lt, 4: s.bi, 5: s.rbi, 6: s.d, 7: s.a,
          13: segs[0], 12: segs[1], 11: segs[2], 10: segs[3],
          9: segs[4],  15: segs[5], 14: segs[6]
        }
      };
    }

    function render() {
      var val = bcdVal();
      var res = evalSegs();
      var segs = res.segs;
      var names = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
      var litList = [];
      for (var i = 0; i < 7; i++) {
        if (segs[i]) litList.push(names[i]);
      }
      var miniSvg = (window.SEU_SVG && typeof window.SEU_SVG.renderMini7SegSVG === 'function')
        ? window.SEU_SVG.renderMini7SegSVG(segs)
        : '<div class="mono" style="font-size:28px;font-weight:900;color:#FF2E22;padding:6px 10px;">' + (litList.length ? val : '—') + '</div>';

      return (
        '<div class="console-screen">' +
          '<div class="mini-7seg-wrap">' + miniSvg + '</div>' +
          '<div style="flex:1;min-width:0;text-align:right;">' +
            '<div class="screen-big" style="font-size:28px;">BCD ' + String(val).padStart(2, '0') + '</div>' +
            '<div class="screen-bin">DCBA = ' + s.d + ' ' + s.c + ' ' + s.b + ' ' + s.a + '</div>' +
            '<div class="screen-bin" style="color:#A3A39E;">点亮段：' + (litList.length ? litList.join(' ') : '全灭') + '</div>' +
          '</div>' +
        '</div>' +
        noteBar(res.status, res.tone) +
        '<div>' +
          '<div class="sw-label">BCD 输入 DCBA（脚 6 / 2 / 1 / 7 · 注意引脚非连续！）</div>' +
          '<div class="sw-grid-4">' +
            bitBtn('toggle', 'data-key="d"', 'D(6)', s.d, '脚 6 (MSB · 8)') +
            bitBtn('toggle', 'data-key="c"', 'C(2)', s.c, '脚 2 (4)') +
            bitBtn('toggle', 'data-key="b"', 'B(1)', s.b, '脚 1 (2)') +
            bitBtn('toggle', 'data-key="a"', 'A(7)', s.a, '脚 7 (LSB · 1)') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">控制端（正常全接高 · ' + ov('BI') + ' 优先级高于 ' + ov('LT') + '）</div>' +
          '<div class="sw-grid-3">' +
            bitBtn('toggle', 'data-key="lt"', ov('LT'), s.lt, '脚 3（0=试灯全亮，受 BI 压制）') +
            bitBtn('toggle', 'data-key="bi"', ov('BI'), s.bi, '脚 4（0=强制灭灯，最高优先级）') +
            bitBtn('toggle', 'data-key="rbi"', ov('RBI'), s.rbi, '脚 5（0且BCD=0时消隐前导零）') +
          '</div>' +
        '</div>' +
        '<div class="sw-grid-3">' +
          '<button type="button" class="hw-btn is-clk" data-sim-act="step" style="padding:7px 8px;font-size:11.5px;">' +
            '<span>数字 +1</span>' +
          '</button>' +
          '<button type="button" class="hw-btn' + (s.lt === 0 ? ' is-ok' : '') + '" data-sim-act="lamp-test" style="justify-content:center;font-size:11.5px;">' +
            '<span>试灯</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset" style="justify-content:center;font-size:11.5px;">' +
            '<span>复位 ↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var key = el.getAttribute('data-key');
        if (typeof s[key] === 'number') {
          s[key] = s[key] ? 0 : 1;
          return true;
        }
      } else if (act === 'step') {
        var next = (bcdVal() + 1) & 15;
        s.d = (next >> 3) & 1;
        s.c = (next >> 2) & 1;
        s.b = (next >> 1) & 1;
        s.a = next & 1;
        return true;
      } else if (act === 'lamp-test') {
        s.lt = s.lt ? 0 : 1;
        return true;
      } else if (act === 'reset') {
        s.d = 0; s.c = 0; s.b = 0; s.a = 0;
        s.lt = 1; s.bi = 1; s.rbi = 1;
        return true;
      }
      return false;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      var keys = ['bi', 'lt', 'rbi', 'd', 'c', 'b', 'a'];
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (hasVal(preset, k)) {
          s[k] = toBit(preset[k]);
        }
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 9. SM4205：共阴极七段数码管 ----------
  var SM4205_DIGITS = [
    [1, 1, 1, 1, 1, 1, 0], // 0
    [0, 1, 1, 0, 0, 0, 0], // 1
    [1, 1, 0, 1, 1, 0, 1], // 2
    [1, 1, 1, 1, 0, 0, 1], // 3
    [0, 1, 1, 0, 0, 1, 1], // 4
    [1, 0, 1, 1, 0, 1, 1], // 5
    [1, 0, 1, 1, 1, 1, 1], // 6
    [1, 1, 1, 0, 0, 0, 0], // 7
    [1, 1, 1, 1, 1, 1, 1], // 8
    [1, 1, 1, 1, 0, 1, 1]  // 9
  ];

  function createSimSM4205() {
    var s = {
      a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 0, dp: 0,
      comGrounded: true,
      digitIdx: 0
    };

    function payload() {
      // a(7), b(6), c(4), d(2), e(1), f(9), g(10), dp(5)
      return {
        levels: {
          7: s.a, 6: s.b, 4: s.c, 2: s.d,
          1: s.e, 9: s.f, 10: s.g, 5: s.dp
        },
        comGrounded: s.comGrounded
      };
    }

    function render() {
      var segNames = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];
      var lit = [];
      for (var i = 0; i < segNames.length; i++) {
        if (s[segNames[i]]) lit.push(segNames[i]);
      }

      return (
        '<div class="console-screen">' +
          '<div>' +
            '<div class="screen-big" style="font-size:22px;color:' + (s.comGrounded ? '#FF2E22' : '#A3A39E') + ';">' +
              (s.comGrounded ? (lit.length ? lit.length + ' 段点亮' : '全灭') : '全黑故障') +
            '</div>' +
            '<div class="screen-bin">高电平段：' + (lit.length ? lit.join(' ') : '无') + '</div>' +
          '</div>' +
          '<div class="screen-meta">' +
            '<div class="mono" style="color:' + (s.comGrounded ? '#10B981' : '#FF2E22') + ';font-weight:800;">' +
              (s.comGrounded ? 'COM 3/8 已接地 ✓' : 'COM 3/8 悬空 ✕') +
            '</div>' +
            '<div>共阴极 · 高电平亮</div>' +
          '</div>' +
        '</div>' +
        noteBar(
          s.comGrounded
            ? '公共阴极 COM(3/8脚) 已接 GND，段选高电平即点亮对应 LED（用 74HC 驱动需每段串 470Ω）。'
            : '⚠ 故障模拟：COM 3/8 脚悬空无电流回路！即使段脚全部给高电平，数码管仍一片漆黑。',
          s.comGrounded ? 'ok' : 'danger'
        ) +
        '<button type="button" class="hw-btn ' + (s.comGrounded ? 'is-ok' : 'is-high') + '" data-sim-act="toggle-com">' +
          '<span>COM 3/8脚：' + (s.comGrounded ? '接地(正常)' : '悬空(全黑故障)') + '</span>' +
          '<span>' + (s.comGrounded ? 'GND ✓' : 'OPEN ⚠') + '</span>' +
        '</button>' +
        '<div>' +
          '<div class="sw-label">独立段选开关 a~d（脚 7 / 6 / 4 / 2）</div>' +
          '<div class="sw-grid-4">' +
            bitBtn('toggle', 'data-key="a"', 'a(7)', s.a, '脚 7（顶横）') +
            bitBtn('toggle', 'data-key="b"', 'b(6)', s.b, '脚 6（右上竖）') +
            bitBtn('toggle', 'data-key="c"', 'c(4)', s.c, '脚 4（右下竖）') +
            bitBtn('toggle', 'data-key="d"', 'd(2)', s.d, '脚 2（底横）') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">独立段选开关 e~g &amp; 小数点 dp（脚 1 / 9 / 10 / 5）</div>' +
          '<div class="sw-grid-4">' +
            bitBtn('toggle', 'data-key="e"', 'e(1)', s.e, '脚 1（左下竖）') +
            bitBtn('toggle', 'data-key="f"', 'f(9)', s.f, '脚 9（左上竖）') +
            bitBtn('toggle', 'data-key="g"', 'g(10)', s.g, '脚 10（中横）') +
            bitBtn('toggle', 'data-key="dp"', 'dp(5)', s.dp, '脚 5（小数点）') +
          '</div>' +
        '</div>' +
        '<div class="sw-grid-3">' +
          '<button type="button" class="hw-btn is-clk" data-sim-act="step-digit" style="padding:7px 6px;font-size:11px;">' +
            '<span>0~9 快捷显示</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="all-on" style="justify-content:center;font-size:11px;">' +
            '<span>全亮试灯(8)</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="clear" style="justify-content:center;font-size:11px;">' +
            '<span>清空</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var key = el.getAttribute('data-key');
        if (typeof s[key] === 'number') {
          s[key] = s[key] ? 0 : 1;
          return true;
        }
      } else if (act === 'toggle-com') {
        s.comGrounded = !s.comGrounded;
        return true;
      } else if (act === 'step-digit') {
        s.digitIdx = (s.digitIdx + 1) % 10;
        var p = SM4205_DIGITS[s.digitIdx];
        s.a = p[0]; s.b = p[1]; s.c = p[2]; s.d = p[3];
        s.e = p[4]; s.f = p[5]; s.g = p[6];
        return true;
      } else if (act === 'all-on') {
        s.a = 1; s.b = 1; s.c = 1; s.d = 1;
        s.e = 1; s.f = 1; s.g = 1; s.dp = 1;
        s.digitIdx = 8;
        return true;
      } else if (act === 'clear') {
        s.a = 0; s.b = 0; s.c = 0; s.d = 0;
        s.e = 0; s.f = 0; s.g = 0; s.dp = 0;
        return true;
      }
      return false;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (typeof preset.comGrounded === 'boolean') {
        s.comGrounded = preset.comGrounded;
      }
      if (preset.segs && typeof preset.segs === 'object') {
        var segKeys = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];
        for (var i = 0; i < segKeys.length; i++) {
          var k = segKeys[i];
          if (hasVal(preset.segs, k)) {
            s[k] = toBit(preset.segs[k]);
          }
        }
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 10. 74HC74：双 D 触发器（上升沿） ----------
  function createSim74HC74() {
    var s = {
      ff1: { clr: 1, pre: 1, d: 1, q: 0, qn: 1 },
      ff2: { clr: 1, pre: 1, d: 0, q: 0, qn: 1 },
      div2: false,
      note: '正常锁存就绪：' + ov('CLR') + '=1, ' + ov('PRE') + '=1，点击 ⚡ 1CLK ↑ 锁存 1D'
    };

    function applyAsync(ff, label, isDiv2) {
      if (ff.clr === 0 && ff.pre === 0) {
        ff.q = 1;
        ff.qn = 1;
        if (isDiv2) ff.d = ff.qn;
        s.note = '⚠ ' + label + ' 禁用态！' + ov('CLR') + '=0 与 ' + ov('PRE') + '=0 同时拉低，Q 与 ' + ov('Q') + ' 同为 1（释放后状态不定）';
        return true;
      }
      if (ff.clr === 0) {
        ff.q = 0;
        ff.qn = 1;
        if (isDiv2) ff.d = ff.qn;
        s.note = label + ' 异步清零生效：' + ov('CLR') + '=0，立刻强制 Q=0, ' + ov('Q') + '=1（不等时钟）';
        return true;
      }
      if (ff.pre === 0) {
        ff.q = 1;
        ff.qn = 0;
        if (isDiv2) ff.d = ff.qn;
        s.note = label + ' 异步置 1 生效：' + ov('PRE') + '=0，立刻强制 Q=1, ' + ov('Q') + '=0（不等时钟）';
        return true;
      }
      // 刚退出禁用态时恢复互补
      if (ff.q === 1 && ff.qn === 1) {
        ff.q = 0;
        ff.qn = 1;
      }
      if (isDiv2) ff.d = ff.qn;
      return false;
    }

    function payload() {
      return {
        levels: {
          1: s.ff1.clr, 2: s.ff1.d, 4: s.ff1.pre, 5: s.ff1.q, 6: s.ff1.qn,
          13: s.ff2.clr, 12: s.ff2.d, 10: s.ff2.pre, 9: s.ff2.q, 8: s.ff2.qn
        }
      };
    }

    function render() {
      var f1 = s.ff1;
      var f2 = s.ff2;
      var forbid1 = (f1.clr === 0 && f1.pre === 0);
      var forbid2 = (f2.clr === 0 && f2.pre === 0);
      var anyForbid = forbid1 || forbid2;

      return (
        '<div class="console-screen">' +
          '<div class="led-row" style="gap:10px;">' +
            ledItem('1Q=' + f1.q, f1.q === 1, false) +
            ledItem(ov('1Q') + '=' + f1.qn, f1.qn === 1, false) +
          '</div>' +
          '<div style="width:1px;height:30px;background:#2E2E2E;"></div>' +
          '<div class="led-row" style="gap:10px;">' +
            ledItem('2Q=' + f2.q, f2.q === 1, false) +
            ledItem(ov('2Q') + '=' + f2.qn, f2.qn === 1, false) +
          '</div>' +
          '<div class="screen-meta">' +
            '<div class="mono" style="color:' + (anyForbid ? '#FF2E22' : (s.div2 ? '#10B981' : '#D4D4CE')) + ';font-weight:800;">' +
              (anyForbid ? '⚠ 禁用态' : (s.div2 ? 'FF1 二分频' : '上升沿 ↑')) +
            '</div>' +
            '<div>异步优先</div>' +
          '</div>' +
        '</div>' +
        noteBar(s.note, anyForbid ? 'danger' : (s.div2 ? 'ok' : '')) +
        '<div>' +
          '<div class="sw-label">触发器 1（脚 1 / 2 / 4 → 输出 1Q(5) · ' + ov('1Q') + '(6)）</div>' +
          '<div class="sw-grid-3">' +
            bitBtn('toggle', 'data-ff="1" data-key="clr"', ov('1CLR'), f1.clr, '脚 1（异步清零，低有效）') +
            bitBtn('toggle', 'data-ff="1" data-key="d"', s.div2 ? '1D←' + ov('1Q') : '1D', f1.d, '脚 2（数据输入）', '', s.div2 ? 'box-shadow:inset 0 0 0 2px var(--ok);' : '') +
            bitBtn('toggle', 'data-ff="1" data-key="pre"', ov('1PRE'), f1.pre, '脚 4（异步置1，低有效）') +
          '</div>' +
        '</div>' +
        '<button type="button" class="hw-btn is-clk" data-sim-act="clk" data-ff="1">' +
          '⚡ 1CLK ↑ (3脚)' +
        '</button>' +
        '<div class="sw-grid-2">' +
          '<button type="button" class="hw-btn' + (s.div2 ? ' is-ok' : '') + '" data-sim-act="div2">' +
            '<span>二分频线 (' + ov('1Q') + '→1D)</span>' +
            '<span>' + (s.div2 ? 'ON' : 'OFF') + '</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset">' +
            '<span>复位</span><span>↺</span>' +
          '</button>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">触发器 2 紧凑控制（脚 13 / 12 / 10 / 11 → 2Q(9) · ' + ov('2Q') + '(8)）</div>' +
          '<div class="sw-grid-4">' +
            bitBtn('toggle', 'data-ff="2" data-key="clr"', ov('2CLR'), f2.clr, '脚 13（异步清零）') +
            bitBtn('toggle', 'data-ff="2" data-key="d"', '2D', f2.d, '脚 12（数据输入）') +
            bitBtn('toggle', 'data-ff="2" data-key="pre"', ov('2PRE'), f2.pre, '脚 10（异步置1）') +
            '<button type="button" class="hw-btn is-clk" data-sim-act="clk" data-ff="2" style="padding:7px 4px;font-size:11px;" title="脚 11（触发器 2 时钟上升沿）">' +
              '⚡ 2CLK ↑' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var ffId = el.getAttribute('data-ff');
        var key = el.getAttribute('data-key');
        var ff = ffId === '1' ? s.ff1 : (ffId === '2' ? s.ff2 : null);
        var label = ffId === '1' ? 'FF1' : 'FF2';
        if (!ff || typeof ff[key] !== 'number') return false;

        if (ffId === '1' && key === 'd' && s.div2) {
          s.div2 = false;
        }
        ff[key] = ff[key] ? 0 : 1;

        if (key === 'clr' || key === 'pre') {
          var asyncActed = applyAsync(ff, label, ffId === '1' && s.div2);
          if (!asyncActed) {
            s.note = label + ' 异步端已释放（' + ov('CLR') + '=1, ' + ov('PRE') + '=1），恢复时钟上升沿触发';
          }
        } else {
          s.note = label + ' 数据输入 ' + ffId + 'D = ' + ff.d + '（等待 ' + ffId + 'CLK ↑ 锁存）';
        }
        return true;
      }

      if (act === 'clk') {
        return pulseClkFF(el.getAttribute('data-ff'));
      }

      if (act === 'div2') {
        s.div2 = !s.div2;
        if (s.div2) {
          s.ff1.clr = 1;
          s.ff1.pre = 1;
          if (s.ff1.q === 1 && s.ff1.qn === 1) {
            s.ff1.q = 0;
            s.ff1.qn = 1;
          }
          s.ff1.d = s.ff1.qn;
          s.note = '已接通二分频反馈线（' + ov('1Q') + ' 接回 1D）：每按一次 ⚡ 1CLK ↑，1Q 翻转一次！';
        } else {
          s.note = '已断开二分频反馈线，恢复独立 1D 输入控制';
        }
        return true;
      }

      if (act === 'reset') {
        s.ff1 = { clr: 1, pre: 1, d: 1, q: 0, qn: 1 };
        s.ff2 = { clr: 1, pre: 1, d: 0, q: 0, qn: 1 };
        s.div2 = false;
        s.note = '已复位：双触发器均恢复 Q=0, ' + ov('Q') + '=1 正常待命态';
        return true;
      }

      return false;
    }

    function pulseClkFF(cId) {
      var target = cId === '1' ? s.ff1 : (cId === '2' ? s.ff2 : null);
      var lbl = cId === '1' ? 'FF1' : 'FF2';
      var useDiv2 = (cId === '1' && s.div2);
      if (!target) return false;

      if (target.clr === 0 || target.pre === 0) {
        applyAsync(target, lbl, useDiv2);
        s.note = cId + 'CLK ↑ 被忽略：' + s.note;
      } else {
        var nextQ = useDiv2 ? target.qn : target.d;
        target.q = nextQ;
        target.qn = nextQ ? 0 : 1;
        if (useDiv2) {
          target.d = target.qn;
          s.note = '1CLK ↑ 二分频翻转：1Q → ' + target.q + '（同时反馈 1D=' + ov('1Q') + '=' + target.d + '）';
        } else {
          s.note = cId + 'CLK ↑ 同步锁存：' + cId + 'Q ← ' + cId + 'D = ' + target.q;
        }
      }
      return true;
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (typeof preset.div2 === 'boolean') {
        s.div2 = preset.div2;
      } else if (hasVal(preset, 'd1')) {
        s.div2 = false;
      }
      if (hasVal(preset, 'pre1')) s.ff1.pre = toBit(preset.pre1);
      if (hasVal(preset, 'clr1')) s.ff1.clr = toBit(preset.clr1);
      if (hasVal(preset, 'd1')) s.ff1.d = toBit(preset.d1);

      var asyncActed = applyAsync(s.ff1, 'FF1', s.div2);
      if (preset.pulseClk1 === true) {
        pulseClkFF('1');
      } else if (!asyncActed) {
        s.note = 'FF1 保持态（无 1CLK ↑ 脉冲）：' + ov('1PRE') + '=1, ' + ov('1CLR') + '=1, 1D=' + s.ff1.d + '，1Q 保持为 ' + s.ff1.q;
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 11. 74HC161：4 位同步二进制计数器 ----------
  function createSim74HC161() {
    var s = {
      q: 0,
      clr: 1, load: 1, enp: 1, ent: 1,
      a: 0, b: 0, c: 0, d: 0,
      mod10: false,
      note: '正常计数就绪：' + ov('CLR') + '/' + ov('LOAD') + '/ENP/ENT 已全拉高，点击 CLK ↑ 加计数'
    };

    function presetVal() {
      return (s.d << 3) | (s.c << 2) | (s.b << 1) | s.a;
    }

    function effLoad() {
      return s.mod10 ? (s.q === 9 ? 0 : 1) : s.load;
    }

    function payload() {
      var qa = s.q & 1;
      var qb = (s.q >> 1) & 1;
      var qc = (s.q >> 2) & 1;
      var qd = (s.q >> 3) & 1;
      var rco = (s.q === 15 && s.ent === 1) ? 1 : 0;
      return {
        levels: {
          1: s.clr,
          3: s.a, 4: s.b, 5: s.c, 6: s.d,
          7: s.enp, 9: effLoad(), 10: s.ent,
          11: qd, 12: qc, 13: qb, 14: qa, 15: rco
        }
      };
    }

    function render() {
      var qa = s.q & 1;
      var qb = (s.q >> 1) & 1;
      var qc = (s.q >> 2) & 1;
      var qd = (s.q >> 3) & 1;
      var rco = (s.q === 15 && s.ent === 1) ? 1 : 0;
      var eLoad = effLoad();
      var pVal = presetVal();

      return (
        '<div class="console-screen">' +
          '<div>' +
            '<div class="screen-big">' + String(s.q).padStart(2, '0') + '</div>' +
            '<div class="screen-bin">QD QC QB QA = ' + qd + ' ' + qc + ' ' + qb + ' ' + qa + '</div>' +
          '</div>' +
          '<div class="led-row">' +
            ledItem('RCO(15)=' + rco, rco === 1, false) +
          '</div>' +
        '</div>' +
        noteBar(s.note, s.clr === 0 ? 'warn' : (rco ? 'ok' : '')) +
        '<div>' +
          '<div class="sw-label">控制端（' + ov('CLR') + ' 异步立即清零 · ' + ov('LOAD') + ' 同步等 CLK ↑）</div>' +
          '<div class="sw-grid-4">' +
            bitBtn('toggle', 'data-key="clr"', ov('CLR'), s.clr, '脚 1（低有效异步清零）') +
            bitBtn('toggle', 'data-key="load"', ov('LOAD'), eLoad, '脚 9（低有效同步置数）') +
            bitBtn('toggle', 'data-key="enp"', 'ENP', s.enp, '脚 7（计数使能 P）') +
            bitBtn('toggle', 'data-key="ent"', 'ENT', s.ent, '脚 10（计数+进位使能 T）') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">并行预置输入 DCBA（当前预置值 = ' + pVal + '，脚 6/5/4/3）</div>' +
          '<div class="sw-grid-4">' +
            bitBtn('toggle', 'data-key="d"', 'D', s.d, '脚 6 (2³)') +
            bitBtn('toggle', 'data-key="c"', 'C', s.c, '脚 5 (2²)') +
            bitBtn('toggle', 'data-key="b"', 'B', s.b, '脚 4 (2¹)') +
            bitBtn('toggle', 'data-key="a"', 'A', s.a, '脚 3 (2⁰)') +
          '</div>' +
        '</div>' +
        '<button type="button" class="hw-btn is-clk" data-sim-act="clk">' +
          '⚡ 时钟上升沿 CLK ↑ (2脚)' +
        '</button>' +
        '<div class="sw-grid-2">' +
          '<button type="button" class="hw-btn' + (s.mod10 ? ' is-ok' : '') + '" data-sim-act="mod10">' +
            '<span>十进制演示(9置0)</span>' +
            '<span>' + (s.mod10 ? 'ON' : 'OFF') + '</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset">' +
            '<span>复位</span><span>↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var key = el.getAttribute('data-key');
        if (key === 'clr') {
          s.clr = s.clr ? 0 : 1;
          if (s.clr === 0) {
            s.q = 0;
            s.note = '异步清零生效：' + ov('CLR') + '=0，输出已立即归 0000（无需等待 CLK ↑）';
          } else {
            s.note = ov('CLR') + ' 已拉高释放清零，恢复同步控制';
          }
          return true;
        }
        if (key === 'load') {
          if (s.mod10) {
            var cur = effLoad();
            s.mod10 = false;
            s.load = cur ? 0 : 1;
          } else {
            s.load = s.load ? 0 : 1;
          }
          s.note = s.load === 0
            ? '同步置数就绪：' + ov('LOAD') + '=0（需按 CLK ↑ 装入 DCBA=' + presetVal() + '）'
            : ov('LOAD') + ' 已拉高为 1，允许正常计数';
          return true;
        }
        if (key === 'enp' || key === 'ent') {
          s[key] = s[key] ? 0 : 1;
          if (s.enp === 1 && s.ent === 1) {
            s.note = 'ENP=1 且 ENT=1：计数使能全部打开';
          } else if (s.ent === 0) {
            s.note = 'ENT=0：暂停计数，且强行封锁进位输出 RCO=0';
          } else {
            s.note = 'ENP=0：暂停计数保持不变（RCO 仍受 ENT 门控）';
          }
          return true;
        }
        if (key === 'a' || key === 'b' || key === 'c' || key === 'd') {
          s[key] = s[key] ? 0 : 1;
          s.note = '预置数据 DCBA = ' + s.d + s.c + s.b + s.a + '（十进制 ' + presetVal() + '），需 ' + ov('LOAD') + '=0 且来 CLK ↑ 才装入';
          return true;
        }
      }

      if (act === 'clk') {
        pulseClk();
        return true;
      }

      if (act === 'mod10') {
        s.mod10 = !s.mod10;
        if (s.mod10) {
          s.clr = 1; s.load = 1; s.enp = 1; s.ent = 1;
          s.a = 0; s.b = 0; s.c = 0; s.d = 0;
          if (s.q > 9) s.q = 0;
          s.note = s.q === 9
            ? '十进制(9置0)已开启：当前为 9，' + ov('LOAD') + ' 已自动拉低，按 CLK ↑ 归 0'
            : '十进制(9置0)已开启：DCBA=0000，计到 9 自动拉低 ' + ov('LOAD') + '，下拍同步归 0';
        } else {
          s.load = 1;
          s.note = '已退出十进制演示，恢复 0~15 标准十六进制模式';
        }
        return true;
      }

      if (act === 'reset') {
        s.q = 0; s.clr = 1; s.load = 1; s.enp = 1; s.ent = 1;
        s.a = 0; s.b = 0; s.c = 0; s.d = 0; s.mod10 = false;
        s.note = '已复位：正常计数就绪（' + ov('CLR') + '/' + ov('LOAD') + '/ENP/ENT 全高）';
        return true;
      }

      return false;
    }

    function pulseClk() {
      var eLoad = effLoad();
      var pVal = presetVal();
      if (s.clr === 0) {
        s.q = 0;
        s.note = 'CLK ↑ 被忽略：' + ov('CLR') + '=0 异步清零优先级最高，输出锁定 0000';
      } else if (eLoad === 0) {
        var prev = s.q;
        s.q = pVal;
        s.note = s.mod10
          ? 'CLK ↑ 十进制反馈置数：' + prev + ' → ' + s.q + '（' + ov('LOAD') + ' 同步回零无毛刺）'
          : 'CLK ↑ 同步置数生效：已装入预置值 DCBA = ' + s.q;
      } else if (s.enp === 1 && s.ent === 1) {
        var before = s.q;
        s.q = (s.q + 1) & 15;
        if (s.mod10 && s.q === 9) {
          s.note = 'CLK ↑ 计到 9(1001)：译码反馈已拉低 ' + ov('LOAD') + '=0，下一拍 CLK ↑ 将同步置回 ' + pVal;
        } else if (s.q === 15) {
          s.note = 'CLK ↑ 加计数：' + before + ' → 15（满值，RCO(15脚) = 1 进位输出！）';
        } else {
          s.note = 'CLK ↑ 同步加计数：' + before + ' → ' + s.q;
        }
      } else {
        s.note = 'CLK ↑ 保持不变（' + (s.ent === 0 ? 'ENT=0' : 'ENP=0') + ' 禁止计数）';
      }
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (typeof preset.mod10 === 'boolean') {
        s.mod10 = preset.mod10;
      } else if (hasVal(preset, 'load')) {
        s.mod10 = false;
      }
      if (Array.isArray(preset.d)) {
        if (hasVal(preset.d, 0)) s.a = toBit(preset.d[0]);
        if (hasVal(preset.d, 1)) s.b = toBit(preset.d[1]);
        if (hasVal(preset.d, 2)) s.c = toBit(preset.d[2]);
        if (hasVal(preset.d, 3)) s.d = toBit(preset.d[3]);
      }
      if (typeof preset.q === 'number' && !isNaN(preset.q)) {
        s.q = (preset.q | 0) & 15;
      }
      if (hasVal(preset, 'clr')) s.clr = toBit(preset.clr);
      if (hasVal(preset, 'load')) s.load = toBit(preset.load);
      if (hasVal(preset, 'enp')) s.enp = toBit(preset.enp);
      if (hasVal(preset, 'ent')) s.ent = toBit(preset.ent);

      var qBeforeClr = s.q;
      if (s.clr === 0) {
        s.q = 0;
        s.note = '异步清零生效：' + ov('CLR') + '=0，输出已立即归 0000' + (qBeforeClr ? '（由 ' + qBeforeClr + ' 瞬间清零，无需 CLK ↑）' : '（无需等待 CLK ↑）');
      }

      if (preset.pulseClk === true) {
        pulseClk();
      } else if (s.clr !== 0) {
        if (effLoad() === 0) {
          s.note = '同步置数就绪：' + ov('LOAD') + '=0（需按 CLK ↑ 装入 DCBA=' + presetVal() + '）';
        } else if (s.ent === 0) {
          s.note = 'ENT=0：暂停计数（当前 Q=' + s.q + '），且强行封锁进位输出 RCO=0';
        } else if (s.enp === 0) {
          s.note = 'ENP=0：暂停计数保持不变（当前 Q=' + s.q + '，RCO 仍受 ENT 门控）';
        } else {
          s.note = '正常计数就绪：' + ov('CLR') + '/' + ov('LOAD') + '/ENP/ENT 全高，点击 CLK ↑ 加计数';
        }
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 12. 74HC191：4 位同步可逆计数器 ----------
  function createSim74HC191() {
    var s = {
      q: 0,
      cten: 0, // 低有效：0=允许计数，1=暂停
      du: 0,   // 0=UP 加计数，1=DOWN 减计数
      load: 1, // 低有效异步置数！
      a: 1, b: 0, c: 0, d: 1, // 预置 9 (1001)
      down9: false,
      note: '加计数就绪：' + ov('CTEN') + '=0（低有效使能）、D/' + ov('U') + '=0（加），点击 CLK ↑'
    };

    function presetVal() {
      return (s.d << 3) | (s.c << 2) | (s.b << 1) | s.a;
    }

    function maxMin() {
      return s.du === 0 ? (s.q === 15 ? 1 : 0) : (s.q === 0 ? 1 : 0);
    }

    function rcoBar() {
      // RCO 低电平有效：到达 MAX/MIN 且 CTEN=0 时有效输出 0
      return (maxMin() === 1 && s.cten === 0) ? 0 : 1;
    }

    function payload() {
      var qa = s.q & 1;
      var qb = (s.q >> 1) & 1;
      var qc = (s.q >> 2) & 1;
      var qd = (s.q >> 3) & 1;
      return {
        levels: {
          15: s.a, 1: s.b, 10: s.c, 9: s.d,
          3: qa, 2: qb, 6: qc, 7: qd,
          4: s.cten, 5: s.du, 11: s.load,
          12: maxMin(), 13: rcoBar()
        }
      };
    }

    function render() {
      var qa = s.q & 1;
      var qb = (s.q >> 1) & 1;
      var qc = (s.q >> 2) & 1;
      var qd = (s.q >> 3) & 1;
      var mm = maxMin();
      var rco = rcoBar();
      var pVal = presetVal();
      var dirBadge = s.du === 0
        ? '<span class="mono" style="display:inline-block;padding:1px 6px;background:var(--ok);color:#fff;font-size:10px;font-weight:800;margin-left:8px;vertical-align:middle;">▲ UP 加</span>'
        : '<span class="mono" style="display:inline-block;padding:1px 6px;background:var(--accent);color:#fff;font-size:10px;font-weight:800;margin-left:8px;vertical-align:middle;">▼ DOWN 减</span>';

      return (
        '<div class="console-screen">' +
          '<div>' +
            '<div style="display:flex;align-items:center;">' +
              '<span class="screen-big">' + String(s.q).padStart(2, '0') + '</span>' +
              dirBadge +
            '</div>' +
            '<div class="screen-bin">QD QC QB QA = ' + qd + ' ' + qc + ' ' + qb + ' ' + qa + '</div>' +
          '</div>' +
          '<div class="led-row" style="gap:12px;">' +
            ledItem('M/M=' + mm, mm === 1, false) +
            ledItem(ov('RCO') + '=' + rco, rco === 0, false) +
          '</div>' +
        '</div>' +
        noteBar(s.note, s.load === 0 ? 'warn' : (mm ? 'ok' : '')) +
        '<div>' +
          '<div class="sw-label">控制端（' + ov('CTEN') + '=0 允许 · D/' + ov('U') + ' 0加1减 · ' + ov('LOAD') + ' 异步立即置数！）</div>' +
          '<div class="sw-grid-3">' +
            bitBtn('toggle', 'data-key="cten"', ov('CTEN'), s.cten, '脚 4（低电平有效使能：0计数 / 1暂停）') +
            bitBtn('toggle', 'data-key="du"', 'D/' + ov('U'), s.du, '脚 5（0=加计数 UP，1=减计数 DOWN）') +
            bitBtn('toggle', 'data-key="load"', ov('LOAD'), s.load, '脚 11（低电平有效异步置数，立刻生效！）') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">并行预置 DCBA（预置=' + pVal + ' · 脚 9/10/1/15 注意乱序）</div>' +
          '<div class="sw-grid-4">' +
            bitBtn('toggle', 'data-key="d"', 'D(9)', s.d, '脚 9 (2³)') +
            bitBtn('toggle', 'data-key="c"', 'C(10)', s.c, '脚 10 (2²)') +
            bitBtn('toggle', 'data-key="b"', 'B(1)', s.b, '脚 1 (2¹)') +
            bitBtn('toggle', 'data-key="a"', 'A(15)', s.a, '脚 15 (2⁰)') +
          '</div>' +
        '</div>' +
        '<button type="button" class="hw-btn is-clk" data-sim-act="clk">' +
          '⚡ 时钟上升沿 CLK ↑ (14脚)' +
        '</button>' +
        '<div class="sw-grid-2">' +
          '<button type="button" class="hw-btn' + (s.down9 ? ' is-ok' : '') + '" data-sim-act="down9">' +
            '<span>9→0 倒计时演示</span>' +
            '<span>' + (s.down9 ? 'ON' : 'OFF') + '</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset">' +
            '<span>复位</span><span>↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var key = el.getAttribute('data-key');
        if (key === 'load') {
          s.load = s.load ? 0 : 1;
          if (s.load === 0) {
            s.q = presetVal();
            s.note = '异步置数立即生效：' + ov('LOAD') + '=0（不等 CLK），输出已瞬间装入 DCBA = ' + s.q;
          } else {
            s.note = ov('LOAD') + ' 已拉高释放置数，恢复时钟计数控制';
          }
          return true;
        }
        if (key === 'cten') {
          s.cten = s.cten ? 0 : 1;
          s.note = s.cten === 0
            ? ov('CTEN') + '=0（低有效）：计数使能已打开！'
            : ov('CTEN') + '=1：已暂停计数，并封锁 ' + ov('RCO') + '=1';
          return true;
        }
        if (key === 'du') {
          s.du = s.du ? 0 : 1;
          if (s.du === 0) s.down9 = false;
          s.note = s.du === 0
            ? '方向切为 ▲ 加计数 (D/' + ov('U') + '=0，0→15)'
            : '方向切为 ▼ 减计数 (D/' + ov('U') + '=1，15→0)';
          return true;
        }
        if (key === 'a' || key === 'b' || key === 'c' || key === 'd') {
          s[key] = s[key] ? 0 : 1;
          if (s.load === 0) {
            s.q = presetVal();
            s.note = ov('LOAD') + '=0 异步透明置数中：Q 实时跟踪 DCBA = ' + s.q;
          } else {
            s.note = '预置数据 DCBA = ' + s.d + s.c + s.b + s.a + '（十进制 ' + presetVal() + '），拉低 ' + ov('LOAD') + '(11脚) 立即装入';
          }
          return true;
        }
      }

      if (act === 'clk') {
        pulseClk();
        return true;
      }

      if (act === 'down9') {
        s.down9 = !s.down9;
        if (s.down9) {
          s.cten = 0;
          s.du = 1;
          s.load = 1;
          s.d = 1; s.c = 0; s.b = 0; s.a = 1; // 9
          s.q = 9;
          s.note = '9→0 倒计时演示已开启：D/' + ov('U') + '=1, DCBA=1001(9)，0 下溢到 15 自动触发异步 ' + ov('LOAD') + ' 回 9';
        } else {
          s.note = '已退出 9→0 倒计时演示，恢复 16 进制自由可逆计数';
        }
        return true;
      }

      if (act === 'reset') {
        s.q = 0; s.cten = 0; s.du = 0; s.load = 1;
        s.a = 1; s.b = 0; s.c = 0; s.d = 1; s.down9 = false;
        s.note = '已复位：' + ov('CTEN') + '=0, D/' + ov('U') + '=0（加计数），Q=0000';
        return true;
      }

      return false;
    }

    function pulseClk() {
      if (s.load === 0) {
        s.q = presetVal();
        s.note = 'CLK ↑ 被忽略：' + ov('LOAD') + '=0 异步置数优先级最高，锁定 DCBA = ' + s.q;
      } else if (s.cten === 1) {
        s.note = 'CLK ↑ 保持不变（' + ov('CTEN') + '=1 禁止计数，接 GND=0 才数！）';
      } else if (s.du === 0) {
        var prevU = s.q;
        s.q = (s.q + 1) & 15;
        s.note = s.q === 15
          ? 'CLK ↑ 加计数：' + prevU + ' → 15（到达 MAX，M/M=1 且 ' + ov('RCO') + '=0！）'
          : 'CLK ↑ 同步加计数：' + prevU + ' → ' + s.q;
      } else {
        var prevD = s.q;
        var nextD = (s.q - 1 + 16) & 15;
        if (s.down9 && nextD === 15) {
          // 0 下溢至 15(1111) 瞬间译码触发异步 LOAD，立刻拉回预置值 9
          s.q = presetVal();
          s.note = 'CLK ↑ 0 → (15 译码瞬间触发异步 ' + ov('LOAD') + ') → ' + s.q + '！9→0 循环倒计时';
        } else {
          s.q = nextD;
          s.note = s.q === 0
            ? 'CLK ↑ 减计数：' + prevD + ' → 0（到达 MIN，M/M=1 且 ' + ov('RCO') + '=0！）'
            : 'CLK ↑ 同步减计数：' + prevD + ' → ' + s.q;
        }
      }
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (typeof preset.down9 === 'boolean') {
        s.down9 = preset.down9;
      }
      if (Array.isArray(preset.d)) {
        if (hasVal(preset.d, 0)) s.a = toBit(preset.d[0]);
        if (hasVal(preset.d, 1)) s.b = toBit(preset.d[1]);
        if (hasVal(preset.d, 2)) s.c = toBit(preset.d[2]);
        if (hasVal(preset.d, 3)) s.d = toBit(preset.d[3]);
      }
      if (typeof preset.q === 'number' && !isNaN(preset.q)) {
        s.q = (preset.q | 0) & 15;
      }
      if (hasVal(preset, 'load')) s.load = toBit(preset.load);
      if (hasVal(preset, 'cten')) s.cten = toBit(preset.cten);
      if (hasVal(preset, 'du')) {
        s.du = toBit(preset.du);
        if (s.du === 0 && typeof preset.down9 !== 'boolean') s.down9 = false;
      }

      if (s.load === 0) {
        s.q = presetVal();
        s.note = '异步置数立即生效：' + ov('LOAD') + '=0（不等 CLK），输出已瞬间装入 DCBA = ' + s.q;
      }

      if (preset.pulseClk === true) {
        pulseClk();
      } else if (s.load !== 0) {
        if (s.cten === 1) {
          s.note = ov('CTEN') + '=1：已暂停计数（保持 Q=' + s.q + '），并封锁 ' + ov('RCO') + '=1';
        } else if (s.du === 0) {
          s.note = '加计数就绪：' + ov('CTEN') + '=0, D/' + ov('U') + '=0（加），当前 Q=' + s.q;
        } else {
          s.note = '减计数就绪：' + ov('CTEN') + '=0, D/' + ov('U') + '=1（减），当前 Q=' + s.q;
        }
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 13. 74HC194：4 位双向通用移位寄存器 ----------
  function createSim74HC194() {
    var s = {
      q: [1, 0, 0, 0], // [QA, QB, QC, QD] -> pins [15, 14, 13, 12]
      clr: 1,
      s1: 0, s0: 1,    // 默认右移 01
      sr: 0, sl: 0,
      p: [1, 0, 1, 0], // [A, B, C, D] -> pins [3, 4, 5, 6]
      ring: false,
      note: '右移模式 (S1S0=01) 就绪：按 ⚡ CLK ↑ 观察光点 QA → QB → QC → QD 流动'
    };

    function effSR() {
      return s.ring ? s.q[3] : s.sr;
    }

    function effSL() {
      return s.ring ? s.q[0] : s.sl;
    }

    function modeInfo() {
      if (s.clr === 0) return { label: ov('CLR') + '=0 异步清零', code: 'CLR' };
      var m = (s.s1 << 1) | s.s0;
      if (m === 0) return { label: '00 保持锁定', code: 'HOLD' };
      if (m === 1) return { label: '01 右移 → (SR进)', code: 'SHR' };
      if (m === 2) return { label: '10 ← 左移 (SL进)', code: 'SHL' };
      return { label: '11 并行置数', code: 'LOAD' };
    }

    function payload() {
      return {
        levels: {
          1: s.clr,
          2: effSR(),
          3: s.p[0], 4: s.p[1], 5: s.p[2], 6: s.p[3],
          7: effSL(),
          9: s.s0, 10: s.s1,
          15: s.q[0], 14: s.q[1], 13: s.q[2], 12: s.q[3]
        }
      };
    }

    function render() {
      var mi = modeInfo();
      var qNames = ['QA(15)', 'QB(14)', 'QC(13)', 'QD(12)'];
      var leds = '';
      for (var i = 0; i < 4; i++) {
        leds += ledItem(qNames[i], s.q[i] === 1, false);
      }

      var eSR = effSR();
      var eSL = effSL();

      return (
        '<div class="console-screen" style="flex-direction:column;align-items:stretch;gap:10px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<span class="mono" style="font-size:12px;font-weight:800;color:#FF2E22;">' + mi.label + '</span>' +
            '<span class="mono" style="font-size:11px;color:' + (s.ring ? '#10B981' : '#D4D4CE') + ';font-weight:700;">' +
              (s.ring ? '✨ 环形反馈 ON' : 'Q = ' + s.q.join('')) +
            '</span>' +
          '</div>' +
          '<div class="led-row" style="justify-content:space-around;gap:8px;">' + leds + '</div>' +
        '</div>' +
        noteBar(s.note, s.clr === 0 ? 'warn' : (s.ring ? 'ok' : '')) +
        '<div>' +
          '<div class="sw-label">清零与模式控制（00保持 · 01右移 · 10左移 · 11并置）</div>' +
          '<div class="sw-grid-3">' +
            bitBtn('toggle', 'data-key="clr"', ov('CLR'), s.clr, '脚 1（低电平有效异步清零）') +
            bitBtn('toggle', 'data-key="s1"', 'S1', s.s1, '脚 10（模式高位）') +
            bitBtn('toggle', 'data-key="s0"', 'S0', s.s0, '脚 9（模式低位）') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">串行移位入口 SR(2脚) / SL(7脚)</div>' +
          '<div class="sw-grid-2">' +
            bitBtn('toggle', 'data-key="sr"', s.ring ? 'SR ← QD' : 'SR 右移串入', eSR, '脚 2（右移时送入 QA）', '', s.ring ? 'box-shadow:inset 0 0 0 2px var(--ok);' : '') +
            bitBtn('toggle', 'data-key="sl"', s.ring ? 'SL ← QA' : 'SL 左移串入', eSL, '脚 7（左移时送入 QD）', '', s.ring ? 'box-shadow:inset 0 0 0 2px var(--ok);' : '') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="sw-label">并行预置输入 A B C D（脚 3 / 4 / 5 / 6 · S1S0=11 时装入）</div>' +
          '<div class="sw-grid-4">' +
            bitBtn('toggle-p', 'data-idx="0"', 'A', s.p[0], '脚 3 → QA') +
            bitBtn('toggle-p', 'data-idx="1"', 'B', s.p[1], '脚 4 → QB') +
            bitBtn('toggle-p', 'data-idx="2"', 'C', s.p[2], '脚 5 → QC') +
            bitBtn('toggle-p', 'data-idx="3"', 'D', s.p[3], '脚 6 → QD') +
          '</div>' +
        '</div>' +
        '<button type="button" class="hw-btn is-clk" data-sim-act="clk">' +
          '⚡ 时钟上升沿 CLK ↑ (11脚)' +
        '</button>' +
        '<div class="sw-grid-2">' +
          '<button type="button" class="hw-btn' + (s.ring ? ' is-ok' : '') + '" data-sim-act="ring">' +
            '<span>✨ 环形流水灯</span>' +
            '<span>' + (s.ring ? 'ON' : 'OFF') + '</span>' +
          '</button>' +
          '<button type="button" class="hw-btn" data-sim-act="reset">' +
            '<span>复位</span><span>↺</span>' +
          '</button>' +
        '</div>'
      );
    }

    function handle(act, el) {
      if (act === 'toggle') {
        var key = el.getAttribute('data-key');
        if (key === 'clr') {
          s.clr = s.clr ? 0 : 1;
          if (s.clr === 0) {
            s.q = [0, 0, 0, 0];
            s.note = '异步清零生效：' + ov('CLR') + '=0，QA~QD 已立即归 0000';
          } else {
            s.note = ov('CLR') + ' 已拉高释放清零，当前模式：' + modeInfo().label;
          }
          return true;
        }
        if (key === 's1' || key === 's0') {
          s[key] = s[key] ? 0 : 1;
          s.note = '模式切换为 ' + modeInfo().label + '（等待 CLK ↑ 执行）';
          return true;
        }
        if (key === 'sr' || key === 'sl') {
          if (s.ring) {
            s.sr = effSR();
            s.sl = effSL();
            s.ring = false;
          }
          s[key] = s[key] ? 0 : 1;
          s.note = '已手动设置 ' + key.toUpperCase() + ' = ' + s[key] + '（已退出环形反馈）';
          return true;
        }
      }

      if (act === 'toggle-p') {
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        if (idx >= 0 && idx < 4) {
          s.p[idx] = s.p[idx] ? 0 : 1;
          s.note = '并行预置 ABCD = ' + s.p.join('') + '（设 S1=1, S0=1 并按 CLK ↑ 装入）';
          return true;
        }
      }

      if (act === 'clk') {
        pulseClk();
        return true;
      }

      if (act === 'ring') {
        s.ring = !s.ring;
        if (s.ring) {
          s.clr = 1;
          var curM = (s.s1 << 1) | s.s0;
          if (curM !== 1 && curM !== 2) {
            s.s1 = 0;
            s.s0 = 1; // 默认右移循环
          }
          var allZero = (s.q[0] === 0 && s.q[1] === 0 && s.q[2] === 0 && s.q[3] === 0);
          if (allZero) {
            s.q = [1, 0, 0, 0];
            s.note = '✨ 环形流水灯已开启：已自动注入种子 1000 防全0死锁，连按 ⚡ CLK ↑ 循环流动！';
          } else {
            s.note = '✨ 环形流水灯已开启（QD→SR / QA→SL）：连按 ⚡ CLK ↑ 观察光点循环（改 S1S0 可换方向）';
          }
        } else {
          s.note = '已关闭环形流水灯反馈，恢复手动 SR / SL 输入';
        }
        return true;
      }

      if (act === 'reset') {
        s.q = [1, 0, 0, 0];
        s.clr = 1; s.s1 = 0; s.s0 = 1;
        s.sr = 0; s.sl = 0;
        s.p = [1, 0, 1, 0];
        s.ring = false;
        s.note = '已复位：右移模式就绪，种子光点 QA=1';
        return true;
      }

      return false;
    }

    function pulseClk() {
      if (s.clr === 0) {
        s.q = [0, 0, 0, 0];
        s.note = 'CLK ↑ 被忽略：' + ov('CLR') + '=0 异步清零优先级最高';
        return;
      }
      var m = (s.s1 << 1) | s.s0;
      var prev = s.q.join('');
      if (m === 0) {
        s.note = 'CLK ↑ 保持不变 (S1S0=00)：Q = ' + prev;
      } else if (m === 1) {
        var inR = effSR();
        s.q = [inR, s.q[0], s.q[1], s.q[2]];
        s.note = 'CLK ↑ 右移 →：' + prev + ' → ' + s.q.join('') + '（移入 ' + (s.ring ? 'QD=' : 'SR=') + inR + '）';
      } else if (m === 2) {
        var inL = effSL();
        s.q = [s.q[1], s.q[2], s.q[3], inL];
        s.note = 'CLK ↑ ← 左移：' + prev + ' → ' + s.q.join('') + '（移入 ' + (s.ring ? 'QA=' : 'SL=') + inL + '）';
      } else {
        s.q = [s.p[0], s.p[1], s.p[2], s.p[3]];
        s.note = 'CLK ↑ 并行置数 (S1S0=11)：QA~QD ← ABCD = ' + s.q.join('');
      }
    }

    function applyPreset(preset) {
      if (!preset || typeof preset !== 'object') return;
      if (typeof preset.ring === 'boolean') {
        s.ring = preset.ring;
      } else if (hasVal(preset, 'sr') || hasVal(preset, 'sl')) {
        s.ring = false;
      }
      if (Array.isArray(preset.p)) {
        for (var i = 0; i < 4 && i < preset.p.length; i++) {
          if (hasVal(preset.p, i)) s.p[i] = toBit(preset.p[i]);
        }
      }
      if (Array.isArray(preset.q)) {
        for (var j = 0; j < 4 && j < preset.q.length; j++) {
          if (hasVal(preset.q, j)) s.q[j] = toBit(preset.q[j]);
        }
      }
      if (hasVal(preset, 'sr')) s.sr = toBit(preset.sr);
      if (hasVal(preset, 'sl')) s.sl = toBit(preset.sl);
      if (hasVal(preset, 's1')) s.s1 = toBit(preset.s1);
      if (hasVal(preset, 's0')) s.s0 = toBit(preset.s0);
      if (hasVal(preset, 'clr')) s.clr = toBit(preset.clr);

      var prevQStr = s.q.join('');
      if (s.clr === 0) {
        s.q = [0, 0, 0, 0];
        s.note = '异步清零生效：' + ov('CLR') + '=0，QA~QD 已立即归 0000' + (prevQStr !== '0000' ? '（原 ' + prevQStr + ' 瞬间清零）' : '');
      }

      if (preset.pulseClk === true) {
        pulseClk();
      } else if (s.clr !== 0) {
        var mi = modeInfo();
        if (mi.code === 'HOLD') {
          s.note = '保持锁定 (S1S0=00)：QA~QD 保持为 ' + s.q.join('');
        } else {
          s.note = '模式切换为 ' + mi.label + '（当前 Q=' + s.q.join('') + '，等待 CLK ↑ 执行）';
        }
      }
    }

    return { render: render, payload: payload, handle: handle, applyPreset: applyPreset };
  }

  // ---------- 注册表 ----------
  var FACTORIES = {
    '74HC00': createSim74HC00,
    '74HC04': createSim74HC04,
    '74LS04': createSim74LS04,
    '74HC20': createSim74HC20,
    '74HC86': createSim74HC86,
    '74HC138': createSim74HC138,
    '74HC153': createSim74HC153,
    'SN74LS48': createSimSN74LS48,
    'SM4205': createSimSM4205,
    '74HC74': createSim74HC74,
    '74HC161': createSim74HC161,
    '74HC191': createSim74HC191,
    '74HC194': createSim74HC194
  };

  // ---------- 公开挂载入口 ----------
  function mountConsole(chip, consoleEl, onUpdate) {
    var noopHandle = { applyPreset: function () {} };
    if (!chip || !consoleEl) return noopHandle;

    if (consoleEl._seuSimHandler) {
      consoleEl.removeEventListener('click', consoleEl._seuSimHandler);
      consoleEl._seuSimHandler = null;
    }

    var factory = FACTORIES[chip.id];
    if (typeof factory !== 'function') {
      consoleEl.innerHTML = '<div class="skeleton-note">暂未为 ' + String(chip.id || '') + ' 注册交互工作台。</div>';
      if (typeof onUpdate === 'function') {
        onUpdate({ levels: {} });
      }
      return noopHandle;
    }

    var sim = factory(chip);

    function sync() {
      consoleEl.innerHTML = sim.render();
      if (typeof onUpdate === 'function') {
        onUpdate(sim.payload());
      }
    }

    var onClick = function (e) {
      var btn = e.target && typeof e.target.closest === 'function'
        ? e.target.closest('[data-sim-act]')
        : null;
      if (!btn || !consoleEl.contains(btn)) return;
      var act = btn.getAttribute('data-sim-act');
      if (sim.handle(act, btn)) {
        sync();
      }
    };

    consoleEl._seuSimHandler = onClick;
    consoleEl.addEventListener('click', onClick);

    // 挂载瞬间立即渲染并同步初始电平到芯片 SVG
    sync();

    return {
      applyPreset: function (preset) {
        if (!preset || typeof preset !== 'object') return;
        if (typeof sim.applyPreset === 'function') {
          sim.applyPreset(preset);
          sync();
        }
      }
    };
  }

  return {
    mountConsole: mountConsole
  };
})();
