/* ==========================================================================
   chips-data.js — 13 个元器件全量图鉴数据库 + 兄弟芯片对比库 + 实验盒真实清单
   挂载到 window.SEU_DB，经典 IIFE，100% 兼容 file:// 离线双击（零外链 / 零 ES Module）
   ========================================================================== */

window.SEU_DB = (function () {
  const categories = [
    { id: 'gates', code: '01', name: '基础逻辑门' },
    { id: 'msi',   code: '02', name: '中规模组合与显示' },
    { id: 'seq',   code: '03', name: '触发器与时序主力' }
  ];

  // 全部 13 张独立器件词条（74HC04AP 与 74LS04 独立拆分，全量 protoReady: true）
  const chips = [
    // ---------- 01 基础逻辑门 (5) ----------
    {
      id: '74HC00',
      category: 'gates',
      model: '74HC00N',
      silkscreen: 'SN74HC00N',
      subtitle: 'QUAD 2-INPUT NAND GATE',
      cnName: '四 2 输入与非门',
      pkg: 'DIP-14',
      tech: 'CMOS',
      scene: '万能完备门，常用于逻辑拼接、客串反相器、门控脉冲及搭基本 RS 消抖锁存器。',
      protoReady: true,
      hasGateOverlay: true,
      compareKey: '00-vs-86',
      topPins: [
        { pin: 14, name: 'VCC', role: 'vcc' },
        { pin: 13, name: '4B',  role: 'in',  gate: 4, side: 'b' },
        { pin: 12, name: '4A',  role: 'in',  gate: 4, side: 'a' },
        { pin: 11, name: '4Y',  role: 'out', gate: 4 },
        { pin: 10, name: '3B',  role: 'in',  gate: 3, side: 'b' },
        { pin: 9,  name: '3A',  role: 'in',  gate: 3, side: 'a' },
        { pin: 8,  name: '3Y',  role: 'out', gate: 3 }
      ],
      botPins: [
        { pin: 1, name: '1A',  role: 'in',  gate: 1, side: 'a' },
        { pin: 2, name: '1B',  role: 'in',  gate: 1, side: 'b' },
        { pin: 3, name: '1Y',  role: 'out', gate: 1 },
        { pin: 4, name: '2A',  role: 'in',  gate: 2, side: 'a' },
        { pin: 5, name: '2B',  role: 'in',  gate: 2, side: 'b' },
        { pin: 6, name: '2Y',  role: 'out', gate: 2 },
        { pin: 7, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '缺口朝左逆时针，左下 1 号右下 7；上下两排往右扫，全是两入带一出！',
      pinGroups: [
        { group: '电源供电', pins: '14 = VCC (+5V)，7 = GND (0V)', note: 'DIP-14 对角供电，宽压 2.0V~6.0V' },
        { group: '下排门 1 / 门 2', pins: '(1,2 → 3) 、 (4,5 → 6)', note: '从左往右：nA、nB 输入，nY 输出' },
        { group: '上排门 4 / 门 3', pins: '(13,12 → 11) 、 (10,9 → 8)', note: '同样从左往右：两入一出，四门完全对称' }
      ],
      truthSplit: 2,
      truthHeaders: ['nA', 'nB', 'nY = <span class="ov">nA·nB</span>', '逻辑说明'],
      truthRows: [
        ['0', '0', '1', '全 0 出 1（有 0 出 1）'],
        ['0', '1', '1', '有 0 出 1（一票否决）'],
        ['1', '0', '1', '有 0 出 1（一票否决）'],
        ['1', '1', '0', '全 1 才翻 0']
      ],
      tricks: [
        '客串反相器：将 1A 与 1B 并接，或把 1B 接 VCC、1A 进信号，即可直接得到反相输出 Y = <span class="ov">A</span>。',
        '脉冲门控开关：一脚接使能信号、一脚接时钟脉冲，使能 = 0 时关门锁高，使能 = 1 时反相放行。',
        '机械按键消抖：两路与非门交叉耦合即可搭成基本 RS 锁存器，配合单刀双掷开关彻底消除毛刺抖动。'
      ],
      pitfalls: [
        '时序电路同板使用时，CMOS 闲置门的输入脚务必接 GND 或 VCC，避免悬空自激引起电源轨毛刺。',
        '单脚推荐工作电流 ±4mA（极限 ±25mA、整片上限 50mA），直推 LED 必须串 470Ω~1kΩ 限流电阻。',
        '与 74HC86 引脚排布 100% 相同，上板前务必看清芯片表面丝印是 00 还是 86。'
      ]
    },

    {
      id: '74HC04',
      category: 'gates',
      model: '74HC04AP',
      silkscreen: 'TC74HC04AP',
      subtitle: 'HEX INVERTER (CMOS)',
      cnName: '六反相器（CMOS 版）',
      pkg: 'DIP-14',
      tech: 'CMOS',
      scene: '6 路高速信号取反与波形整形，拉/灌电流对称（±4mA），可直接正反推 LED。',
      protoReady: true,
      hasGateOverlay: true,
      compareKey: 'hc04-vs-ls04',
      topPins: [
        { pin: 14, name: 'VCC', role: 'vcc' },
        { pin: 13, name: '6A',  role: 'in' },  { pin: 12, name: '6Y', role: 'out' },
        { pin: 11, name: '5A',  role: 'in' },  { pin: 10, name: '5Y', role: 'out' },
        { pin: 9,  name: '4A',  role: 'in' },  { pin: 8,  name: '4Y', role: 'out' }
      ],
      botPins: [
        { pin: 1, name: '1A',  role: 'in' },  { pin: 2, name: '1Y', role: 'out' },
        { pin: 3, name: '2A',  role: 'in' },  { pin: 4, name: '2Y', role: 'out' },
        { pin: 5, name: '3A',  role: 'in' },  { pin: 6, name: '3Y', role: 'out' },
        { pin: 7, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '除掉 7 地 14 电，全片永远奇进偶出——下排 1→2、3→4、5→6，上排 13→12、11→10、9→8！',
      pinGroups: [
        { group: '电源供电', pins: '14 = VCC (+5V)，7 = GND (0V)', note: 'TC74HC04AP 宽压 2.0V~6.0V，典型延迟 tpd ≈ 6ns' },
        { group: '下排反相器 1~3', pins: '1→2 (门1)、3→4 (门2)、5→6 (门3)', note: '奇数脚输入 A，右侧紧邻偶数脚输出 Y' },
        { group: '上排反相器 6~4', pins: '13→12 (门6)、11→10 (门5)、9→8 (门4)', note: '同样左进右出、奇进偶出，极易盲背' }
      ],
      truthSplit: 1,
      truthHeaders: ['nA (奇数脚)', 'nY = <span class="ov">nA</span> (偶数脚)', '输出驱动特性', '实战备注'],
      truthRows: [
        ['0 (低电平)', '1 (接近 VCC)', '拉电流 IOH = -4mA', '高电平可直接串 470Ω~1kΩ 点亮 LED'],
        ['1 (高电平)', '0 (接近 GND)', '灌电流 IOL = +4mA', '拉/灌电流对称，正推反推亮度一致']
      ],
      tricks: [
        '双级串联缓冲整形：两路反相器首尾级联恢复原极性，可把缓慢/畸变的脉冲边沿整陡并提高扇出能力。',
        '奇数级环形振荡器：将 3 级或 5 级反相器首尾闭合可产生高频自激振荡，在实验一中用来实测单门平均传输延迟 tpd。',
        '低/高有效电平极性转换：迅速把 74HC138 低有效译码输出或 74HC191 的 <span class="ov">RCO</span> 翻转成高有效驱动信号。'
      ],
      pitfalls: [
        'CMOS 输入阻抗极高，未使用的反相器输入脚（A）严禁悬空，必须接 GND 或 VCC（对应输出脚 Y 留空即可），否则极易振荡发热。',
        '直推 LED 必须串 470Ω~1kΩ 限流电阻；切勿将两路反相器输出直接并接，高低电平冲突会瞬间烧片。',
        '与 74LS04 引脚完全相同但电气特性截然不同，插片前务必核对丝印 TC74HC04AP 与 SN74LS04N。'
      ]
    },

    {
      id: '74LS04',
      category: 'gates',
      model: '74LS04',
      silkscreen: 'SN74LS04N',
      subtitle: 'HEX INVERTER (TTL)',
      cnName: '六反相器（TTL 版）',
      pkg: 'DIP-14',
      tech: 'TTL',
      scene: '经典 TTL 六反相器，灌电流强（8mA）拉电流极弱（0.4mA），点 LED 需低电平灌电流。',
      protoReady: true,
      hasGateOverlay: true,
      compareKey: 'hc04-vs-ls04',
      topPins: [
        { pin: 14, name: 'VCC', role: 'vcc' },
        { pin: 13, name: '6A',  role: 'in' },  { pin: 12, name: '6Y', role: 'out' },
        { pin: 11, name: '5A',  role: 'in' },  { pin: 10, name: '5Y', role: 'out' },
        { pin: 9,  name: '4A',  role: 'in' },  { pin: 8,  name: '4Y', role: 'out' }
      ],
      botPins: [
        { pin: 1, name: '1A',  role: 'in' },  { pin: 2, name: '1Y', role: 'out' },
        { pin: 3, name: '2A',  role: 'in' },  { pin: 4, name: '2Y', role: 'out' },
        { pin: 5, name: '3A',  role: 'in' },  { pin: 6, name: '3Y', role: 'out' },
        { pin: 7, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '引脚跟 HC04 完全一样全奇进偶出；脾气大不同——高电平拉不动（0.4mA），低电平灌得猛（8mA）！',
      pinGroups: [
        { group: '电源供电', pins: '14 = VCC (+5V)，7 = GND (0V)', note: 'TTL 供电范围严苛：4.75V~5.25V（严禁超压）' },
        { group: '下排反相器 1~3', pins: '1→2 (门1)、3→4 (门2)、5→6 (门3)', note: '引脚排列与 74HC04AP 100% 重合' },
        { group: '上排反相器 6~4', pins: '13→12 (门6)、11→10 (门5)、9→8 (门4)', note: '输入阈值约 1.4V，空载高电平典型约 3.4V' }
      ],
      truthSplit: 1,
      truthHeaders: ['nA (奇数脚)', 'nY = <span class="ov">nA</span> (偶数脚)', 'TTL 输出电流能力', 'LED 驱动结论'],
      truthRows: [
        ['0 (≤0.8V)', '1 (≈3.4V)', '拉电流 IOH = -0.4mA（极弱）', '高电平拉电流推 LED 极暗甚至不亮！'],
        ['1 (≥2.0V)', '0 (≤0.4V)', '灌电流 IOL = +8mA（强劲）', '推荐 VCC → 470Ω → LED → nY（低电平亮）']
      ],
      tricks: [
        '点亮 LED 务必走「灌电流接法」：按 VCC → 470Ω → LED 阳极 → LED 阴极 → nY 接线，nY = 0 时 8mA 强灌电流让 LED 明亮稳定。',
        '用 74LS04 驱动 74HC 系列芯片时：因 TTL 输出高电平典型仅 3.4V（卡在 74HC 的 3.5V 门槛边缘），在输出脚加一颗 2.2kΩ~4.7kΩ 上拉电阻到 VCC 即可稳健接口。',
        '示波器读 TTL 波形基准：≤0.8V 稳判低电平 0，≥2.0V 稳判高电平 1，典型翻转门槛在 1.4V 左右。'
      ],
      pitfalls: [
        '头号冤案：沿用 CMOS 习惯把 LED 正极接 74LS04 输出、负极接地（拉电流接法），因 IOH 仅 -0.4mA 导致灯光如萤火虫，误以为芯片坏了！',
        'TTL 供电窗口很窄（4.75V~5.25V），若误调至 6V 供电易永久损毁，而电源偏低会导致高电平门槛失真。',
        '混插 74LS 推 74HC 忘了加上拉电阻，在实验室经常出现“手靠近就正常、一拿开就丢脉冲”的灵异故障。'
      ]
    },

    {
      id: '74HC20',
      category: 'gates',
      model: '74HC20N',
      silkscreen: 'SN74HC20N',
      subtitle: 'DUAL 4-INPUT NAND GATE',
      cnName: '双 4 输入与非门',
      pkg: 'DIP-14',
      tech: 'CMOS',
      scene: '配 74HC138 合并最多 4 个最小项，或给 74HC161/191 做 4 位状态反馈译码清零/置数。',
      protoReady: true,
      hasGateOverlay: true,
      topPins: [
        { pin: 14, name: 'VCC', role: 'vcc' },
        { pin: 13, name: '2D',  role: 'in' }, { pin: 12, name: '2C', role: 'in' },
        { pin: 11, name: 'NC',  role: 'nc' }, { pin: 10, name: '2B', role: 'in' },
        { pin: 9,  name: '2A',  role: 'in' }, { pin: 8,  name: '2Y', role: 'out' }
      ],
      botPins: [
        { pin: 1, name: '1A',  role: 'in' }, { pin: 2, name: '1B', role: 'in' },
        { pin: 3, name: 'NC',  role: 'nc' }, { pin: 4, name: '1C', role: 'in' },
        { pin: 5, name: '1D',  role: 'in' }, { pin: 6, name: '1Y', role: 'out' },
        { pin: 7, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '双四入，3 脚 11 脚是空脚（NC）；1、2、4、5 进 6 出，9、10、12、13 进 8 出！',
      pinGroups: [
        { group: '电源与空脚', pins: '14 = VCC，7 = GND，3、11 = NC', note: '3 脚与 11 脚内部无电气连接，布线直接跳过' },
        { group: '下排门 1', pins: '1(1A)、2(1B)、4(1C)、5(1D) → 6(1Y)', note: '跨过 3 脚 NC，四入一出' },
        { group: '上排门 2', pins: '9(2A)、10(2B)、12(2C)、13(2D) → 8(2Y)', note: '跨过 11 脚 NC，右端 8 脚为输出' }
      ],
      truthSplit: 4,
      truthHeaders: ['nA', 'nB', 'nC', 'nD', 'nY = <span class="ov">A·B·C·D</span>', '逻辑说明'],
      truthRows: [
        ['0', '×', '×', '×', '1', 'nA = 0：有 0 出 1'],
        ['×', '0', '×', '×', '1', 'nB = 0：有 0 出 1'],
        ['×', '×', '0', '×', '1', 'nC = 0：有 0 出 1'],
        ['×', '×', '×', '0', '1', 'nD = 0：有 0 出 1'],
        ['1', '1', '1', '1', '0', '四路全 1 才输出低电平 0']
      ],
      tricks: [
        '配 74HC138 免化简搭组合逻辑：把 138 的 2~4 个低有效输出 <span class="ov">Ym</span> 直接接入 74HC20，由德摩根律直接还原正逻辑最小项之和（最多 4 项，多余脚接 VCC）。',
        '给 74HC161/191 做反馈改进制：把目标状态中为 1 的输出位接入 74HC20（多余输入脚拉高），译出低电平直连 <span class="ov">LOAD</span> 或 <span class="ov">CLR</span>。',
        '降维当 2/3 输入与非门使用：将同一在用门剩余的输入脚接 VCC 或与有效输入并接，逻辑立即退化为 2/3 输入与非。'
      ],
      pitfalls: [
        '在用门的多余输入脚误接 GND，会触发“有 0 出 1”导致该门输出永久锁死为 1——在用门闲置脚必须接 VCC（或并接有效信号）！',
        '习惯性顺着 1、2、3、4 脚连线，把 3 脚或 11 脚（NC 空脚）当成了输入端，导致少了一路反馈条件却死活查不出。',
        '若只用到其中 1 个 4 输入门，另一半完全闲置的门（如门 2 的 9/10/12/13 脚）须全部接 GND 或 VCC 防 CMOS 悬空干扰。'
      ]
    },

    {
      id: '74HC86',
      category: 'gates',
      model: '74HC86',
      silkscreen: 'SN74HC86N',
      subtitle: 'QUAD 2-INPUT XOR GATE',
      cnName: '四 2 输入异或门',
      pkg: 'DIP-14',
      tech: 'CMOS',
      scene: '半加器/全加器本位和、可控反相器（变脸开关）、奇偶校验及 LFSR 反馈门。',
      protoReady: true,
      hasGateOverlay: true,
      compareKey: '00-vs-86',
      topPins: [
        { pin: 14, name: 'VCC', role: 'vcc' },
        { pin: 13, name: '4B',  role: 'in',  gate: 4, side: 'b' },
        { pin: 12, name: '4A',  role: 'in',  gate: 4, side: 'a' },
        { pin: 11, name: '4Y',  role: 'out', gate: 4 },
        { pin: 10, name: '3B',  role: 'in',  gate: 3, side: 'b' },
        { pin: 9,  name: '3A',  role: 'in',  gate: 3, side: 'a' },
        { pin: 8,  name: '3Y',  role: 'out', gate: 3 }
      ],
      botPins: [
        { pin: 1, name: '1A',  role: 'in',  gate: 1, side: 'a' },
        { pin: 2, name: '1B',  role: 'in',  gate: 1, side: 'b' },
        { pin: 3, name: '1Y',  role: 'out', gate: 1 },
        { pin: 4, name: '2A',  role: 'in',  gate: 2, side: 'a' },
        { pin: 5, name: '2B',  role: 'in',  gate: 2, side: 'b' },
        { pin: 6, name: '2Y',  role: 'out', gate: 2 },
        { pin: 7, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '引脚跟 74HC00 一模一样（两入一出）；相异出 1 相同出 0，B 脚 0 直通、1 变反！',
      pinGroups: [
        { group: '电源供电', pins: '14 = VCC (+5V)，7 = GND (0V)', note: 'DIP-14 对角供电，2.0V~6.0V' },
        { group: '下排门 1 / 门 2', pins: '(1,2 → 3) 、 (4,5 → 6)', note: '与 74HC00 完全同脚位：nA、nB 入，nY 出' },
        { group: '上排门 4 / 门 3', pins: '(13,12 → 11) 、 (10,9 → 8)', note: '四路独立异或门，Y = A ⊕ B' }
      ],
      truthSplit: 2,
      truthHeaders: ['nA', 'nB', 'nY = nA ⊕ nB', '可控变脸视角（nB 作控制脚）'],
      truthRows: [
        ['0', '0', '0', 'nB = 0：Y = A（直通缓冲）'],
        ['1', '0', '1', 'nB = 0：Y = A（原样输出）'],
        ['0', '1', '1', 'nB = 1：Y = <span class="ov">A</span>（反相输出）'],
        ['1', '1', '0', 'nB = 1：Y = <span class="ov">A</span>（可控反相器）']
      ],
      tricks: [
        '可控反相器（极性开关）：nB = 0 时原样缓冲，nB = 1 时翻为反相器，常用于一键翻转时钟/信号极性或搭加减法器的补码求反级。',
        '算术与校验主力：半加器本位和直接 S = A ⊕ B，多级串联即成奇偶校验生成/检测器（1 的个数为奇数输出 1）。',
        'LFSR 伪随机码反馈门：配合 74HC194 移位寄存器构成线性反馈移位寄存器（如 QC ⊕ QD 反馈至 SR），生成 m 序列伪随机信号。'
      ],
      pitfalls: [
        '严禁把异或门输出直接接进触发器或计数器的 CLK 脚！两路输入到达时间差几 ns 就会产生窄脉冲毛刺，引发误触发和乱计数。',
        '与 74HC00 引脚排布 100% 重合，极易插混；通电调试前务必先确认封装丝印为 86。',
        '闲置异或门的输入脚同样不可悬空，务必接 GND 或 VCC 稳定工作点。'
      ]
    },

    // ---------- 02 中规模组合与显示 (4) ----------
    {
      id: '74HC138',
      category: 'msi',
      model: '74HC138',
      silkscreen: 'SN74HC138N',
      subtitle: '3-TO-8 LINE DECODER',
      cnName: '3-8 线译码器',
      pkg: 'DIP-16',
      tech: 'CMOS',
      scene: '地址片选、配 74HC20 免化简实现任意 3 变量组合逻辑，两片可无门级联 4-16 译码。',
      protoReady: true,
      hasGateOverlay: false,
      compareKey: '138-vs-153',
      topPins: [
        { pin: 16, name: 'VCC', role: 'vcc' },
        { pin: 15, name: 'Y0', over: 'all', role: 'out' }, { pin: 14, name: 'Y1', over: 'all', role: 'out' },
        { pin: 13, name: 'Y2', over: 'all', role: 'out' }, { pin: 12, name: 'Y3', over: 'all', role: 'out' },
        { pin: 11, name: 'Y4', over: 'all', role: 'out' }, { pin: 10, name: 'Y5', over: 'all', role: 'out' },
        { pin: 9,  name: 'Y6', over: 'all', role: 'out' }
      ],
      botPins: [
        { pin: 1, name: 'A0', role: 'in' }, { pin: 2, name: 'A1', role: 'in' }, { pin: 3, name: 'A2', role: 'in' },
        { pin: 4, name: 'G2A', over: 'all', role: 'ctrl' }, { pin: 5, name: 'G2B', over: 'all', role: 'ctrl' },
        { pin: 6, name: 'G1', role: 'ctrl' }, { pin: 7, name: 'Y7', over: 'all', role: 'out' },
        { pin: 8, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '左下 1~3 地址 A0~A2，456 三把锁须 0-0-1 开门；7 脚是 <span class="ov">Y7</span> 别当 GND，上排 15→9 顺排 <span class="ov">Y0</span>~<span class="ov">Y6</span>！',
      pinGroups: [
        { group: '电源供电', pins: '16 = VCC，8 = GND', note: '警惕：7 脚是输出 <span class="ov">Y7</span>，8 脚才是 GND！' },
        { group: '3 位地址输入', pins: '1 = A0 (2⁰)，2 = A1 (2¹)，3 = A2 (2²)', note: 'A2A1A0 按二进制权重选中 0~7 号输出' },
        { group: '三使能片选锁', pins: '4 = <span class="ov">G2A</span>，5 = <span class="ov">G2B</span>，6 = G1', note: 'Philips 称 <span class="ov">E1</span>/<span class="ov">E2</span>/E3；必须 0-0-1 才工作' },
        { group: '8 路低有效输出', pins: '15~9 = <span class="ov">Y0</span>~<span class="ov">Y6</span>，7 = <span class="ov">Y7</span>', note: '选中那路输出低电平 0，其余 7 路全为 1' }
      ],
      truthSplit: 6,
      truthHeaders: ['G1(6)', '<span class="ov">G2A</span>(4)', '<span class="ov">G2B</span>(5)', 'A2(3)', 'A1(2)', 'A0(1)', '<span class="ov">Y0</span>(15)', '<span class="ov">Y1</span>(14)', '<span class="ov">Y2</span>(13)', '<span class="ov">Y3</span>(12)', '<span class="ov">Y4</span>(11)', '<span class="ov">Y5</span>(10)', '<span class="ov">Y6</span>(9)', '<span class="ov">Y7</span>(7)'],
      truthRows: [
        ['0', '×', '×', '×', '×', '×', '1', '1', '1', '1', '1', '1', '1', '1'],
        ['×', '1', '×', '×', '×', '×', '1', '1', '1', '1', '1', '1', '1', '1'],
        ['×', '×', '1', '×', '×', '×', '1', '1', '1', '1', '1', '1', '1', '1'],
        ['1', '0', '0', '0', '0', '0', '<span class="bit-hit">0</span>', '1', '1', '1', '1', '1', '1', '1'],
        ['1', '0', '0', '0', '0', '1', '1', '<span class="bit-hit">0</span>', '1', '1', '1', '1', '1', '1'],
        ['1', '0', '0', '0', '1', '0', '1', '1', '<span class="bit-hit">0</span>', '1', '1', '1', '1', '1'],
        ['1', '0', '0', '0', '1', '1', '1', '1', '1', '<span class="bit-hit">0</span>', '1', '1', '1', '1'],
        ['1', '0', '0', '1', '0', '0', '1', '1', '1', '1', '<span class="bit-hit">0</span>', '1', '1', '1'],
        ['1', '0', '0', '1', '0', '1', '1', '1', '1', '1', '1', '<span class="bit-hit">0</span>', '1', '1'],
        ['1', '0', '0', '1', '1', '0', '1', '1', '1', '1', '1', '1', '<span class="bit-hit">0</span>', '1'],
        ['1', '0', '0', '1', '1', '1', '1', '1', '1', '1', '1', '1', '1', '<span class="bit-hit">0</span>']
      ],
      truthPresets: [
        { g1: 0, g2a: 0, g2b: 0, a2: 0, a1: 0, a0: 0 },
        { g1: 1, g2a: 1, g2b: 0, a2: 0, a1: 0, a0: 0 },
        { g1: 1, g2a: 0, g2b: 1, a2: 0, a1: 0, a0: 0 },
        { g1: 1, g2a: 0, g2b: 0, a2: 0, a1: 0, a0: 0 },
        { g1: 1, g2a: 0, g2b: 0, a2: 0, a1: 0, a0: 1 },
        { g1: 1, g2a: 0, g2b: 0, a2: 0, a1: 1, a0: 0 },
        { g1: 1, g2a: 0, g2b: 0, a2: 0, a1: 1, a0: 1 },
        { g1: 1, g2a: 0, g2b: 0, a2: 1, a1: 0, a0: 0 },
        { g1: 1, g2a: 0, g2b: 0, a2: 1, a1: 0, a0: 1 },
        { g1: 1, g2a: 0, g2b: 0, a2: 1, a1: 1, a0: 0 },
        { g1: 1, g2a: 0, g2b: 0, a2: 1, a1: 1, a0: 1 }
      ],
      tricks: [
        '配 74HC20 免化简实现任意 3 变量函数：因 <span class="ov">Yi</span> = <span class="ov">mi</span>，将真值表为 1 的最小项对应脚接入与非门（德摩根律），零卡诺图直接出正逻辑结果。',
        '降维变 2-4 译码器 / 数据分配器：将 A2(3脚) 接 GND 即得 2-4 译码（<span class="ov">Y0</span>~<span class="ov">Y3</span>）；若把串行数据送入 <span class="ov">G2A</span>，则按地址把数据分配到指定通道。',
        '两片零门电路级联 4-16 译码器：最高位 A3 同时接高位片 G1(6) 与低位片 <span class="ov">G2A</span>(4)，无需外接反相器即成 16 路译码。'
      ],
      pitfalls: [
        'DIP-16 右下角 8 脚才是 GND，7 脚是输出 <span class="ov">Y7</span>！把 DIP-14 的习惯带过来误将 7 脚接地，一旦选中 111 会直接短路 <span class="ov">Y7</span>。',
        '三路使能必须严格满足 4(<span class="ov">G2A</span>)=0、5(<span class="ov">G2B</span>)=0、6(G1)=1（0-0-1）；只要漏接或接反一脚，8 个输出就死锁全 1。',
        '输出为低电平有效（选中出 0），直接观察 LED 应采用灌电流接法（低电平亮），切勿误判高电平才是选中。'
      ]
    },

    {
      id: '74HC153',
      category: 'msi',
      model: '74HC153',
      silkscreen: 'SN74HC153N',
      subtitle: 'DUAL 4-TO-1 MULTIPLEXER',
      cnName: '双 4 选 1 数据选择器',
      pkg: 'DIP-16',
      tech: 'CMOS',
      scene: '多路数据切换、单片即可实现 1 位全加器（本位和+进位），双路拼接可变 8 选 1。',
      protoReady: true,
      hasGateOverlay: false,
      compareKey: '138-vs-153',
      topPins: [
        { pin: 16, name: 'VCC', role: 'vcc' },
        { pin: 15, name: '2G',  over: 'all', role: 'ctrl' }, { pin: 14, name: 'S0',  role: 'ctrl' },
        { pin: 13, name: '2C3', role: 'in' },                { pin: 12, name: '2C2', role: 'in' },
        { pin: 11, name: '2C1', role: 'in' },                { pin: 10, name: '2C0', role: 'in' },
        { pin: 9,  name: '2Y',  role: 'out' }
      ],
      botPins: [
        { pin: 1, name: '1G',  over: 'all', role: 'ctrl' }, { pin: 2, name: 'S1',  role: 'ctrl' },
        { pin: 3, name: '1C3', role: 'in' },                { pin: 4, name: '1C2', role: 'in' },
        { pin: 5, name: '1C1', role: 'in' },                { pin: 6, name: '1C0', role: 'in' },
        { pin: 7, name: '1Y',  role: 'out' },               { pin: 8, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '上下对称双道岔：左端 <span class="ov">1G</span>/<span class="ov">2G</span> 低使能，2 脚 S1（高位）14 脚 S0（低位）；数据 C3→C0 从左往右倒着排！',
      pinGroups: [
        { group: '电源与公共选择', pins: '16 = VCC，8 = GND，2 = S1 (MSB)，14 = S0 (LSB)', note: '两路共用 S1、S0；注意 S1 在下排、S0 在上排' },
        { group: '独立低有效使能', pins: '1 = <span class="ov">1G</span> (控下排)，15 = <span class="ov">2G</span> (控上排)', note: 'Philips 称 <span class="ov">1E</span>/<span class="ov">2E</span>；高电平时对应输出强制为 0' },
        { group: '下排通道 1 (MUX1)', pins: '3(1C3)、4(1C2)、5(1C1)、6(1C0) → 7(1Y)', note: 'Philips 称 1I3~1I0；从左往右按 3→0 倒序排列' },
        { group: '上排通道 2 (MUX2)', pins: '13(2C3)、12(2C2)、11(2C1)、10(2C0) → 9(2Y)', note: 'Philips 称 2I3~2I0；正逻辑输出不反相' }
      ],
      truthSplit: 3,
      truthHeaders: ['<span class="ov">nG</span> (1/15)', 'S1 (2)', 'S0 (14)', '选通数据端', '输出 nY (7/9)'],
      truthRows: [
        ['1', '×', '×', '通道关闭', '0（强制拉低）'],
        ['0', '0', '0', 'nC0 (6/10脚)', 'nY = nC0'],
        ['0', '0', '1', 'nC1 (5/11脚)', 'nY = nC1'],
        ['0', '1', '0', 'nC2 (4/12脚)', 'nY = nC2'],
        ['0', '1', '1', 'nC3 (3/13脚)', 'nY = nC3']
      ],
      truthPresets: [
        { g1: 1, g2: 1, s1: 0, s0: 0, c1: [1, 0, 1, 0], c2: [0, 1, 0, 1] },
        { g1: 0, g2: 0, s1: 0, s0: 0, c1: [1, 0, 1, 0], c2: [0, 1, 0, 1] },
        { g1: 0, g2: 0, s1: 0, s0: 1, c1: [1, 0, 1, 0], c2: [0, 1, 0, 1] },
        { g1: 0, g2: 0, s1: 1, s0: 0, c1: [1, 0, 1, 0], c2: [0, 1, 0, 1] },
        { g1: 0, g2: 0, s1: 1, s0: 1, c1: [1, 0, 1, 0], c2: [0, 1, 0, 1] }
      ],
      tricks: [
        '单片搭 1 位全加器（实验三经典）：A、B 接 S1、S0，MUX1 输出和 S（1C0=Ci, 1C1=<span class="ov">Ci</span>, 1C2=<span class="ov">Ci</span>, 1C3=Ci），MUX2 输出进位 Co（2C0=0, 2C1=Ci, 2C2=Ci, 2C3=1）。',
        '降维法实现任意 3 变量函数：两变量接 S1/S0，第三变量按 0、1、C、<span class="ov">C</span> 填入四个数据端，无需外接任何合并门电路。',
        '双路拼 8 选 1 数据选择器：第 3 位地址 S2 接 <span class="ov">1G</span> 并反相接 <span class="ov">2G</span>，再用一颗或门合并 1Y 与 2Y 即可（利用禁能时输出强制为 0）。'
      ],
      pitfalls: [
        '数据脚 3→0 逆序大坑：脚 3~6 与 13~10 从左往右依次是 C3、C2、C1、C0，而非 C0~C3！顺手按正序插线会让整个真值表完全倒置。',
        '地址高低位容易接反：下排 2 脚是高位 S1 (MSB)，上排 14 脚是低位 S0 (LSB)，接错会使通道 1 与通道 2 对调。',
        '使能脚 <span class="ov">1G</span>(1) 与 <span class="ov">2G</span>(15) 均为低电平有效，误接 VCC 会把输出强行压死在 0，与 74HC138 禁能出 1 恰好相反。'
      ]
    },

    {
      id: 'SN74LS48',
      category: 'msi',
      model: 'SN74LS48N',
      silkscreen: 'SN74LS48N',
      subtitle: 'BCD TO 7-SEG DECODER',
      cnName: 'BCD-七段译码驱动器',
      pkg: 'DIP-16',
      tech: 'TTL',
      scene: '将计数器 4 位 BCD 码翻译为 a~g 七段高电平，内置上拉电阻直驱 SM4205 共阴数码管。',
      protoReady: true,
      hasGateOverlay: false,
      compareKey: '48-vs-4205',
      topPins: [
        { pin: 16, name: 'VCC', role: 'vcc' },
        { pin: 15, name: 'f', role: 'out' }, { pin: 14, name: 'g', role: 'out' },
        { pin: 13, name: 'a', role: 'out' }, { pin: 12, name: 'b', role: 'out' },
        { pin: 11, name: 'c', role: 'out' }, { pin: 10, name: 'd', role: 'out' },
        { pin: 9,  name: 'e', role: 'out' }
      ],
      botPins: [
        { pin: 1, name: 'B', role: 'in' }, { pin: 2, name: 'C', role: 'in' },
        { pin: 3, name: 'LT', over: 'all', role: 'ctrl' }, { pin: 4, name: 'BI', over: 'all', role: 'ctrl' },
        { pin: 5, name: 'RBI', over: 'all', role: 'ctrl' }, { pin: 6, name: 'D', role: 'in' },
        { pin: 7, name: 'A', role: 'in' }, { pin: 8, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '下排乱序抓狂脚：7A、1B、2C、6D，中间 345 (<span class="ov">LT</span>/<span class="ov">BI</span>/<span class="ov">RBI</span>) 正常显示全拉高；上排 15f 14g，13~9 顺排 a~e！',
      pinGroups: [
        { group: '电源供电', pins: '16 = VCC (+5V)，8 = GND (0V)', note: 'TTL 芯片，供电 4.75V~5.25V' },
        { group: '乱序 BCD 输入', pins: '7 = A (2⁰)，1 = B (2¹)，2 = C (2²)，6 = D (2³)', note: '顺序严重打乱！务必逐脚对照 QA~QD 连线' },
        { group: '试灯 / 灭灯控制', pins: '3 = <span class="ov">LT</span>，4 = <span class="ov">BI</span>/<span class="ov">RBO</span>，5 = <span class="ov">RBI</span>', note: '正常显示 3、4、5 全接 VCC；<span class="ov">BI</span> 优先覆盖 <span class="ov">LT</span>' },
        { group: '七段高有效输出', pins: '13=a, 12=b, 11=c, 10=d, 9=e, 15=f, 14=g', note: '内置约 2kΩ 上拉电阻，直驱共阴极 SM4205' }
      ],
      truthSplit: 7,
      truthHeaders: ['<span class="ov">BI</span>(4)', '<span class="ov">LT</span>(3)', '<span class="ov">RBI</span>(5)', 'D(6)', 'C(2)', 'B(1)', 'A(7)', 'a(13)', 'b(12)', 'c(11)', 'd(10)', 'e(9)', 'f(15)', 'g(14)', '显示'],
      truthRows: [
        ['1', '1', '1', '0', '0', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '0'],
        ['1', '1', '×', '0', '0', '0', '1', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '0', '0', '0', '1'],
        ['1', '1', '×', '0', '0', '1', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '<span class="bit-on">1</span>', '2'],
        ['1', '1', '×', '0', '0', '1', '1', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '0', '<span class="bit-on">1</span>', '3'],
        ['1', '1', '×', '0', '1', '0', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '4'],
        ['1', '1', '×', '0', '1', '0', '1', '<span class="bit-on">1</span>', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '5'],
        ['1', '1', '×', '0', '1', '1', '0', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '6 (无顶横a)'],
        ['1', '1', '×', '0', '1', '1', '1', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '0', '0', '0', '7'],
        ['1', '1', '×', '1', '0', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '8'],
        ['1', '1', '×', '1', '0', '0', '1', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '9 (无底横d)'],
        ['1', '1', '×', '1', '0', '1', '0', '0', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '<span class="bit-on">1</span>', '10 (特殊符)'],
        ['1', '1', '×', '1', '0', '1', '1', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '0', '0', '<span class="bit-on">1</span>', '11 (特殊符)'],
        ['1', '1', '×', '1', '1', '0', '0', '0', '<span class="bit-on">1</span>', '0', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '12 (特殊符)'],
        ['1', '1', '×', '1', '1', '0', '1', '<span class="bit-on">1</span>', '0', '0', '<span class="bit-on">1</span>', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '13 (特殊符)'],
        ['1', '1', '×', '1', '1', '1', '0', '0', '0', '0', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '14 (特殊符)'],
        ['1', '1', '×', '1', '1', '1', '1', '0', '0', '0', '0', '0', '0', '0', '15 (全灭)'],
        ['1', '1', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '灭零 (消前导零)'],
        ['1', '0', '×', '×', '×', '×', '×', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '<span class="bit-on">1</span>', '试灯 “8”'],
        ['0', '×', '×', '×', '×', '×', '×', '0', '0', '0', '0', '0', '0', '0', '强制灭灯']
      ],
      truthPresets: [
        { bi: 1, lt: 1, rbi: 1, d: 0, c: 0, b: 0, a: 0 },
        { bi: 1, lt: 1, rbi: 1, d: 0, c: 0, b: 0, a: 1 },
        { bi: 1, lt: 1, rbi: 1, d: 0, c: 0, b: 1, a: 0 },
        { bi: 1, lt: 1, rbi: 1, d: 0, c: 0, b: 1, a: 1 },
        { bi: 1, lt: 1, rbi: 1, d: 0, c: 1, b: 0, a: 0 },
        { bi: 1, lt: 1, rbi: 1, d: 0, c: 1, b: 0, a: 1 },
        { bi: 1, lt: 1, rbi: 1, d: 0, c: 1, b: 1, a: 0 },
        { bi: 1, lt: 1, rbi: 1, d: 0, c: 1, b: 1, a: 1 },
        { bi: 1, lt: 1, rbi: 1, d: 1, c: 0, b: 0, a: 0 },
        { bi: 1, lt: 1, rbi: 1, d: 1, c: 0, b: 0, a: 1 },
        { bi: 1, lt: 1, rbi: 1, d: 1, c: 0, b: 1, a: 0 },
        { bi: 1, lt: 1, rbi: 1, d: 1, c: 0, b: 1, a: 1 },
        { bi: 1, lt: 1, rbi: 1, d: 1, c: 1, b: 0, a: 0 },
        { bi: 1, lt: 1, rbi: 1, d: 1, c: 1, b: 0, a: 1 },
        { bi: 1, lt: 1, rbi: 1, d: 1, c: 1, b: 1, a: 0 },
        { bi: 1, lt: 1, rbi: 1, d: 1, c: 1, b: 1, a: 1 },
        { bi: 1, lt: 1, rbi: 0, d: 0, c: 0, b: 0, a: 0 },
        { bi: 1, lt: 0, rbi: 1, d: 0, c: 0, b: 0, a: 0 },
        { bi: 0, lt: 1, rbi: 1, d: 1, c: 0, b: 0, a: 0 }
      ],
      tricks: [
        '一秒排查接线法：连好数码管后先把 <span class="ov">LT</span>(3脚) 轻触 GND，立刻亮出完整 “8” 说明 7 根段线与共阴接地全部正确。',
        '直驱 SM4205 免限流电阻：SN74LS48N 内部已集成约 2kΩ 上拉电阻，7 根段输出直连 SM4205 即可安全工作，大大简化面包板走线。',
        '多位数码管自动消前导零：高位 <span class="ov">RBI</span>(5脚) 接 GND，高位 <span class="ov">RBO</span>(4脚) 连至低位 <span class="ov">RBI</span>(5脚)，使 “08” 优雅显示为 “ 8”。'
      ],
      pitfalls: [
        'BCD 输入脚位完全乱序（7=A, 1=B, 2=C, 6=D），顺手按 1~4 插线会让计数器数字乱跳成怪符号！',
        '3(<span class="ov">LT</span>)、4(<span class="ov">BI</span>)、5(<span class="ov">RBI</span>) 任一脚误接地都会异常灭灯或常亮 8，其中 <span class="ov">BI</span> 接地优先级高于 <span class="ov">LT</span> 会让试灯都失效；正常显示请三脚全接 VCC。',
        'TI 原厂字形规定数字 6 没有顶横（a 灭）、数字 9 没有底横（d 灭），验收看到不要误以为段脚断线！'
      ]
    },

    {
      id: 'SM4205',
      category: 'msi',
      model: 'SM4205',
      silkscreen: 'SM4205 (CC)',
      subtitle: '7-SEGMENT DISPLAY (COMMON CATHODE)',
      cnName: '共阴极七段数码管',
      pkg: '10-PIN',
      tech: 'LED',
      scene: '配合 SN74LS48N 显示 0~9 十进制数字，中间 3/8 脚为公共阴极接 GND。',
      protoReady: true,
      hasGateOverlay: false,
      compareKey: '48-vs-4205',
      topPins: [
        { pin: 10, name: 'g', role: 'in' }, { pin: 9, name: 'f', role: 'in' },
        { pin: 8,  name: 'COM-', role: 'gnd' }, { pin: 7, name: 'a', role: 'in' }, { pin: 6, name: 'b', role: 'in' }
      ],
      botPins: [
        { pin: 1, name: 'e', role: 'in' }, { pin: 2, name: 'd', role: 'in' },
        { pin: 3, name: 'COM-', role: 'gnd' }, { pin: 4, name: 'c', role: 'in' }, { pin: 5, name: 'dp', role: 'in' }
      ],
      mnemonic: '小数点朝右下放正！上下正中间 3、8 脚是共阴极接 GND；下排左起 e d 地 c dp，上排右起 b a 地 f g！',
      pinGroups: [
        { group: '公共阴极 (COM-)', pins: '3 脚、8 脚 = COM- (接 GND)', note: '两脚内部已连通，接任一脚或双脚接地均可' },
        { group: '上排段脚 (10→6)', pins: '10=g，9=f，8=COM-，7=a，6=b', note: '小数点在右下放正时，左上角为 10 脚' },
        { group: '下排段脚 (1→5)', pins: '1=e，2=d，3=COM-，4=c，5=dp(小数点)', note: '左下角为 1 脚，右下角 5 脚为小数点' }
      ],
      truthSplit: 2,
      truthHeaders: ['COM- (3/8脚)', '段脚 (a~g, dp)', '对应 LED 段状态', '驱动说明'],
      truthRows: [
        ['接 GND (0V)', '高电平 (1)', '点亮（红光，VF ≈ 1.8~2.0V）', '每段电流 2~10mA 清晰不刺眼'],
        ['接 GND (0V)', '低电平 (0)', '熄灭', '正常关断状态'],
        ['悬空 / 接 VCC', '任意电平', '整管全黑（无回路）', '数码管不亮首查 3/8 脚是否稳接地']
      ],
      truthPresets: [
        { comGrounded: true, segs: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1, dp: 1 } },
        { comGrounded: true, segs: { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, g: 0, dp: 0 } },
        { comGrounded: false, segs: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1, dp: 0 } }
      ],
      tricks: [
        '上板定向口诀：永远保持小数点 dp 在右下角（5 脚），骑跨面包板中央凹槽插入，防止倒插 180° 导致段码全乱。',
        '与 SN74LS48N 直连映射：a(13→7)、b(12→6)、c(11→4)、d(10→2)、e(9→1)、f(15→9)、g(14→10)，因 LS48 内置上拉电阻可免外接限流电阻。',
        '快速测段好坏：3/8 脚接地，用 5V 串联一颗 470Ω 电阻逐脚轻触其余 8 脚，5 秒内即可查出暗段或断脚。'
      ],
      pitfalls: [
        '若改用 74HC 芯片或拔码开关直接驱动（不经 74LS48），必须在每一段脚分别串一颗 470Ω 限流电阻，严禁 5V 无电阻直怼烧段！',
        '切忌偷懒只在公共脚 COM-(3/8) 串一颗公用大电阻！否则显示 “1”（亮 2 段）过亮而显示 “8”（亮 7 段）暗淡无光。',
        '3 脚与 8 脚漏接 GND 或插偏一列，是整个数码管漆黑一片的最常见原因。'
      ]
    },

    // ---------- 03 触发器与时序主力 (4) ----------
    {
      id: '74HC74',
      category: 'seq',
      model: '74HC74N',
      silkscreen: 'SN74HC74N',
      subtitle: 'DUAL D-TYPE FLIP-FLOP',
      cnName: '双 D 触发器（上升沿）',
      pkg: 'DIP-14',
      tech: 'CMOS',
      scene: '单比特同步锁存、二分频/四分频电路（Q反接回D）、边沿同步整形与状态机单元。',
      protoReady: true,
      hasGateOverlay: false,
      topPins: [
        { pin: 14, name: 'VCC', role: 'vcc' },
        { pin: 13, name: '2CLR', over: 'all', role: 'ctrl' }, { pin: 12, name: '2D',   role: 'in' },
        { pin: 11, name: '2CLK', role: 'clk' },               { pin: 10, name: '2PRE', over: 'all', role: 'ctrl' },
        { pin: 9,  name: '2Q',   role: 'out' },               { pin: 8,  name: '2Q',   over: 'all', role: 'out' }
      ],
      botPins: [
        { pin: 1, name: '1CLR', over: 'all', role: 'ctrl' }, { pin: 2, name: '1D',   role: 'in' },
        { pin: 3, name: '1CLK', role: 'clk' },               { pin: 4, name: '1PRE', over: 'all', role: 'ctrl' },
        { pin: 5, name: '1Q',   role: 'out' },               { pin: 6, name: '1Q',   over: 'all', role: 'out' },
        { pin: 7, name: 'GND',  role: 'gnd' }
      ],
      mnemonic: '上下两排同序从左往右：清(<span class="ov">CLR</span>)—数(D)—钟(CLK)—置(<span class="ov">PRE</span>)—Q—<span class="ov">Q</span>；正常触发清置全拉高！',
      pinGroups: [
        { group: '电源供电', pins: '14 = VCC (+5V)，7 = GND (0V)', note: 'DIP-14 对角供电，2.0V~6.0V' },
        { group: '下排触发器 FF1', pins: '1=<span class="ov">1CLR</span>, 2=1D, 3=1CLK(↑), 4=<span class="ov">1PRE</span>, 5=1Q, 6=<span class="ov">1Q</span>', note: 'Philips 称 <span class="ov">1RD</span> / 1D / 1CP / <span class="ov">1SD</span>' },
        { group: '上排触发器 FF2', pins: '13=<span class="ov">2CLR</span>, 12=2D, 11=2CLK(↑), 10=<span class="ov">2PRE</span>, 9=2Q, 8=<span class="ov">2Q</span>', note: '与下排从左到右完全同序，并非逆时针倒排' }
      ],
      truthSplit: 4,
      truthHeaders: ['<span class="ov">PRE</span>(4/10)', '<span class="ov">CLR</span>(1/13)', 'CLK(3/11)', 'D(2/12)', 'Q(5/9)', '<span class="ov">Q</span>(6/8)', '工作动作'],
      truthRows: [
        ['0', '1', '×', '×', '1', '0', '异步置 1（立刻生效，无视时钟）'],
        ['1', '0', '×', '×', '0', '1', '异步清 0（立刻生效，无视时钟）'],
        ['0', '0', '×', '×', '1', '1', '非法冲突态（同时撤除后状态不定）'],
        ['1', '1', '↑', '0', '0', '1', '上升沿采样锁存：Q* = 0'],
        ['1', '1', '↑', '1', '1', '0', '上升沿采样锁存：Q* = 1'],
        ['1', '1', '0 / 1 / ↓', '×', 'Q', '<span class="ov">Q</span>', '保持原状态不变']
      ],
      truthPresets: [
        { div2: false, pre1: 0, clr1: 1, d1: 0 },
        { div2: false, pre1: 1, clr1: 0, d1: 1 },
        { div2: false, pre1: 0, clr1: 0, d1: 0 },
        { div2: false, pre1: 1, clr1: 1, d1: 0, pulseClk1: true },
        { div2: false, pre1: 1, clr1: 1, d1: 1, pulseClk1: true },
        { div2: false, pre1: 1, clr1: 1, d1: 0, pulseClk1: false }
      ],
      tricks: [
        '一根线搭标准二分频（T\' 触发器）：把 <span class="ov">1Q</span>(6脚) 直接连回 1D(2脚)，每来一个 1CLK ↑ 翻转一次，得到严格 50% 占空比的 f/2 方波。',
        '单片级联四分频与 2.5 分频单元：两路均接成二分频，用 1Q(5脚) 或 <span class="ov">1Q</span>(6脚) 驱动 2CLK(11脚) 即得四分频；结合门电路还可构建非整数分频（如 2.5 分频）。',
        '跨时钟域打拍同步：将按键或异步控制信号经两级 D 触发器同步采样，可有效消除亚稳态与竞争毛刺。'
      ],
      pitfalls: [
        '漏拉高 <span class="ov">CLR</span>(1/13) 或 <span class="ov">PRE</span>(4/10)：二者均为异步低电平有效，一旦接地或悬空，无论给多少个 CLK ↑ 输出都锁死不动！',
        '机械开关直连 CLK 脚：开关弹跳会产生一串纳秒级毛刺沿，让二分频电路一次按键乱翻好几下，务必先经 RS 消抖或信号源给方波。',
        '上排引脚同样从左向右排（13=<span class="ov">2CLR</span> → 8=<span class="ov">2Q</span>），千万别按 DIP 逆时针惯性把 8 脚当成 <span class="ov">2CLR</span>！'
      ]
    },

    {
      id: '74HC161',
      category: 'seq',
      model: '74HC161',
      silkscreen: 'SN74HC161N',
      subtitle: '4-BIT SYNC BINARY COUNTER',
      cnName: '4 位同步二进制计数器',
      pkg: 'DIP-16',
      tech: 'CMOS',
      scene: '实验六/七核心主力：异步清零 + 同步置数，级联改 10/12/24/60 进制数字钟。',
      protoReady: true,
      hasGateOverlay: false,
      compareKey: '161-vs-191',
      topPins: [
        { pin: 16, name: 'VCC',  role: 'vcc' },
        { pin: 15, name: 'RCO',  role: 'rco' },
        { pin: 14, name: 'QA',   role: 'q', bit: 0 },
        { pin: 13, name: 'QB',   role: 'q', bit: 1 },
        { pin: 12, name: 'QC',   role: 'q', bit: 2 },
        { pin: 11, name: 'QD',   role: 'q', bit: 3 },
        { pin: 10, name: 'ENT',  role: 'ent' },
        { pin: 9,  name: 'LOAD', over: 'all', role: 'load' }
      ],
      botPins: [
        { pin: 1, name: 'CLR', role: 'clr', over: 'all' },
        { pin: 2, name: 'CLK', role: 'clk' },
        { pin: 3, name: 'A',   role: 'd', bit: 0 },
        { pin: 4, name: 'B',   role: 'd', bit: 1 },
        { pin: 5, name: 'C',   role: 'd', bit: 2 },
        { pin: 6, name: 'D',   role: 'd', bit: 3 },
        { pin: 7, name: 'ENP', role: 'enp' },
        { pin: 8, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '一清二钟三六 ABCD，十四十一正对 Q；七十双使九置数，正常计数全拉高（1、7、9、10 全接电）！',
      pinGroups: [
        { group: '电源与时钟', pins: '16 = VCC，8 = GND，2 = CLK (上升沿 ↑)', note: 'Philips 手册称 CP' },
        { group: '异步清零 / 同步置数', pins: '1 = <span class="ov">CLR</span> (异步)，9 = <span class="ov">LOAD</span> (同步)', note: '手册对应 <span class="ov">MR</span> / <span class="ov">PE</span>；均低电平有效' },
        { group: '计数使能与进位', pins: '7 = ENP，10 = ENT (高有效)，15 = RCO (高有效进位)', note: '手册对应 CEP / CET / TC；RCO = QD·QC·QB·QA·ENT' },
        { group: '并行预置与输出', pins: 'A~D (3~6) 面对面正对 QA~QD (14~11)', note: 'A/QA 为最低位 2⁰，D/QD 为最高位 2³' }
      ],
      truthSplit: 5,
      truthHeaders: ['<span class="ov">CLR</span>(1)', '<span class="ov">LOAD</span>(9)', 'ENP(7)', 'ENT(10)', 'CLK(2)', '工作动作'],
      truthRows: [
        ['0', '×', '×', '×', '×', '异步清零：立刻归 0000（不等时钟）'],
        ['1', '0', '×', '×', '↑', '同步置数：时钟上升沿装入 DCBA'],
        ['1', '1', '1', '1', '↑', '同步加计数：Q = Q + 1（0→15）'],
        ['1', '1', '0', '×', '×', '保持不变（RCO 仍由 ENT 门控）'],
        ['1', '1', '×', '0', '×', '保持不变，且强制 RCO = 0']
      ],
      truthPresets: [
        { mod10: false, q: 9, clr: 0, load: 1, enp: 1, ent: 1 },
        { mod10: false, clr: 1, load: 0, enp: 1, ent: 1, d: [1, 0, 1, 0], pulseClk: true },
        { mod10: false, clr: 1, load: 1, enp: 1, ent: 1, pulseClk: true },
        { mod10: false, clr: 1, load: 1, enp: 0, ent: 1 },
        { mod10: false, clr: 1, load: 1, enp: 1, ent: 0 }
      ],
      tricks: [
        '反馈同步置数改 N 进制（推荐无毛刺）：译码末态 N-1（如 10 进制译 9 = 1001₂）接 <span class="ov">LOAD</span>(9脚)，A~D 置 0000；做 1~12 小时计数则译 12(1100₂) 置 0001。',
        '反馈异步清零改 N 进制：译码越界态 N（如 10 进制译 10 = 1010₂）接 <span class="ov">CLR</span>(1脚)，无需接 A~D，但存在十几 ns 过渡毛刺。',
        '两片同步级联：两片 CLK 并联同钟，低位 RCO(15脚) 接高位 ENP(7脚) 与 ENT(10脚)；60 进制可由低位 10 进制进位使能高位 6 进制。'
      ],
      pitfalls: [
        '用同步置数 <span class="ov">LOAD</span> 却错译成 N 而非 N-1，会导致多跑一拍（10 进制变 11 进制）。',
        'ENP(7) 或 ENT(10) 漏拉高，给再多时钟脉冲计数也纹丝不动；<span class="ov">CLR</span>(1) 或 <span class="ov">LOAD</span>(9) 悬空同样会锁死。',
        '多片级联误把低位 RCO 直接捅进高位 CLK 会变成异步纹波进位，不仅产生竞争毛刺，还会在 Q=15 刚到来时提前错拍进位！'
      ]
    },

    {
      id: '74HC191',
      category: 'seq',
      model: '74HC191N',
      silkscreen: 'SN74HC191N',
      subtitle: '4-BIT SYNC UP/DOWN COUNTER',
      cnName: '4 位同步可逆计数器',
      pkg: 'DIP-16',
      tech: 'CMOS',
      scene: '支持加/减双向倒计时（D/U 控制方向），低有效使能 CTEN，异步置数 LOAD。',
      protoReady: true,
      hasGateOverlay: false,
      compareKey: '161-vs-191',
      topPins: [
        { pin: 16, name: 'VCC',  role: 'vcc' },
        { pin: 15, name: 'A',    role: 'in' },
        { pin: 14, name: 'CLK',  role: 'clk' },
        { pin: 13, name: 'RCO',  over: 'all', role: 'out' },
        { pin: 12, name: 'M/M',  role: 'out' },
        { pin: 11, name: 'LOAD', over: 'all', role: 'ctrl' },
        { pin: 10, name: 'C',    role: 'in' },
        { pin: 9,  name: 'D',    role: 'in' }
      ],
      botPins: [
        { pin: 1, name: 'B',    role: 'in' },
        { pin: 2, name: 'QB',   role: 'out' },
        { pin: 3, name: 'QA',   role: 'out' },
        { pin: 4, name: 'CTEN', over: 'all', role: 'ctrl' },
        { pin: 5, name: 'D/U',  over: 'u',   role: 'ctrl' },
        { pin: 6, name: 'QC',   role: 'out' },
        { pin: 7, name: 'QD',   role: 'out' },
        { pin: 8, name: 'GND',  role: 'gnd' }
      ],
      mnemonic: '无清零脚！4 脚 <span class="ov">CTEN</span> 接地才数，5 脚 D/<span class="ov">U</span> 零加一减；11 脚 <span class="ov">LOAD</span> 异步立置，14 脚上排接时钟！',
      pinGroups: [
        { group: '电源与时钟', pins: '16 = VCC，8 = GND，14 = CLK (上升沿 ↑)', note: '时钟在上排 14 脚！Philips 手册称 CP' },
        { group: '使能 / 方向 / 置数', pins: '4 = <span class="ov">CTEN</span> (低有效)，5 = D/<span class="ov">U</span> (0加/1减)，11 = <span class="ov">LOAD</span> (异步)', note: 'Philips 称 <span class="ov">CE</span> / <span class="ov">U</span>/D / <span class="ov">PL</span>；全片无 CLR 脚！' },
        { group: '并行预置输入', pins: '15=A(2⁰)，1=B(2¹)，10=C(2²)，9=D(2³)', note: 'Philips 称 D0~D3；注意引脚分散在上下两排' },
        { group: '计数输出与进位', pins: '3=QA, 2=QB, 6=QC, 7=QD；12=M/M，13=<span class="ov">RCO</span>', note: 'M/M (TC) 高有效；<span class="ov">RCO</span> (<span class="ov">RC</span>) 为低有效进借位脉冲' }
      ],
      truthSplit: 4,
      truthHeaders: ['<span class="ov">LOAD</span>(11)', '<span class="ov">CTEN</span>(4)', 'D/<span class="ov">U</span>(5)', 'CLK(14)', '工作动作'],
      truthRows: [
        ['0', '×', '×', '×', '异步置数：立刻装入 DCBA（不等时钟）'],
        ['1', '1', '×', '×', '禁止计数：输出保持不变'],
        ['1', '0', '0', '↑', '同步加计数：0 → 15（Q=15 时 M/M=1）'],
        ['1', '0', '1', '↑', '同步减计数：15 → 0（Q=0 时 M/M=1）']
      ],
      truthPresets: [
        { down9: false, load: 0, cten: 0, du: 0, d: [1, 0, 1, 0] },
        { down9: false, load: 1, cten: 1, du: 0 },
        { down9: false, load: 1, cten: 0, du: 0, pulseClk: true },
        { down9: false, load: 1, cten: 0, du: 1, pulseClk: true }
      ],
      tricks: [
        '改 N 进制必须按「异步置数」译越界态：加计数改 10 进制译 N=10(1010₂) 置 0000；9→0 倒计时译越界态 15(1111₂) 接 <span class="ov">LOAD</span>(11脚) 异步置入 9(1001₂)。',
        '同步级联多片可逆计数：两片同接 CLK 与 D/<span class="ov">U</span>，将低位 <span class="ov">RCO</span>(13脚) 连至高位 <span class="ov">CTEN</span>(4脚)，自动完成双向进位与借位。',
        '无清零脚的清零技巧：把 A~D 全接 GND 后给 <span class="ov">LOAD</span>(11脚) 一个低脉冲，即可等价实现异步清零。'
      ],
      pitfalls: [
        '与 74HC161 的三大反直觉陷阱：<span class="ov">CTEN</span>(4脚) 必须接地（0）才计数、<span class="ov">LOAD</span>(11脚) 是异步置数、且芯片没有 CLR 清零脚！',
        '切换加/减方向 D/<span class="ov">U</span>(5脚) 只能在 CLK = 1 或 <span class="ov">CTEN</span> = 1 时进行，否则可能在 M/M 与 <span class="ov">RCO</span> 上激出虚假毛刺导致级联误计数。',
        '预置脚 A(15)/B(1)/C(10)/D(9) 与输出脚 QA(3)/QB(2)/QC(6)/QD(7) 呈乱序交错分布，接线前务必逐脚核号。'
      ]
    },

    {
      id: '74HC194',
      category: 'seq',
      model: '74HC194N',
      silkscreen: 'SN74HC194N',
      subtitle: '4-BIT BIDIRECTIONAL SHIFT REG',
      cnName: '4 位双向通用移位寄存器',
      pkg: 'DIP-16',
      tech: 'CMOS',
      scene: '实验五四灯双向流水灯、串并转换、环形计数器与伪随机序列信号发生器主力。',
      protoReady: true,
      hasGateOverlay: false,
      topPins: [
        { pin: 16, name: 'VCC', role: 'vcc' },
        { pin: 15, name: 'QA',  role: 'out' }, { pin: 14, name: 'QB', role: 'out' },
        { pin: 13, name: 'QC',  role: 'out' }, { pin: 12, name: 'QD', role: 'out' },
        { pin: 11, name: 'CLK', role: 'clk' }, { pin: 10, name: 'S1', role: 'ctrl' }, { pin: 9, name: 'S0', role: 'ctrl' }
      ],
      botPins: [
        { pin: 1, name: 'CLR', over: 'all', role: 'ctrl' }, { pin: 2, name: 'SR', role: 'in' },
        { pin: 3, name: 'A',   role: 'in' },  { pin: 4, name: 'B', role: 'in' },
        { pin: 5, name: 'C',   role: 'in' },  { pin: 6, name: 'D', role: 'in' },
        { pin: 7, name: 'SL',  role: 'in' },  { pin: 8, name: 'GND', role: 'gnd' }
      ],
      mnemonic: '下排 1清 2右 3~6并置 7左，上排 15~12 顺出 QA~QD、11钟 10S1 9S0；S1S0 记口诀：00保、01右、10左、11置！',
      pinGroups: [
        { group: '电源与异步清零', pins: '16 = VCC，8 = GND，1 = <span class="ov">CLR</span> (异步低有效)', note: 'Philips 称 <span class="ov">MR</span>；正常移位务必接 VCC' },
        { group: '时钟与模式选择', pins: '11 = CLK (上升沿 ↑)，10 = S1，9 = S0', note: 'Philips 称 CP；S1S0 控 4 种同步工作模式' },
        { group: '串行 / 并行输入', pins: '2 = SR (右移入)，7 = SL (左移入)，3~6 = A~D', note: 'Philips 称 DSR / DSL / D0~D3' },
        { group: '4 位并行输出', pins: '15 = QA，14 = QB，13 = QC，12 = QD', note: 'Philips 称 Q0~Q3；右移 QA→QD，左移 QD→QA' }
      ],
      truthSplit: 4,
      truthHeaders: ['<span class="ov">CLR</span>(1)', 'S1(10)', 'S0(9)', 'CLK(11)', 'QA*', 'QB*', 'QC*', 'QD*', '工作模式'],
      truthRows: [
        ['0', '×', '×', '×', '0',  '0',  '0',  '0',  '异步清零（立刻归零）'],
        ['1', '0', '0', '×', 'QA', 'QB', 'QC', 'QD', '保持不变'],
        ['1', '0', '1', '↑', 'SR', 'QA', 'QB', 'QC', '同步右移 (A→D)'],
        ['1', '1', '0', '↑', 'QB', 'QC', 'QD', 'SL', '同步左移 (D→A)'],
        ['1', '1', '1', '↑', 'A',  'B',  'C',  'D',  '同步并行置数']
      ],
      truthPresets: [
        { ring: false, q: [1, 0, 1, 0], clr: 0, s1: 0, s0: 0 },
        { ring: false, clr: 1, s1: 0, s0: 0 },
        { ring: false, clr: 1, s1: 0, s0: 1, sr: 1, pulseClk: true },
        { ring: false, clr: 1, s1: 1, s0: 0, sl: 1, pulseClk: true },
        { ring: false, clr: 1, s1: 1, s0: 1, p: [1, 0, 1, 0], pulseClk: true }
      ],
      tricks: [
        '实验五四灯双向流水灯：先令 S1S0 = 11 并给 1 个 CLK ↑ 装入种子 1000，再切 01（QD→SR）实现右移循环、切 10（QA→SL）实现左移循环。',
        '自启动环形计数器（防全 0 死循环）：右移反馈改接 SR = <span class="ov">QA+QB+QC</span>（全 0 时自动向 QA 补 1），上电无需手动置入种子也能自启动跑出单灯流水。',
        '扭环形（约翰逊）8 进制计数：将 QD 经反相器取反接回 SR，单片即可产生 8 个无竞争冒险的对称流水状态（0000→1000→1100→1110→1111→0111→0011→0001）。'
      ],
      pitfalls: [
        '环形流水灯上电全灭不亮：简单把 QD 接回 SR 后，芯片上电或清零会死锁在 0000 全零态——必须先并行置入种子（如 1000）或设计自启动反馈电路！',
        '右移/左移编码别记反：S1S0 = 01 是右移（SR → QA → QB → QC → QD），S1S0 = 10 是左移（SL → QD → QC → QB → QA），且 10 脚是高位 S1、9 脚是低位 S0。',
        'S1S0 = 11 属于同步并行置数，必须打一个 CLK ↑ 上升沿才会把 A~D 装入输出；另外切勿忘记把 <span class="ov">CLR</span>(1脚) 接 VCC。'
      ]
    }
  ];

  // 兄弟芯片快速对比弹窗库
  const comparisons = {
    '161-vs-191': {
      title: '74HC161 vs 74HC191（两大计数器核心差异）',
      headers: ['对比维度', '74HC161（同步加计数）', '74HC191（同步可逆加/减）'],
      rows: [
        ['清零脚 <span class="ov">CLR</span>', '有（1 脚，低有效异步清零）', '无（清零靠 DCBA=0000 + 异步 <span class="ov">LOAD</span>）'],
        ['置数脚 <span class="ov">LOAD</span>', '9 脚 · 同步置数（等 CLK ↑，改 N 进制译 N-1）', '11 脚 · 异步置数（立刻生效，改 N 进制译 N）'],
        ['计数使能极性', 'ENP(7) 与 ENT(10) 高电平有效（接 VCC 数）', '<span class="ov">CTEN</span>(4) 低电平有效（接 GND 才数！）'],
        ['时钟 CLK 脚位', '下排 2 脚（上升沿 ↑）', '上排 14 脚（上升沿 ↑）'],
        ['进位与方向', '仅加计数（0 → 15），15 脚 RCO 高有效', '5 脚 D/<span class="ov">U</span>：0=加、1=减；13 脚 <span class="ov">RCO</span> 低有效']
      ]
    },
    'hc04-vs-ls04': {
      title: '74HC04AP (CMOS) vs 74LS04 (TTL) 电气脾气对比',
      headers: ['对比维度', 'TC74HC04AP（CMOS）', 'SN74LS04N（TTL）'],
      rows: [
        ['引脚排列', '完全一致（除 7 地 14 电，全片奇进偶出）', '完全一致'],
        ['供电范围', '2.0V ~ 6.0V（宽容）', '4.75V ~ 5.25V（严苛）'],
        ['高电平拉电流 IOH', '-4 mA（推 LED 很亮）', '-0.4 mA（极弱，高电平推不动 LED！）'],
        ['低电平灌电流 IOL', '4 mA', '8 mA（强，点 LED 务必低电平灌电流）'],
        ['混用注意', 'HC 驱动 LS 可直接连，闲置输入严禁悬空', 'LS 驱动 HC 高电平在悬崖边，须加 2.2kΩ~4.7kΩ 上拉']
      ]
    },
    '138-vs-153': {
      title: '74HC138（3-8 译码器）vs 74HC153（双 4 选 1）',
      headers: ['对比维度', '74HC138', '74HC153'],
      rows: [
        ['核心功能', '3 位地址译出 8 个互斥最小项', '2 位公共地址从 4 路数据挑 1 路输出（双路）'],
        ['输出极性', '低电平有效（选中那路出 0，其余出 1）', '正逻辑不反相（选谁等于谁）'],
        ['未使能输出', '全为高电平 1', '强行拉低为 0'],
        ['使能脚要求', '4(<span class="ov">G2A</span>)=0、5(<span class="ov">G2B</span>)=0、6(G1)=1（0-0-1）', '1(<span class="ov">1G</span>)=0 控下排，15(<span class="ov">2G</span>)=0 控上排'],
        ['组合逻辑用法', '配 74HC20 合并最小项（免化简）', '单片直接做全加器（无需外接与非门）']
      ]
    },
    '00-vs-86': {
      title: '74HC00（与非门）vs 74HC86（异或门）防拿混',
      headers: ['对比维度', '74HC00N', '74HC86'],
      rows: [
        ['引脚排列', '100% 相同（四门两入一出）', '100% 相同（极易插混！）'],
        ['核心规则', '有 0 出 1，全 1 出 0', '相异出 1，相同出 0'],
        ['B 脚接 0 时', '输出锁死为 1', 'Y = A（直通缓冲器）'],
        ['B 脚接 1 时', 'Y = <span class="ov">A</span>（客串反相器）', 'Y = <span class="ov">A</span>（可控反相器）']
      ]
    },
    '48-vs-4205': {
      title: 'SN74LS48N ↔ SM4205 黄金搭档一一对应接线表',
      headers: ['段码 / 电源', 'SN74LS48N 脚位', 'SM4205 脚位', '面包板接线要点'],
      rows: [
        ['a / b / c 段', '13(a)、12(b)、11(c)', '7(a)、6(b)、4(c)', '直连即可，74LS48 内置约 2kΩ 上拉免外接电阻'],
        ['d / e 段', '10(d)、9(e)', '2(d)、1(e)', 'SM4205 下排左起 e、d、COM-、c、dp'],
        ['f / g 段', '15(f)、14(g)', '9(f)、10(g)', '位于双片上排左端，走线极短'],
        ['小数点 dp', '无段输出脚', '5(dp)', '通常悬空；若要点亮须另串 470Ω 接 VCC'],
        ['电源与控制', '16=VCC, 8=GND；3/4/5(<span class="ov">LT</span>/<span class="ov">BI</span>/<span class="ov">RBI</span>)=VCC', '3、8 (COM-) = GND', 'SM4205 3/8 脚内部已连通，务必稳接地']
      ]
    }
  };

  // 来自工作区 器材与面包板/实验器材.txt 的真实清单
  const labParts = {
    resistors: ['100Ω', '470Ω', '1kΩ', '2kΩ', '3kΩ', '4.7kΩ', '6.8kΩ', '10kΩ', '20kΩ', '30kΩ', '47kΩ', '62kΩ', '100kΩ', '120kΩ', '200kΩ', '470kΩ', '1MΩ'],
    ceramicCaps: ['1nF', '10nF', '0.1μF (104 去耦主力)', '1μF'],
    electroCaps: ['4.7μF', '10μF', '100μF'],
    inductors: ['1μH', '10μH', '47μH', '100μH', '470μH', '1mH'],
    leds: ['红 LED (~1.8-2.0V)', '黄 LED (~2.0-2.1V)', '绿 LED (~2.1-2.4V)', '白 LED (~3.0-3.2V)']
  };

  return { categories, chips, comparisons, labParts };
})();
