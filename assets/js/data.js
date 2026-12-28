/* ============================================================
   祈愿龙珠 · 全种族 WIKI — 数据库
   数据源：2026-10-31 生产配置
   ============================================================ */

const STAT_META = [
  { k:'STR', cn:'力量',   en:'Strength',   color:'#ff7a18', desc:'近战伤害与打击攻击伤害的主要属性；本服打击技使用近战伤害作为计算基数。' },
  { k:'SPD', cn:'速度',   en:'Speed',      color:'#3ee2ff', hot:true, desc:'本服最重要的改版属性（旧称 SKP）。影响移动速度、攻击速度、冷却缩减、气功施法缩减、突进距离与闪避。前期投入收益极高：投入 1% 上限即先拿走 20% 收益。' },
  { k:'RES', cn:'抗性',   en:'Resistance', color:'#a06bff', desc:'减伤属性。形态对 RES 的倍率取「(DEF倍率 + STM倍率) ÷ 2」。' },
  { k:'VIT', cn:'体质',   en:'Vitality',   color:'#59ffa0', desc:'影响生命上限与生命回复。baseHp5 + VIT × hp5VitScaling 是每 5 秒回复基数，不是生命上限；六个原生种族默认回复基数 ×0.5。' },
  { k:'PWR', cn:'气功强度', en:'Ki Power', color:'#ffc233', desc:'气弹 / 波 / 光束等一切气功伤害的强度属性。' },
  { k:'ENE', cn:'能量',   en:'Energy',     color:'#ff5d9e', desc:'影响气（Ki/EP）上限与气回复。baseEp5 + ENE × ep5EneScaling 是每 5 秒气回复基数。' },
];

const RES_META = [
  { ico:'❤', cn:'HP 生命', desc:'每 5 秒回复基数 5 + VIT×0.06；原生六族 ×0.5' },
  { ico:'✦', cn:'EP 气',   desc:'每 5 秒回复基数 5 + ENE×0.05；变身/气功/飞行消耗' },
  { ico:'⚡', cn:'SP 体力', desc:'每 5 秒回复基数 14 + VIT×0.15；冲刺/闪避/打击消耗' },
  { ico:'◈', cn:'架势',    desc:'被打击时的破防条，归零眩晕 3 秒' },
  { ico:'✪', cn:'TP 训练点', desc:'技能货币：命中/挖矿/移动/合成均可获得' },
];

const STAT_KEYS = ['STR','SPD','RES','VIT','PWR','ENE'];
const GROWTH_KEYS = ['STR','SPD','STM','DEF','VIT','PWR','ENE'];
const RACE_RES_COMMON = { hp5:'5（实 2.5）', hp5v:'0.06（实 0.03）', ep5:5, ep5e:0.05, sp5:14, sp5s:0.15, tpc:1, tpg:1 };

/* 形态简写构造函数：
   f(id, 中文名, 解锁等级, [STR,SPD,STM,DEF,VIT,PWR,ENE,移速,攻速], [气耗,体耗,血耗], 前置, [变身,叠加,瞬变,自由], [[备注类型,文本]...])
   备注类型：lit=闪电 mdl=模型 mut=互斥 shr=共享 ol=描边 warn=警告 ok=正向 */
const f = (id,name,unlock,m,d,req,mas,notes)=>({id,name,unlock,m,d,req,mas,notes:notes||[]});
const N = {
  ult:['mut','互斥 究极'],
  lit:['lit','闪电特效'],
  ol:['ol','描边'],
  noStack:['warn','不可叠加'],
  unverified:['unverified','代码默认值，未经生产核实'],
};
const mdl = s=>['mdl','模型 '+s];
const shr = s=>['shr','共享 '+s];

const RACES = [
/* ================= 地球人 ================= */
{
  id:'human', name:'地球人', color:'#3ee2ff', aura:'#7FFFFF', source:'原生',
  desc:'拥有全面战斗技巧的地球种族。虽缺少其他种族的先天力量，但极具智慧且坚韧顽强，以毅力与勇气著称，能通过训练与自律克服自身局限。',
  traits:['有性别','无尾巴','体型 ×0.9375','气焰 #7FFFFF'],
  stats:[2,3,1,0,2,5],
  growth:[0.5,0.5,0.6,0.4,0.6,0.7,2.0],
  racial:{
    name:'潜能爆发 / 气强化体质 / 气力掌控（qy0.1.16 已同步）',
    lines:[
      '<b>实时面板</b>：游戏内按 <b>P</b> 键、V 面板「种族被动」或技能页「实时被动面板」查看当前加成。',
      '<b>潜能爆发</b>：按 <b>小键盘 0</b> 释放；造成伤害 +0.8/点、受伤 +1.2/点（上限 100，≥25 可发动）；最高 <b>×2.1</b> 伤害、持续 50 秒、每秒 +15 气，冷却 60 秒。',
      '<b>气强化体质</b>：气再生 <b>+25%</b>（改造人造人 ×2 = +50%）；气 ≥ 85% 时 力量/速度/气力/防御 <b>+20%</b>（改造人造人为 +10%）。',
      '<b>气力掌控</b>：气功技能消耗 <b>−25%</b>（改造人造人 <b>−50%</b> 且免饥饿衰减；人造人气功伤害 ×0.85）。',
    ]
  },
  tp:[['超级形态',[21000,42000,65000,104000]],['人造人形态',[42000,104000]],['变异形态',[-1,-1,-1]]],
  forms:[
    { group:'超级形态', gid:'superforms', list:[
      f('buffed','强化',1,[1.6,1.75,1,1.375,1,1.45,1,1,1],[0.08,0,0],null,[0,25,40,0],[mdl('buffed')]),
      f('fullpower','全功率',2,[2.1,2.25,1,1.8125,1,1.9,1,1,1],[0.16,0,0],'superforms.buffed',[25,25,40,50],[]),
      f('overdrive','超载',3,[2.85,3,1,2.4375,1,2.6,1,1,1],[0.34,0,0],'superforms.fullpower',[25,25,40,50],[N.lit]),
      f('solaris','索拉里斯',4,[4.7,4.9,1,2.875,1,4.2,1,1,1],[0.28,0,0],'superforms.overdrive',[25,25,40,50],[]),
    ]},
    { group:'人造人形态', gid:'androidforms', list:[
      f('androidbase','人造人基础形态',0,[2,2,1,1.75,1,2.3,1,1,1],[0,0,0],null,[0,25,40,0],[N.ult]),
      f('superandroid','超级人造人',1,[2.9,2.9,1,2.375,1,3.3,1,1,1],[0,0,0],'androidforms.androidbase',[25,25,40,50],[N.ult]),
      f('fusedandroid','融合人造人',2,[3.7,3.7,1,3,1,4.2,1,1,0.85],[0,0,0],'androidforms.superandroid',[25,25,40,50],[N.ult,N.lit,mdl('buffed')]),
    ]},
    { group:'变异形态', gid:'legendaryforms', list:[
      f('shiyoken','四身拳',1,[3.4,3.4,1,2.625,1,3.4,1,1,1],[0.22,0,0],null,[0,25,40,0],[N.ult,N.lit]),
      f('shin_shiyoken','新·四身拳',2,[4.3,4.3,1,3.25,1,4.3,1,1,1],[0.28,0,0],'legendaryforms.shiyoken',[25,25,40,50],[N.ult,N.lit,mdl('buffed')]),
      f('chou_shiyoken','超·四身拳',3,[5,5,1,3.625,1,5,1,1,1],[0.34,0,0],'legendaryforms.shin_shiyoken',[25,25,40,50],[N.ult,N.lit,mdl('4arms'),N.ol]),
    ]},
  ]
},
/* ================= 赛亚人 ================= */
{
  id:'saiyan', name:'赛亚人', color:'#ffc233', aura:'#7FFFFF', source:'原生',
  desc:'天生为战斗而生的战士种族。每次战斗后变强的天赋使他们成为可怕的对手，甚至能变身为强大的超级赛亚人，将能力提升到难以想象的程度。',
  traits:['有性别','有尾巴','体型 ×0.9375','气焰 #7FFFFF'],
  stats:[5,3,2,1,1,1],
  growth:[0.7,1.0,0.8,0.6,0.4,0.5,0.8],
  racial:{
    name:'赛亚人之怒 / 濒死强化（Zenkai）（qy0.1.16 已同步）',
    lines:[
      '<b>全自动被动</b>，无需按键，可在 <b>P</b> 键实时被动面板查看怒气与冷却状态。',
      '<b>赛亚人之怒</b>：血量低于 90% 时生效，血越低越强，最高 <b>+85%</b> 输出，并同步提升<b>一半比例的能量（气上限）</b>。',
      '<b>濒死强化（Zenkai）</b>：血量 ≤ 25% 触发叠层（普通上限 24 层、免死判定 48 层），完全痊愈后每层永久 <b>+0.5%</b> 六维（<b>含能量气上限</b>）；冷却 900 秒，每次触发后单次效率 −2%。',
    ]
  },
  tp:[['超级形态',[13000,21000,31000,42000,52000,65000,78000,104000,-1,250000]],['神之形态',[10000000,10000000,10000000,10000000]],['变异形态',[-1,-1,-1,1500000,5000000]],['野兽形态',[650000]]],
  forms:[
    { group:'超级赛亚人阶段', gid:'ssgrades', list:[
      f('supersaiyan','超级赛亚人',1,[1.5,1.5,1,1.3125,1,1.5,1,1,1],[0.08,0,0],null,[0,25,40,0],[]),
      f('supersaiyangrade2','超级赛亚人二阶',2,[1.75,1.75,1,1.5,1,1.75,1,0.9,1],[0.12,0,0],'ssgrades.supersaiyan',[25,25,40,50],[mdl('buffed')]),
      f('supersaiyangrade3','超级赛亚人三阶',3,[2.75,2.75,1,2,1,2.75,1,0.7,0.75],[0.48,0,0],'ssgrades.supersaiyangrade2',[25,25,40,50],[mdl('buffed')]),
    ]},
    { group:'超级赛亚人', gid:'supersaiyan', list:[
      f('supersaiyanmastered','圆满超级赛亚人',4,[1.75,1.75,1,1.4375,1,1.75,1,1,1],[0.03,0,0],null,[0,25,40,0],[]),
      f('supersaiyan2','超级赛亚人2',5,[2.25,2.25,1,1.8125,1,2.25,1,1,1],[0.16,0,0],'supersaiyan.supersaiyanmastered',[25,25,40,50],[N.lit]),
      f('supersaiyan3','超级赛亚人3',6,[3,3,1,2.4375,1,3,1,1,1],[0.34,0,0],'supersaiyan.supersaiyan2',[25,25,40,50],[N.lit]),
      f('supersaiyan4','超级赛亚人4',8,[4.6,4.6,1,2.875,1,4.6,1,1,1],[0.24,0,0],'supersaiyan.supersaiyan3',[25,25,40,50],[N.lit,mdl('ssj4d'),N.ol]),
      f('supersaiyan5daima','超级赛亚人5 Daima',9,[1,1,1,1,1,1,1,1,1],[0,0,0],'supersaiyan.supersaiyan4',[0,0,40,50],[N.ult,N.lit,mdl('ssj4d'),['warn','模板未设置战斗数值，显示代码默认值']]),
    ]},
    { group:'巨猿', gid:'oozaru', list:[
      f('oozaru','巨猿',0,[1.2,1.2,1,1.125,1,1.2,1,0.8,0.25],[0.05,0,0],null,[0,25,40,0],[mdl('oozaru')]),
      f('goldenoozaru','黄金巨猿',7,[2,2,1,2.125,1,2,1,0.85,0.25],[0.24,0,0],'oozaru.oozaru',[25,25,40,50],[mdl('oozaru')]),
      f('supersaiyan4','超级赛亚人4',8,[4.6,4.6,1,2.875,1,4.6,1,1,1],[0.24,0,0],'oozaru.goldenoozaru',[25,25,40,50],[mdl('ssj4gt')]),
      f('supersaiyan5','超级赛亚人5',9,[8,8,1,5.5,1,8,1,1,1],[0.5,0,0],'oozaru.supersaiyan4',[0,0,40,50],[N.ult,N.lit,mdl('ssj4gt')]),
      f('supersaiyan4fp','SSJ 4 全功率',9,[4.75,4.75,1,3.55,1,4.75,1,1,1],[0.32,0,0],'oozaru.supersaiyan4',[100,25,40,50],[N.ult,N.lit,mdl('ssj4gt')]),
      f('supersaiyan4lb','SSJ 4 极限突破',10,[6.25,6.25,1,4.57,1,6.25,1,1,1],[0.45,0,0],'oozaru.supersaiyan4fp',[100,25,40,50],[N.ult,N.lit,mdl('ssj4gt'),N.ol]),
    ]},
    { group:'神之形态', gid:'godforms', list:[
      f('supersaiyangod','超级赛亚人之神',1,[4.4,4.4,1,3.2936,1,4.4,1,1.09,1.05],[0.254,0,0],null,[0,0,29.6,43.9],[shr('超赛蓝'),N.ol]),
      f('supersaiyanblue','超级赛亚人蓝',2,[5.37,5.37,1,3.8995,1,5.37,1,1.15,1.1],[0.295,0,0],'godforms.supersaiyangod',[25.2,0,32.8,47.7],[shr('蓝进化'),N.ol]),
      f('supersaiyanblueevolved','超级赛亚人蓝·进化',3,[6.56,6.56,1,4.6428,1,6.56,1,1.21,1.15],[0.346,0,0],'godforms.supersaiyanblue',[30,0,36,51.5],[shr('圆满蓝'),N.lit,N.ol]),
      f('supersaiyanblueperfected','圆满超级赛亚人蓝',4,[8.01,8.01,1,5.5501,1,8.01,1,1.27,1.2],[0.405,0,0],'godforms.supersaiyanblueevolved',[35,0,41,56],[N.lit,N.ol]),
      f('supersaiyanrose','超级赛亚人玫红',4,[5.37,5.37,1,3.8995,1,5.37,1,1.15,1.1],[0.295,0,0],'godforms.supersaiyangod',[25.2,0,32.8,47.7],[shr('玫红进化'),N.lit,N.ol]),
      f('supersaiyanroseevolved','超级赛亚人玫红·进化',4,[6.56,6.56,1,4.6428,1,6.56,1,1.21,1.15],[0.346,0,0],'godforms.supersaiyanrose',[30,0,36,51.5],[shr('玫红3'),N.lit,N.ol]),
      f('supersaiyanrose3','超级赛亚人玫红3',4,[8.01,8.01,1,5.6687,1,8.01,1,1.27,1.2],[0.405,0,0],'godforms.supersaiyanroseevolved',[35,0,41,56],[shr('玫红全功率'),N.lit,N.ol]),
      f('supersaiyanrosefullpower','超级赛亚人玫红·全功率',4,[9.77,9.77,1,6.9142,1,9.77,1,1.33,1.25],[0.474,0,0],'godforms.supersaiyanrose3',[42,0,48,62],[N.lit,N.ol]),
    ]},
    { group:'变异形态', gid:'legendaryforms', list:[
      f('ikari','愤怒',1,[3.4,3.4,1,2.625,1,3.4,1,1,1],[0.1,0,0],null,[0,25,40,0],[N.ult,mdl('buffed'),N.ol]),
      f('ssjhybrid','混合超级赛亚人',2,[4.3,4.3,1,3.25,1,4.3,1,1,1],[0.16,0,0],'legendaryforms.ikari',[25,25,40,50],[N.ult,N.lit,mdl('buffed')]),
      f('ssjfullpower','超级赛亚人全功率',3,[5,5,1,3.625,1,5,1,1,1],[0.26,0,0],'legendaryforms.ssjhybrid',[25,25,40,50],[N.ult,N.lit,mdl('buffed')]),
      f('ssjlegendary3','SSJ 3 愤怒',4,[7,7,1,5.08,1,7,1,1,1],[0.4,0,0],'legendaryforms.ssjfullpower',[25,25,40,50],[N.ult,N.lit,mdl('buffed')]),
      f('ssjlegendary4','SSJ 4 愤怒',5,[10,10,1,7.12,1,10,1,1,1],[0.6,0,0],'legendaryforms.ssjlegendary3',[25,25,40,50],[N.ult,N.lit,mdl('ssj4gt'),N.ol]),
    ]},
    { group:'野兽形态', gid:'beastforms', list:[
      f('beast','野兽',1,[8.01,8.01,1,5.5484,1,8.01,1,1.27,1.2],[0.409,0,0],null,[0,0,39.2,55.3],[N.noStack,N.ol,['warn','须向悟饭学习']]),
    ]},
  ]
},
/* ================= 半赛亚人 ================= */
{
  id:'half_saiyan', name:'半赛亚人', color:'#ffdf6b', aura:'#7FFFFF', source:'SU 附加包',
  unlock:'免费解锁',
  desc:'地球人与赛亚人的混血后裔，六维全 5 的均衡面板。完全复用赛亚人的怒气与濒死复活，形态补齐逻辑会加入赛亚人的神之形态、野兽形态及后续阶段；已有半赛亚人数值保留。',
  traits:['有性别','有尾巴','体型 ×0.9375','气焰 #7FFFFF'],
  stats:[5,5,5,5,5,5],
  growth:[0.6,0.6,0.6,0.6,0.6,0.6,0.6],
  racial:{
    name:'怒气 / 濒死复活（复用赛亚人）',
    lines:[
      '种族技能完全复用 <b>saiyan</b>：怒气 Fury 与 Zenkai 濒死复活，规则与赛亚人一致。',
      '<b>Zenkai</b>：等级 ≥100、血 ≤15% 连续 8 秒 → 回 20% 血 + STR/SPD/PWR 永久 +7.5%，3 层上限，冷却 15 分钟。',
    ]
  },
  tp:[['超级形态',[13000,21000,31000,42000,52000,65000,78000,104000,-1,250000]],['神之形态',[10000000,10000000,10000000,10000000]],['变异形态',[-1,-1,-1,1500000,5000000]],['野兽形态',[650000]]],
  forms:[
    { group:'超级赛亚人阶段', gid:'ssgrades', list:[
      f('supersaiyan','超级赛亚人',1,[1.5,1.5,1,1.3125,1,1.5,1,1,1],[0.08,0,0],null,[0,25,40,0],[]),
      f('supersaiyangrade2','超级赛亚人二阶',2,[1.75,1.75,1,1.5,1,1.75,1,0.9,1],[0.12,0,0],'ssgrades.supersaiyan',[25,25,40,50],[mdl('buffed')]),
      f('supersaiyangrade3','超级赛亚人三阶',3,[2.75,2.75,1,2,1,2.75,1,0.7,0.75],[0.48,0,0],'ssgrades.supersaiyangrade2',[25,25,40,50],[mdl('buffed')]),
    ]},
    { group:'超级赛亚人', gid:'supersaiyan', list:[
      f('supersaiyanmastered','圆满超级赛亚人',4,[1.75,1.75,1,1.4375,1,1.75,1,1,1],[0.03,0,0],null,[0,25,40,0],[]),
      f('supersaiyan2','超级赛亚人2',5,[2.25,2.25,1,1.8125,1,2.25,1,1,1],[0.16,0,0],'supersaiyan.supersaiyanmastered',[25,25,40,50],[N.lit]),
      f('supersaiyan3','超级赛亚人3',6,[3,3,1,2.4375,1,3,1,1,1],[0.34,0,0],'supersaiyan.supersaiyan2',[25,25,40,50],[N.lit]),
      f('supersaiyan4','超级赛亚人4',8,[4.6,4.6,1,2.875,1,4.6,1,1,1],[0.24,0,0],'supersaiyan.supersaiyan3',[25,25,40,50],[N.lit,mdl('ssj4d'),N.ol]),
      f('supersaiyan5daima','超级赛亚人5 Daima',9,[1,1,1,1,1,1,1,1,1],[0,0,0],'supersaiyan.supersaiyan4',[0,0,40,50],[N.ult,N.lit,mdl('ssj4d'),['warn','模板未设置战斗数值，显示代码默认值']]),
    ]},
    { group:'巨猿', gid:'oozaru', list:[
      f('oozaru','巨猿',0,[1.2,1.2,1,1.125,1,1.2,1,0.8,0.25],[0.05,0,0],null,[0,25,40,0],[mdl('oozaru')]),
      f('goldenoozaru','黄金巨猿',7,[2,2,1,2.125,1,2,1,0.85,0.25],[0.24,0,0],'oozaru.oozaru',[25,25,40,50],[mdl('oozaru')]),
      f('supersaiyan4','超级赛亚人4',8,[4.6,4.6,1,2.875,1,4.6,1,1,1],[0.24,0,0],'oozaru.goldenoozaru',[25,25,40,50],[mdl('ssj4gt')]),
      f('supersaiyan5','超级赛亚人5',9,[8,8,1,5.5,1,8,1,1,1],[0.5,0,0],'oozaru.supersaiyan4',[0,0,40,50],[N.ult,N.lit,mdl('ssj4gt')]),
      f('supersaiyan4fp','SSJ 4 全功率',9,[4.75,4.75,1,3.55,1,4.75,1,1,1],[0.32,0,0],'oozaru.supersaiyan4',[100,25,40,50],[N.ult,N.lit,mdl('ssj4gt')]),
      f('supersaiyan4lb','SSJ 4 极限突破',10,[6.25,6.25,1,4.57,1,6.25,1,1,1],[0.45,0,0],'oozaru.supersaiyan4fp',[100,25,40,50],[N.ult,N.lit,mdl('ssj4gt'),N.ol]),
    ]},
    { group:'变异形态', gid:'legendaryforms', list:[
      f('ikari','愤怒',1,[3.4,3.4,1,2.625,1,3.4,1,1,1],[0.1,0,0],null,[0,25,40,0],[N.ult,mdl('buffed'),N.ol]),
      f('ssjhybrid','混合超级赛亚人',2,[4.3,4.3,1,3.25,1,4.3,1,1,1],[0.16,0,0],'legendaryforms.ikari',[25,25,40,50],[N.ult,N.lit,mdl('buffed')]),
      f('ssjfullpower','超级赛亚人全功率',3,[6,6,1,3.625,1,6,1,1,1],[0.3,0,0],'legendaryforms.ssjhybrid',[25,25,40,50],[N.ult,N.lit,mdl('buffed')]),
      f('ssjlegendary3','SSJ 3 愤怒',4,[7,7,1,5.08,1,7,1,1,1],[0.4,0,0],'legendaryforms.ssjfullpower',[25,25,40,50],[N.ult,N.lit,mdl('buffed')]),
      f('ssjlegendary4','SSJ 4 愤怒',5,[10,10,1,7.12,1,10,1,1,1],[0.6,0,0],'legendaryforms.ssjlegendary3',[25,25,40,50],[N.ult,N.lit,mdl('ssj4gt'),N.ol]),
    ]},
    { group:'神之形态', gid:'godforms', list:[
      f('supersaiyangod','超级赛亚人之神',1,[4.4,4.4,1,3.2936,1,4.4,1,1.09,1.05],[0.254,0,0],null,[0,0,29.6,43.9],[shr('超赛蓝'),N.ol]),
      f('supersaiyanblue','超级赛亚人蓝',2,[5.37,5.37,1,3.8995,1,5.37,1,1.15,1.1],[0.295,0,0],'godforms.supersaiyangod',[25.2,0,32.8,47.7],[shr('蓝进化'),N.ol]),
      f('supersaiyanblueevolved','超级赛亚人蓝·进化',3,[6.56,6.56,1,4.6428,1,6.56,1,1.21,1.15],[0.346,0,0],'godforms.supersaiyanblue',[30,0,36,51.5],[shr('圆满蓝'),N.lit,N.ol]),
      f('supersaiyanblueperfected','圆满超级赛亚人蓝',4,[8.01,8.01,1,5.5501,1,8.01,1,1.27,1.2],[0.405,0,0],'godforms.supersaiyanblueevolved',[35,0,41,56],[N.lit,N.ol]),
      f('supersaiyanrose','超级赛亚人玫红',4,[5.37,5.37,1,3.8995,1,5.37,1,1.15,1.1],[0.295,0,0],'godforms.supersaiyangod',[25.2,0,32.8,47.7],[shr('玫红进化'),N.lit,N.ol]),
      f('supersaiyanroseevolved','超级赛亚人玫红·进化',4,[6.56,6.56,1,4.6428,1,6.56,1,1.21,1.15],[0.346,0,0],'godforms.supersaiyanrose',[30,0,36,51.5],[shr('玫红3'),N.lit,N.ol]),
      f('supersaiyanrose3','超级赛亚人玫红3',4,[8.01,8.01,1,5.6687,1,8.01,1,1.27,1.2],[0.405,0,0],'godforms.supersaiyanroseevolved',[35,0,41,56],[shr('玫红全功率'),N.lit,N.ol]),
      f('supersaiyanrosefullpower','超级赛亚人玫红·全功率',4,[9.77,9.77,1,6.9142,1,9.77,1,1.33,1.25],[0.474,0,0],'godforms.supersaiyanrose3',[42,0,48,62],[N.lit,N.ol]),
    ]},
    { group:'野兽形态', gid:'beastforms', list:[
      f('beast','野兽',1,[8.01,8.01,1,5.5484,1,8.01,1,1.27,1.2],[0.409,0,0],null,[0,0,39.2,55.3],[N.noStack,N.ol,['warn','须向悟饭学习']]),
    ]},
  ]
},
/* ================= 那美克星人 ================= */
{
  id:'namekian', name:'那美克星人', color:'#7fff00', aura:'#7FFF00', source:'原生',
  desc:'和平而强大的种族，拥有强大的再生能力，与魔法和自然有着天然联系。以智慧、能量控制以及与同族合体增强力量的能力而闻名。',
  traits:['无性别','无尾巴','体型 ×0.9375','气焰 #7FFF00'],
  stats:[2,2,3,2,2,2],
  growth:[0.8,0.3,0.9,1.0,1.0,0.4,1.4],
  racial:{
    name:'同化 / 重生 / 细胞再生（qy0.1.16 已同步）',
    lines:[
      '<b>同化</b>：径向菜单「动作 → 种族技能」→ 按住 G（范围 3 格；限那美克星玩家/战士/商人/非导师比克）。回复 <b>35%</b> 生命，七项原始属性（<b>含能量气上限</b>）各 <b>+15%</b> × 使用效率；无冷却，每次效率 −2%。',
      '<b>重生</b>：按 <b>小键盘 0</b>，需血量 ≤ 30% 且气 ≥ 200；回复 60% 生命并永久 +2% 传承（上限 +50%，同步提升一半比例<b>能量气上限</b>），冷却 240 秒。',
      '<b>细胞再生</b>：脱战 6 秒后每秒回复 1.5%～5% 最大生命。',
      '<b>专属打击技</b>：那美克回复——恢复最大生命 20%，消耗等量体力，冷却 60 秒。',
    ]
  },
  tp:[['超级形态',[23000,47000,78000,-1,220000]],['神之形态',[10000000,10000000,10000000,10000000]],['变异形态',[-1,-1,-1]]],
  forms:[
    { group:'超级形态', gid:'superforms', list:[
      f('giant','巨人',1,[2,2,1,1.75,1,2,1,1,0.25],[0.09,0,0],null,[0,25,40,0],[]),
      f('fullpower','全功率',2,[2.85,2.85,1,2.3125,1,2.85,1,1,1],[0.18,0,0],'superforms.giant',[25,25,40,50],[]),
      f('supernamekian','超级那美克星人',3,[3.75,3.75,1,2.875,1,3.75,1,1,1],[0.27,0,0],'superforms.fullpower',[25,25,40,50],[N.lit,mdl('namekian_buffed')]),
    ]},
    { group:'原始那美克星人', gid:'primalnamekian', list:[
      f('primalnamekian',null,4,[4.75,4.75,1,3.5,1,4.75,1,1,1],[0.28,0,0],null,[0,25,40,50],[N.lit,mdl('namekian_buffed'),N.ol]),
    ]},
    { group:'神之形态', gid:'divineforms', list:[
      f('potentialunleashed','潜能解放',1,[6.5,6.5,1,4.5038,1,6.5,1,1.12,1.08],[0.33,0,0],'superforms.supernamekian',[30,25,36,51],[shr('橙色'),N.ol]),
      f('golden','橙色那美克星人',2,[8.01,8.01,1,5.5501,1,8.01,1,1.27,1.2],[0.409,0,0],'divineforms.potentialunleashed',[34.8,25,41,56],[shr('觉醒橙色巨人'),N.ol]),
      f('awakenedgoldengiant','觉醒橙色巨人',3,[11.94,11.94,1,8.2732,1,11.94,1,0.71,0.58],[0.578,0,0],'divineforms.golden',[44.4,25,50,63],[shr('超级那美克星人之神'),mdl('namekian_buffed'),N.ol]),
      f('supernamekiangod','超级那美克星人之神',4,[13.5,13.5,1,9.3541,1,13.5,1,1.3,1.22],[0.64,0,0],'divineforms.awakenedgoldengiant',[52,0,58,70],[N.lit,N.ol]),
    ]},
    { group:'变异形态', gid:'legendaryforms', list:[
      f('evilnamek','邪恶那美克星人',1,[3.4,3.4,1,2.625,1,3.4,1,1,1],[0.18,0,0],null,[0,25,40,0],[N.ult,N.lit]),
      f('evilgiantnamek','邪恶巨大那美克星人',2,[4.3,4.3,1,3.25,1,4.3,1,0.75,0.25],[0.25,0,0],'legendaryforms.evilnamek',[25,25,40,50],[N.ult,mdl('namekian_buffed')]),
      f('buffednamek','强化那美克星人',3,[5,5,1,3.625,1,5,1,1,1],[0.24,0,0],'legendaryforms.evilgiantnamek',[25,25,40,50],[N.ult,N.lit,mdl('namekian_buffed'),N.ol]),
    ]},
  ]
},
/* ================= 冰冻恶魔 ================= */
{
  id:'frostdemon', name:'冰冻恶魔', color:'#a06bff', aura:'#5F00FF', source:'原生',
  desc:'拥有巨大力量和无限残忍的星际征服者种族。变强与变身的能力使他们成为可怕的敌人——尽管外表纤弱，却是宇宙中最致命的生物之一。',
  traits:['无性别','无尾巴','体型 ×0.7375','气焰 #5F00FF'],
  stats:[0,3,1,0,5,4],
  growth:[0.1,0.7,0.3,0.5,0.3,1.0,2.0],
  racial:{
    name:'自然进化 / 危险疾速 / 帝王节能（qy0.1.16 重做）',
    lines:[
      '<b>自然进化</b>：纯被动，每 25 分钟自动 <b>+10%</b>（精神时光屋翻倍 <b>+20%</b>），上限 <b>+200%</b> 力量/速度/气力，并同步提升一半比例<b>能量（气上限 +100%）</b>；<b>死亡保留 70%</b>（仅失去 30%）。',
      '<b>危险疾速（残血增幅）</b>：随已损失生命比例提供最高 <b>+20% 移速与攻速</b>，以及最高 <b>+25% 打击与气功威力</b>。',
      '<b>帝王节能 & TP 天赋</b>：战斗中气功消耗 <b>−35%</b>、近战攻击体力消耗 <b>−30%</b>，并附带额外 TP 获取加成。按 <b>P</b> 键或 V 面板「种族被动」查看实时数值。',
    ]
  },
  tp:[['超级形态',[18000,31000,52000,83000,117000]],['变异形态',[-1,-1,-1]]],
  forms:[
    { group:'进化形态', gid:'evolutionforms', list:[
      f('second','第二形态',1,[1.65,1.65,1,1.375,1,1.65,1,1,1],[0,0,0],null,[0,25,40,0],[]),
      f('third','第三形态',2,[2.1,2.1,1,1.8125,1,2.1,1,1,1],[0,0,0],'evolutionforms.second',[25,25,40,50],[mdl('frostdemon_third')]),
      f('final','最终形态',3,[2.6,2.6,1,2.1875,1,2.6,1,1,1],[0,0,0],'evolutionforms.third',[25,25,40,50],[]),
      f('fullpower','全功率',4,[3.15,3.15,1,2.5,1,3.15,1,1,0.75],[0.22,0,0],'evolutionforms.final',[25,25,40,50],[mdl('frostdemon_fp')]),
      f('fifth','第五形态',5,[3.9,3.9,1,3,1,3.9,1,1,1],[0.28,0,0],'evolutionforms.fullpower',[25,25,40,50],[N.lit,mdl('frostdemon_fifth')]),
    ]},
    { group:'变异形态', gid:'legendaryforms', list:[
      f('mecha','机械',1,[3.5,3.5,1,2.6875,1,3.5,1,1,1],[0,0,0],null,[0,25,40,0],[N.ult,N.lit,mdl('frostdemon_mecha')]),
      f('metal','金属',2,[4.4,4.4,1,3.3125,1,4.4,1,1,1],[-0.05,0,0],'legendaryforms.mecha',[25,25,40,50],[N.ult,N.lit,mdl('frostdemon_fp')]),
      f('metalcore','金属核心',3,[5.1,5.1,1,3.6875,1,5.1,1,1,0.25],[-0.1,0,0],'legendaryforms.metal',[25,25,40,50],[N.ult,mdl('frostdemon_metalcore')]),
    ]},
  ]
},
/* ================= 生化人造人 ================= */
{
  id:'bioandroid', name:'生化人造人', color:'#22c55e', aura:'#1AA700', source:'原生',
  desc:'被人工创造的生命，融合了最强大种族的 DNA。凭借吸收其他生命并将力量提升到难以想象程度的能力，适应力强且危险，被设计为无敌。',
  traits:['无性别','无尾巴','体型 ×0.9375','气焰 #1AA700'],
  stats:[2,3,1,1,2,3],
  growth:[0.5,0.6,0.6,0.6,0.6,0.4,1.6],
  racial:{
    name:'完美 DNA / 生命吸取 / 小沙鲁（qy0.1.16 已同步）',
    lines:[
      '<b>完美 DNA（四族融合）</b>：按 <b>50%</b> 比例继承赛亚濒死强化、人类气回与满气增伤、冰冻恶魔残血移速/攻速与气功耗蓝/耐力减免（如气耗 −17.5%），并享有那美克星人细胞回血（×0.5）。',
      '<b>精炼与适应</b>：每 120 分钟永久 +1% 输出与一半比例<b>能量（气上限）</b>（上限 +60%）；每损失 10% 生命额外 +1% 适应战力。',
      '<b>尾吸 & 小沙鲁</b>：X 菜单选中后按 G 实施尾吸（每秒吸取并回血回气，冷却 180 秒）；按 <b>小键盘 0</b> 召唤最多 3 只小沙鲁（冷却 120 秒）。',
      '<b>专属打击技</b>：安卓吸收——束缚目标 3 段打击，每段实际扣血的一半同时回血回气。',
    ]
  },
  tp:[['超级形态',[26000,57000,88000,125000,300000]],['变异形态',[-1,-1,-1]]],
  forms:[
    { group:'生物进化', gid:'bioevolution', list:[
      f('semiperfect','半完全体',1,[1.75,1.75,1,1.5,1,1.75,1,1,1],[0,0,0],null,[0,25,40,0],[mdl('bioandroid_semi')]),
      f('perfect','完全体',2,[2.4,2.4,1,2.0625,1,2.4,1,1,1],[0,0,0],'bioevolution.semiperfect',[25,25,40,50],[mdl('bioandroid_perfect')]),
      f('superperfect','超完全体',3,[3.05,3.05,1,2.4375,1,3.05,1,1,1],[0.16,0,0],'bioevolution.perfect',[25,25,40,50],[N.lit,mdl('bioandroid_perfect')]),
      f('ultraperfect','究极完全体',4,[3.9,3.9,1,3,1,3.9,1,0.6,0.55],[0.28,0,0],'bioevolution.superperfect',[25,25,40,50],[N.lit,mdl('bioandroid_ultra')]),
      f('corruptedgiant','污染巨人',5,[13.2,13.2,1,8.7901,1,13.2,1,0.66,0.55],[0.632,0,0],'bioevolution.ultraperfect',[46.8,25,47.2,64.8],[N.lit,mdl('bioandroid_ultra'),N.ol]),
    ]},
    { group:'变异形态', gid:'legendaryforms', list:[
      f('xeno','Xeno',1,[3.5,3.5,1,2.6875,1,3.5,1,1,1],[0.06,0,0],null,[0,25,40,0],[N.ult,N.lit,mdl('bioandroid_ultra')]),
      f('xenofp','Xeno 全功率',2,[4.4,4.4,1,3.3125,1,4.4,1,1,1],[0.16,0,0],'legendaryforms.xeno',[25,25,40,50],[N.ult,N.lit,mdl('bioandroid_xeno')]),
      f('xenomax','Xeno 极限',3,[5.1,5.1,1,3.6875,1,5.1,1,1,1],[0.22,0,0],'legendaryforms.xenofp',[25,25,40,50],[N.ult,N.lit,mdl('bioandroid_xeno')]),
    ]},
  ]
},
/* ================= 魔人 ================= */
{
  id:'majin', name:'魔人', color:'#ff6dff', aura:'#FF6DFF', source:'原生',
  desc:'充满魔力且难以预料、拥有巨大破坏潜力的种族，具备独特的再生与变形能力。虽然看起来爱玩或孩子气，但释放真正力量时极为危险。',
  traits:['有性别','无尾巴','体型 ×0.9375','气焰 #FF6DFF'],
  stats:[3,2,2,1,2,3],
  growth:[0.7,0.6,0.6,1.0,0.8,0.5,1.6],
  racial:{
    name:'魔人吸收 / 融合 / 自救（qy0.1.16 已同步）',
    lines:[
      '<b>魔人吸收</b>：径向菜单「动作 → 种族技能」→ 按住 G（范围 3 格）吸收目标，回复 <b>25%</b> 生命并复制目标 <b>5%</b> 属性（涵盖力量/速度/气力/防御/体力，<b>已纳入能量气上限</b>，每用一次效率 −2%）；<b>死亡保留 70%</b>。',
      '<b>吸收融合</b>：在 <b>P</b> 键实时被动面板中，支持将已吸收的 2 名玩家形态融合。',
      '<b>魔人自救</b>：致命伤害时自动原地复活（回复 25% 生命），冷却 3600 秒。',
      '<b>专属打击技 & 吸收形态</b>：睡眠恢复（耗气治疗）+ 独占 128 条「魔人吸收」形态组。',
    ]
  },
  tp:[['超级形态',[23000,47000,78000,114000]],['变异形态',[-1,-1,-1]]],
  forms:[
    { group:'纯粹形态', gid:'pureforms', list:[
      f('kid','小孩',1,[1.75,1.75,1,1.5,1,1.75,1,1,1],[0,0,0],null,[0,25,40,0],[mdl('majin_kid')]),
      f('evil','邪恶',2,[2.25,2.25,1,2,1,2.25,1,1,1],[0,0,0],'pureforms.kid',[25,25,40,50],[mdl('majin_evil')]),
      f('super','超级',3,[3,3,1,2.5625,1,3,1,1,1],[0,0,0],'pureforms.evil',[25,25,40,50],[mdl('majin_super')]),
      f('ultra','究极',4,[4.6,4.6,1,3,1,4.6,1,1,1],[0.22,0,0],'pureforms.super',[25,25,40,50],[N.lit,mdl('majin_ultra')]),
    ]},
    { group:'变异形态', gid:'legendaryforms', list:[
      f('innocencedemon','无邪恶魔',1,[3.4,3.4,1,2.625,1,3.4,1,1,1],[0,0,0],null,[0,25,40,0],[N.ult,mdl('janemba_fat')]),
      f('giantinnocencedemon','巨大无邪恶魔',2,[4.3,4.3,1,3.25,1,4.3,1,1,0.25],[0.25,0,0],'legendaryforms.innocencedemon',[25,25,40,50],[N.ult,mdl('janemba_fat')]),
      f('superdemon','超级恶魔',3,[6.5,6.5,1,3.625,1,6.5,1,1,1],[0.15,0,0],'legendaryforms.giantinnocencedemon',[25,25,40,50],[N.ult,mdl('janemba_super')]),
    ]},
  ]
},
];

/* ================= 暗影龙（7 个子种族） ================= */
const SD_COMMON = {
  source:'SU 附加包', unlock:'LuckPerms 权限门控 su.raceunlock.*',
  traits:['无性别','无尾巴','体型 ×0.9375'],
  stats:[5,5,5,5,5,5],
  growth:[0.6,0.6,0.6,0.6,0.6,0.6,0.6],
  racial:{
    name:'恶意（Malice）',
    lines:[
      '按 V（激活种族技能）不会发动独立动作——<b>恶意能量通过技术栏的招式释放</b>（切换标准消耗 25）。',
      '⚠️ 该技能由附加包提供，更细的能量机制在服务端实现中未公开；以游戏内实测为准。',
    ]
  },
  tp:[['超级形态',[50000]]],
};
const sdRace = (id,name,color,aura,model,formId,formModel,formName,m,d)=>({
  id, name, color, aura, ...SD_COMMON,
  desc:'由龙珠负能量孕育的暗影龙。六维全 5，持有独特的「恶意」力量；形态路线极简，仅一档超级形态。',
  racial:SD_COMMON.racial,
  forms:[{ group:'超级形态', gid:'superforms', list:[
    f(formId,formName,1,m,d,null,[0,25,40,0],[mdl(formModel)]),
  ]}],
});
RACES.push(
  sdRace('shadow_dragon','暗影龙 · 七星','#7fffff','#7FFFFF','omega2','omega_shenron','omega',null,[1.75,1.75,1,1.4375,1,1.75,1,1,1],[0.08,0,0]),
  sdRace('shadow_dragon_2star','暗影龙 · 二星','#9cad7f','#9CAD7F','2stars','omega_shenron','omega',null,[1.75,1.75,1,1.4375,1,1.75,1,1,1],[0.08,0,0]),
  sdRace('shadow_dragon_3star','暗影龙 · 三星','#cff6ff','#CFF6FF','3or4stars','omega_shenron','omega',null,[1.75,1.75,1,1.4375,1,1.75,1,1,1],[0.08,0,0]),
  sdRace('shadow_dragon_4star','暗影龙 · 四星','#ff7a33','#FF7A33','3or4stars','full_power','4starsfullpower',null,[1.5,1.5,1,1.4375,1,1.75,1,1,1],[0.08,0,0]),
  sdRace('shadow_dragon_5star','暗影龙 · 五星','#4dff3d','#4DFF3D','5stars','full_power','5starsfullpower',null,[1.5,1.5,1,1.4375,1,1.75,1,1,1],[0.08,0,0]),
  sdRace('shadow_dragon_6star','暗影龙 · 六星','#33b5e5','#33B5E5','6stars','true_form','6starstrueform',null,[1.5,1.5,1,1.4375,1,1.75,1,1,1],[0.08,0,0]),
  sdRace('shadow_dragon_7star','暗影龙 · 七星龙珠','#c79a5e','#C79A5E','7stars','true_form','7starstrue',null,[1.5,1.5,1,1.4375,1,1.75,1,1,1],[0.08,0,0]),
);
/* 七星本体的形态技能为任务/特殊解锁 */
RACES[7].tp = [['超级形态',[-1]]];
RACES[7].desc = '暗影龙之首——一星龙（Omega Shenron）之姿。六维全 5；形态为 omega_shenron，形态技能不可 TP 购买（-1，需任务/特殊途径解锁）。';

/* ================= 全种族通用形态 ================= */
const UNIVERSAL_GROUPS = [
  { name:'界王拳', gid:'kaioken', type:'叠加形态', who:'全种族', price:'1 000 / 1 500 / 2 500 / 4 000 / 7 500 TP', master:'北界王',
    note:'短时效爆发叠加技：以持续失血为代价提升力量、速度、防御、气功、移速与攻速，各级之间共享 25% 熟练度。互斥「究极」。',
    list:[
      f('x2',null,1,[1.1,1.1,1,1.125,1,1.1,1,1.1,1.1],[0,0,0.03],null,[0,0,40,0],[N.ult]),
      f('x3',null,2,[1.2,1.2,1,1.25,1,1.2,1,1.2,1.2],[0,0,0.06],null,[0,0,40,50],[N.ult]),
      f('x4',null,3,[1.35,1.35,1,1.4375,1,1.35,1,1.35,1.35],[0,0,0.095],null,[0,0,40,50],[N.ult]),
      f('x10',null,4,[1.5,1.5,1,1.625,1,1.5,1,1.5,1.5],[0,0,0.11],null,[0,0,40,50],[N.ult]),
      f('x20',null,5,[1.65,1.65,1,1.8125,1,1.65,1,1.65,1.65],[0,0,0.15],null,[0,0,40,50],[N.ult]),
    ]},
  { name:'究极（潜能解放）', gid:'ultimate', type:'叠加形态', who:'全种族', price:'剧情解锁（-1）', master:'老界王神（好感 > 61 且潜力解放 10 级）',
    note:'叠加在最强基础形态之上：实际倍率 = 当前最强基础形态倍率 + 究极倍率 − 1，自动跟随底层形态强度。',
    list:[
      f('ultimate',null,1,[2,2,1,1.1875,1,2,1,1,1],[0,0,0],null,[0,0,40,0],[N.noStack,N.ult]),
    ]},
  { name:'自在极意', gid:'ultrainstinct', type:'特殊形态', who:'赛亚人 / 半赛亚人（需五转神境）', price:'购入 500 000 TP；默认需小游戏解锁，当前开放至三转，神境未开放', master:'维斯',
    note:'真实倍率由 DMZ Super 覆盖下发：兆 ×4（满熟练 ×9）、极 ×6（满熟练 ×14）；闪避率 兆 10%→70% / 极 40%→80%。激活时持续累积体力透支，≥100 强制解除并附加虚弱 II + 缓慢 II；持有自我极意怒气时不能开启「极」。熟练度 +0.02/秒，成功闪避 +0.5。',
    list:[
      f('sign','兆（Sign）',1,[1.5,1.5,1,1.5,1,1.5,1,1.5,1.5],[0,0,0],null,[0,0,0,0],[N.ult,N.lit,['warn','表中为占位倍率']]),
      f('mastered','极（Mastered）',1,[6,6,1,6,1,6,1,6,2],[0,0,0],null,[0,0,40,0],[N.noStack,N.ult,N.lit,['warn','表中为占位倍率']]),
    ]},
  { name:'自我极意', gid:'ultraego', type:'特殊形态', who:'赛亚人 / 半赛亚人（需五转神境）', price:'购入 500 000 TP；默认需小游戏解锁，当前开放至三转，神境未开放', master:'比鲁斯',
    note:'真实倍率同由 DMZ Super 覆盖：兆 ×4（满熟练 ×9）、极 ×6（满熟练 ×14）；怒气满时额外 +2.5 / +3.5。激活每秒耗怒 0.002（熟练度最高减免 99%），怒气归零强制解除并冷却 20 秒。熟练度 +0.01/秒，受伤 +0.02。',
    list:[
      f('sign','兆（Sign）',1,[1.5,1.5,1,1.5,1,1.5,1,1.5,1.5],[0,0,0],null,[0,0,0,0],[N.ult,N.lit,['warn','表中为占位倍率']]),
      f('mastered','极（Mastered）',1,[6,6,1,6,1,6,1,6,2],[0,0,0],null,[0,0,40,0],[N.noStack,N.ult,N.lit,['warn','表中为占位倍率']]),
    ]},
  { name:'冰冻恶魔神形态', gid:'frostgodforms', type:'形态组', who:'仅冰冻恶魔', price:'10 000 000 / 10 000 000 TP', master:'弗利萨',
    note:'把神之力叠加在进化之路上的顶级形态。互斥第二/第三形态。',
    list:[
      f('golden','黄金',1,[8.85,8.85,1,6.0731,1,8.85,1,1.3,1.22],[0.445,0,0],null,[0,0,40.8,57.2],[['mut','互斥 第二/第三形态'],N.unverified]),
      f('black','黑色',2,[14.58,14.58,1,9.6521,1,14.58,1,1.45,1.34],[0.691,0,0],'frostgodforms.golden',[49.2,0,48.8,66.7],[['mut','互斥 第二/第三形态'],N.lit,N.unverified]),
    ]},
  { name:'冰冻恶魔细胞样本', gid:'friezabiodata', type:'形态组', who:'仅生化人造人', price:'350 000 / 1 500 000 TP', master:'沙鲁',
    note:'解析冰冻恶魔细胞获得的黄金/黑色进化。',
    list:[
      f('goldenbioandroid','黄金',1,[5.94,5.94,1,4.2555,1,5.94,1,1.18,1.13],[0.32,0,0],null,[0,0,34.4,49.6],[N.unverified]),
      f('blackbioandroid','黑色',2,[9.78,9.78,1,6.654,1,9.78,1,1.33,1.25],[0.485,0,0],'friezabiodata.goldenbioandroid',[39.6,0,42.4,59.1],[N.lit,N.unverified]),
    ]},
  { name:'那美克星人细胞样本', gid:'piccolobiodata', type:'形态组', who:'仅生化人造人', price:'400 000 / 1 750 000 TP', master:'沙鲁',
    note:'解析那美克星细胞获得的橙色进化。',
    list:[
      f('orangebioandroid','橙色',1,[7.25,7.25,1,5.0738,1,7.25,1,1.24,1.17],[0.376,0,0],null,[0,0,37.6,53.4],[N.unverified]),
      f('orangegiantbioandroid','橙色巨人',2,[10.81,10.81,1,7.2973,1,10.81,1,0.74,0.62],[0.529,0,0],'piccolobiodata.orangebioandroid',[42,0,44,61],[N.unverified]),
    ]},
  { name:'魔人吸收', gid:'absorption', type:'吸收形态', who:'仅魔人', price:'—', master:'—',
    note:'共 128 条形态：吸收不同对象后获得对应形态，59 条角色形态各有「_kaioken」界王拳变体，另有 10 条怪物形态。基准条目 majin_base 全倍率 1.0、无消耗，熟练度上限 100（命中 +0.05 / 受击 +0.02 / 每 5 秒 +0.15）。进化门槛：熟练度 50，可进化 evolutionforms / bioevolution / pureforms / superforms(supernamekian) / androidforms 等组。',
    absorption:true,
    keys:'majin_base|majin_base_kaioken|majin_ultra|majin_ultra_kaioken|saiyan_ssjfullpower|saiyan_ssjfullpower_kaioken|frostdemon_fifth|frostdemon_fifth_kaioken|namekian_base|namekian_base_kaioken|saga_frieza_final|saga_frieza_final_kaioken|saga_broly_lssj|saga_broly_lssj_kaioken|frostdemon_second|frostdemon_second_kaioken|bioandroid_base|bioandroid_base_kaioken|saiyan_base|saiyan_base_kaioken|saga_janemba|saga_janemba_kaioken|frostdemon_base|frostdemon_base_kaioken|bioandroid_semiperfect|bioandroid_semiperfect_kaioken|human_overdrive|human_overdrive_kaioken|saga_buu_super|saga_buu_super_kaioken|saiyan_supersaiyanmastered|saiyan_supersaiyanmastered_kaioken|saiyan_ssjhybrid|saiyan_ssjhybrid_kaioken|namekian_fullpower|namekian_fullpower_kaioken|saiyan_goldenoozaru|saiyan_goldenoozaru_kaioken|frostdemon_fullpower|frostdemon_fullpower_kaioken|human_base|human_base_kaioken|human_fullpower|human_fullpower_kaioken|human_buffed|human_buffed_kaioken|saga_gotenks_ssj3|saga_gotenks_ssj3_kaioken|saga_cell_perfect|saga_cell_perfect_kaioken|frostdemon_third|frostdemon_third_kaioken|bioandroid_ultraperfect|bioandroid_ultraperfect_kaioken|frostdemon_final|frostdemon_final_kaioken|saiyan_supersaiyan2|saiyan_supersaiyan2_kaioken|human_superandroid|human_superandroid_kaioken|bioandroid_superperfect|bioandroid_superperfect_kaioken|saga_vegeta_majin|saga_vegeta_majin_kaioken|saiyan_supersaiyan3|saiyan_supersaiyan3_kaioken|saiyan_supersaiyan4|saiyan_supersaiyan4_kaioken|majin_evil|majin_evil_kaioken|namekian_giant|namekian_giant_kaioken|saga_buu_fat|saga_buu_fat_kaioken|saga_gohan_ultimate|saga_gohan_ultimate_kaioken|human_solaris|human_solaris_kaioken|majin_superdemon|majin_superdemon_kaioken|namekian_supernamekian|namekian_supernamekian_kaioken|human_androidbase|human_androidbase_kaioken|human_shiyoken|human_shiyoken_kaioken|majin_kid|majin_kid_kaioken|saga_frieza_golden|saga_frieza_golden_kaioken|namekian_evilnamek|namekian_evilnamek_kaioken|bioandroid_perfect|bioandroid_perfect_kaioken|majin_super|majin_super_kaioken|saga_buu_kid|saga_buu_kid_kaioken|frostdemon_metal|frostdemon_metal_kaioken|saiyan_supersaiyan|saiyan_supersaiyan_kaioken|frostdemon_mecha|frostdemon_mecha_kaioken|frostdemon_metalcore|frostdemon_metalcore_kaioken|saga_vegetto|saga_vegetto_kaioken|saiyan_ikari|saiyan_ikari_kaioken|namekian_buffednamek|namekian_buffednamek_kaioken|saiyan_supersaiyangrade3|saiyan_supersaiyangrade3_kaioken|saiyan_oozaru|saiyan_oozaru_kaioken|saiyan_supersaiyangrade2|saiyan_supersaiyangrade2_kaioken|mob_minecraft_blaze|mob_minecraft_skeleton|mob_minecraft_guardian|mob_minecraft_stray|mob_minecraft_enderman|mob_minecraft_witch|mob_minecraft_spider|mob_minecraft_zombie|mob_minecraft_creeper|mob_minecraft_iron_golem'.split('|'),
  },
];

/* ================= 气功 ================= */
const KI_TYPES = {
  SMALL_BALL:{cn:'小弹',color:'#3ee2ff',mult:1.0}, MEDIUM_BALL:{cn:'中球',color:'#4ade80',mult:1.4},
  GIANT_BALL:{cn:'巨型球',color:'#ff7a18',mult:2.2}, WAVE:{cn:'波',color:'#ffc233',mult:1.6},
  BEAM:{cn:'光束',color:'#a06bff',mult:1.4}, LASER:{cn:'激光',color:'#ff5d5d',mult:0.8},
  DISK:{cn:'气圆斩',color:'#5eead4',mult:1.2}, BARRAGE:{cn:'弹幕',color:'#60a5fa',mult:1.4},
  EXPLOSION:{cn:'爆炸',color:'#fb7185',mult:2.6}, SHIELD:{cn:'护盾',color:'#34d399',mult:1.6},
  AREA:{cn:'领域',color:'#c084fc',mult:1.8},
};
const KI_CAST = [
  ['小弹 / 激光','0（瞬发）','可自由移动'],
  ['中球 / 气圆斩','30 tick（1.5 秒）','可自由移动'],
  ['弹幕','40 tick','禁止移动'],
  ['护盾 / 领域','40 tick','禁止行动'],
  ['波 / 光束','50 tick（2.5 秒）','禁止移动'],
  ['巨型球 / 爆炸','60 tick（3 秒）','禁止移动'],
];
const k = (id,cn,en,type,dmg,size,speed,cd,tp,masters,extra)=>({id,cn,en,type,dmg,size,speed,cd,tp,masters,...(extra||{})});
const KI_BASE = [
  k('ki_barrage','气弹连射','Ki Barrage','BARRAGE',1.00,0.4,1.5,'10s',1000,'天津饭 / 万能卡林仙人',{note:'一次 40 发齐射；每发命中经验 ×0.34 折算。',desc:'双臂连续前推，一口气倾泻 40 发小型气弹的饱和打击。单发伤害不高，但弹雨覆盖让敌人难以近身，是最基础的弹幕压制手段。'}),
  k('masenko','魔闪光','Masenko','WAVE',1.50,1.0,1.2,'10s',1500,'沙鲁 / 比克 / 悟饭 / 万能卡林仙人',{desc:'双手举过头顶合拢蓄力，向前推出粗壮的黄色气功波。比克一系的招牌技，悟饭曾用它正面硬撼赛亚人。'}),
  k('kamehameha','龟派气功','Kamehameha','WAVE',2.00,1.0,1.2,'10s',2000,'天津饭 / 万能卡林仙人',{desc:'双手合成花萼状收于腰间，凝聚蓝色气焰后猛然推出，化作贯穿战场的光束。龟仙流奥义，龙珠世界最具代表性的气功。'}),
  k('galick_gun','伽力克炮','Galick Gun','WAVE',2.00,1.0,1.2,'10s',2000,'贝吉塔 / 沙鲁 / 特兰克斯 / 万能卡林仙人',{desc:'双手在胸前拉开紫色电弧，倾力推出的紫色冲击波，可与龟派气功正面对轰。赛亚人王子贝吉塔的成名绝技。'}),
  k('taiyoken','太阳拳','Solar Flare','SMALL_BALL',0,1.0,0.1,'45s',2000,'天津饭 / 万能卡林仙人',{note:'不造成伤害：20 格内直视者致盲 12 秒（斜视 9 秒，随距离最多 −3 秒，友军减半）；对怪物清空仇恨，对玩家附加反色。',desc:'双掌贴于额前，瞬间爆发太阳般的强光，夺走视野内所有直视者的视觉。不造成任何伤害，却是脱身与反打的顶级战术技。'}),
  k('death_beam','死亡光线','Death Beam','LASER',0.75,0.5,2.0,'10s',2500,'弗利萨 / 沙鲁 / 万能卡林仙人',{desc:'指尖凝聚猩红光点，抬手即射的细长光束，快得几乎看不见轨迹。弗利萨的处刑技，适合在缠斗中精准点杀。'}),
  k('fake_moon','伪·月亮','Fake Moon','MEDIUM_BALL',0,2.0,0.8,'45s',3000,'贝吉塔 / 万能卡林仙人',{note:'生成月亮实体：上升 30 格后停驻发光 20 秒。赛亚人注视它（200 格内）即可触发巨猿变身，等价于满月之夜。',desc:'向天空抛出一颗人造能量月亮：上升 30 格后悬停发光 20 秒，200 格内的赛亚人注视它即可触发巨猿变身——贝吉塔式的人造满月。'}),
  k('kienzan','气圆斩','Kienzan','DISK',1.50,1.0,1.5,'10s',3000,'沙鲁 / 比克 / 克林 / 万能卡林仙人',{desc:'掌心上凝聚出边缘锋利的金色气盘，掷出后高速旋转切割，号称「什么都能斩断」。克林的标志性杀招。'}),
  k('makkanko','魔贯光杀炮','Special Beam Cannon','BEAM',0.75,0.8,2.0,'10s',3500,'比克 / 悟饭 / 万能卡林仙人',{desc:'双指抵住额头聚集螺旋气劲，射出缠绕着旋风的贯穿光束，曾一击贯穿拉蒂兹与悟空。比克的赌命一击。'}),
  k('burning_attack','烈焰攻击','Burning Attack','MEDIUM_BALL',1.50,1.5,1.5,'10s',3500,'特兰克斯 / 万能卡林仙人',{desc:'双手快速结印后前推，喷出大范围的炽热火球。未来特兰克斯的速攻技，出手快、覆盖宽。'}),
  k('big_bang','大爆炸攻击','Big Bang Attack','MEDIUM_BALL',2.00,2.0,1.5,'10s',4000,'贝吉塔 / 万能卡林仙人',{desc:'单掌前伸凝聚高密能量球，命中即引发巨大爆炸。贝吉塔击倒人造人 19 号的豪快一击。'}),
  k('sokidan','元气球','Spirit Ball','MEDIUM_BALL',1.25,1.5,1.0,'12s',4000,'雅木茶 / 万能卡林仙人',{note:'颜色固定金黄，可受锁定制导。',desc:'雅木茶独创的金色能量球：离手后仍可用意念牵引弹道，绕着敌人转向追击，可受锁定制导。'}),
  k('kienzan_doble','双重气圆斩','Double Kienzan','DISK',1.75,1.0,1.5,'10s',4000,'弗利萨 / 克林 / 万能卡林仙人',{note:'一次发射左右两枚：右盘速度 ×1.5，左盘原速。',desc:'气圆斩的双盘版：一次掷出左右两枚气圆斩，右盘速度 ×1.5，交叉封锁敌人的闪避路线。'}),
  k('emperor_death_beam','帝王死亡光线',"Emperor's Death Beam",'LASER',1.25,0.6,2.0,'10s',5000,'弗利萨 / 万能卡林仙人',{desc:'死亡光线的帝王形态：从指尖倾泻更粗更密的猩红光束雨，黄金弗利萨的弹幕处刑。'}),
  k('final_flash','终极闪光','Final Flash','WAVE',2.50,1.5,1.2,'10s',5000,'贝吉塔 / 万能卡林仙人',{desc:'双掌合拢收于身侧，将全部气力压缩成一点后轰然释放的金色光柱，冲天而起直贯云霄。贝吉塔赌上一切的奥义。'}),
  k('spiritbomb','元气弹','Spirit Bomb','GIANT_BALL',3.00,5.0,0.5,'10s',10000,'悟空 / 北界王 / 万能卡林仙人',{note:'尺寸固定 7.0，基础蓄力 60 tick，有专属充能/发射音效。',desc:'高举双手向万物借取元气，缓缓凝聚出巨大的蓝色能量球（基础蓄力 60 tick，尺寸固定 7.0），砸落时净化邪恶。悟空的最强底牌。'}),
  k('supernova','超新星','Supernova','GIANT_BALL',3.00,5.0,0.5,'10s',12000,'弗利萨 / 万能卡林仙人',{desc:'指尖凝聚赤红能量球并任其膨胀成压顶灾星，落下时整片大地化作焦土。弗利萨毁灭贝吉塔行星的招式。'}),
  k('supernova_cooler','超新星（古拉）','Supernova (Cooler)','GIANT_BALL',3.50,5.5,0.5,'10s',15000,'万能卡林仙人',{desc:'古拉版本的超新星：更大、更快、更具压迫感的赤红星弹，为向悟空复仇而准备的行星级打击。'}),
  k('final_explosion','终极爆炸','Final Explosion','EXPLOSION',2.25,15.0,null,'10s',20000,'贝吉塔 / 万能卡林仙人',{note:'用生命换伤害与半径：把血量压到上限下限，按消耗比例提升伤害与爆炸范围。',desc:'以生命为引信的同归技：把血量压到极限，换取伤害与爆炸范围的同步放大，化作吞没四周的能量风暴。贝吉塔对布欧的诀别一击。'}),
  k('soul_punisher','灵魂惩罚者','Soul Punisher','MEDIUM_BALL',3.50,5.0,0.5,'45s',25000,'老界王神 / 万能卡林仙人',{note:'对好感度 ≥ 41 的玩家（或中立关系）伤害 ×0.25。',desc:'凝聚七彩虹光弹掷向敌人，净化其心中的邪念——好感度 ≥ 41（或中立关系）的目标受到的伤害降至 ×0.25。悟吉塔的审判之技。'}),
];
const KI_EXTRA = [
  k('dodonpa','哆哆波','Dodonpa','LASER',1.1,0.5,1.8,'8s',1000,'天津饭 / 万能卡林仙人',{desc:'鹤仙流的气功指炮：指尖射出细长的橘红光束，出手快、冷却仅 8 秒，是前期最灵活的牵制手段。'}),
  k('kamehameha_majin','魔人龟派气功',null,'WAVE',2.1,1.3,1.2,'12s',2000,'布欧 / 万能卡林仙人',{rest:'仅魔人',desc:'布欧模仿而来的龟派气功：同样的蓄力推出动作，却裹挟着魔人特有的粉色邪气。'}),
  k('power_blitz','能量闪击',null,'WAVE',2.1,1.3,1.3,'11s',2000,'沙鲁 / 万能卡林仙人',{rest:'地球人 / 生化人造人',desc:'双手向前推出的高密能量波，人造人一系的速射火力，出手干净、弹道笔直。'}),
  k('light_grenade','光榴弹',null,'MEDIUM_BALL',2,2.2,1.3,'12s',2500,'比克 / 万能卡林仙人',{desc:'将气压缩成耀眼的光之榴弹向前掷出，命中后炸开刺目光焰，威力扎实的进阶技。'}),
  k('kamehameha_super','超级龟派气功',null,'WAVE',2.45,1.4,1.1,'12s',2500,'悟空 / 万能卡林仙人',{desc:'龟派气功的强化版：更深的蓄力换来更粗的光柱与更高的倍率，超级赛亚人状态下的标志性对波。'}),
  k('kamehameha_black','黑色龟派气功',null,'WAVE',2.27,1.3,1.2,'12s',2500,'万能卡林仙人',{desc:'缠绕着黑红色神之气息的龟派气功，黑悟空的亵渎之波。'}),
  k('super_galick_gun','超级加力炮',null,'WAVE',2.45,1.6,1.1,'14s',2500,'贝吉塔 / 万能卡林仙人',{desc:'伽力克炮的全力版本：紫色电弧暴涨成吞没视野的巨波，贝吉塔中后期的主炮。'}),
  k('super_masenko','超级魔闪光',null,'WAVE',2.27,1.4,1.1,'12s',2500,'悟饭 / 万能卡林仙人',{desc:'魔闪光的超级形态：更宽更亮的黄玉光波，青年悟饭的主力输出。'}),
  k('full_power_special_beam_cannon','全功率魔贯光杀炮',null,'BEAM',1.5,2.8,2,'15s',2500,'比克 / 万能卡林仙人',{desc:'蓄力到极致的魔贯光杀炮：螺旋光束的贯穿力与破坏力全面解放。'}),
  k('photon_flash','光子闪光',null,'WAVE',2.27,1.3,1.3,'10s',2500,'沙鲁 / 万能卡林仙人',{rest:'地球人 / 生化人造人',desc:'沙鲁式的光子集束炮：双掌推出的高密度光流，冷却仅 10 秒，适合高频压制。'}),
  k('kamehameha_angry','愤怒龟派气功',null,'WAVE',2.54,1.3,1.2,'12s',2500,'悟空 / 万能卡林仙人',{desc:'在怒火中推出的龟派气功，倍率进一步提升，是悟空情绪爆发的全力一波。'}),
  k('buster_cannon','巴斯特加农炮',null,'WAVE',2.45,1.1,1.1,'14s',2500,'特兰克斯 / 万能卡林仙人',{desc:'特兰克斯的重火力加农炮：双掌前推释放的粗壮光束，专精正面压制。'}),
  k('explosive_demon_wave','爆魔烈气弹',null,'WAVE',2.27,1.5,1.2,'12s',2500,'比克 / 万能卡林仙人',{desc:'比克的爆发性气功波：轰出的魔性冲击波曾震撼天下第一武道会全场。'}),
  k('death_cannon','死亡炮',null,'WAVE',2.62,1.8,1.1,'15s',2500,'弗利萨 / 万能卡林仙人',{desc:'弗利萨的重型光束炮：出手沉稳、威力凶悍，帝王气质的正面轰杀。'}),
  k('kamehameha_true','真·龟派气功',null,'WAVE',2.8,2.2,1,'18s',3000,'悟空 / 万能卡林仙人',{desc:'返璞归真的龟派气功极意：冷却长达 18 秒，光柱更纯粹、更致命。'}),
  k('kamehameha_black_super','超级黑色龟派气功',null,'WAVE',2.98,1.8,1.1,'16s',3000,'万能卡林仙人',{desc:'黑色龟派气功的强化版：黑红气焰冲天而起，是神之力被亵渎后的全力释放。'}),
  k('final_burst_cannon','最终爆发加农炮',null,'WAVE',3.15,2,1,'18s',3000,'贝吉塔 / 万能卡林仙人',{desc:'贝吉塔的终极对空炮：双掌向天推出的毁灭光柱，曾用来对抗魔人布欧。'}),
  k('big_bang_crash','大爆炸冲撞',null,'MEDIUM_BALL',2.4,2.2,1.4,'12s',3000,'沙鲁 / 万能卡林仙人',{desc:'大爆炸攻击的冲撞版：能量球以更高速度突进，命中后引发连环爆炸。'}),
  k('ultimate_masenko','终极魔闪光',null,'WAVE',2.8,1.8,1,'15s',3000,'悟饭 / 万能卡林仙人',{desc:'魔闪光一系的顶点：悟饭倾尽全力的黄金巨波。'}),
  k('eraser_cannon','消抹加农炮',null,'MEDIUM_BALL',2.6,2.2,1.4,'12s',3000,'万能卡林仙人',{desc:'能够抹消一切的暗色能量炮，布罗利式的湮灭火力。'}),
  k('final_spirit_cannon','最终气功炮',null,'MEDIUM_BALL',2.4,2,1.4,'12s',3000,'万能卡林仙人',{desc:'巴达克魂之传承的最终气功炮：燃烧生命的决死一击。'}),
  k('final_shine_attack','最终闪耀攻击',null,'WAVE',2.98,2,1,'17s',3000,'贝吉塔 / 万能卡林仙人',{desc:'贝吉塔的闪耀终结：炽烈的绿色光波随掌势喷薄而出，倍率惊人。'}),
  k('finish_buster','终结爆裂',null,'MEDIUM_BALL',2.6,2.2,1.4,'12s',3000,'特兰克斯 / 万能卡林仙人',{desc:'特兰克斯的爆裂终结技：双掌推出的高爆能量球，命中后大范围炸开。'}),
  k('big_bang_kamehameha','大爆炸龟派气功',null,'WAVE',2,2,1.2,'20s',3000,'悟空 / 万能卡林仙人',{desc:'大爆炸攻击与龟派气功的融合奥义：如悟吉塔降临般的毁灭光柱。'}),
  k('kamehameha_10x','10 倍龟派气功',null,'WAVE',3.5,1.6,1,'15s',3500,'悟空 / 万能卡林仙人',{desc:'超级赛亚人 4 状态的十倍龟派气功：红色光柱撕天裂地，是 GT 时代的最强对波。'}),
  k('omega_blaster','欧米伽爆破',null,'MEDIUM_BALL',3,2.6,1.2,'20s',3500,'万能卡林仙人',{desc:'布罗利的终焉之球：不断膨胀的绿色灾厄能量球，吞噬路径上的一切。'}),
  k('perfect_barrier','完美屏障',null,'SHIELD',4,2.4,0,'30s',6000,'沙鲁 / 万能卡林仙人',{note:'伤害字段代表护盾强度；治疗型护盾可包裹友军。',desc:'展开包裹全身的完美能量护罩，可弹开一切攻击（护盾强度 4.00）；治疗型护盾还能包裹友军共同防御。'}),
  k('android_barrier','人造人屏障',null,'SHIELD',4.6,2.6,0,'30s',7000,'沙鲁 / 万能卡林仙人',{rest:'地球人 / 生化人造人',note:'伤害字段代表护盾强度；治疗型护盾可包裹友军。',desc:'人造人式的能量护罩（强度 4.60），比完美屏障更坚固，能持续吸收成吨火力。'}),
  k('death_ball','死亡球',null,'GIANT_BALL',3.33,5,0.5,'20s',8500,'弗利萨 / 万能卡林仙人',{desc:'弗利萨指尖凝聚的漆黑死星，压缩着毁灭星辰的能量，落下时万物归尘。'}),
  k('vanishing_ball','消失能量球',null,'GIANT_BALL',3.72,2.8,0.5,'25s',9500,'布欧 / 万能卡林仙人',{rest:'仅魔人',desc:'布欧抛出的粉色灭世光球：命中后把目标连同大地一起抹消，纯粹而暴虐。'}),
  k('supercharged_death_ball','超载死亡球',null,'GIANT_BALL',3.92,3.2,0.45,'30s',10000,'弗利萨 / 万能卡林仙人',{desc:'死亡球的超载形态：更大更暗的灭星之球，弗利萨真正动杀心时的选择。'}),
  k('revenge_death_ball','复仇死亡球',null,'GIANT_BALL',3.92,3.2,0.5,'26s',10000,'万能卡林仙人',{desc:'缠绕怨念的复仇死星，命中时爆发出憎恨的能量洪流。'}),
  k('negative_karma_ball','恶业能量球',null,'GIANT_BALL',4.12,3,0.5,'26s',10500,'万能卡林仙人',{desc:'集结负面能量的漆黑业力之球，邪恶龙一族的灭世兵器。'}),
  k('golden_death_ball','黄金死亡球',null,'GIANT_BALL',4.31,3.4,0.5,'25s',11000,'弗利萨 / 万能卡林仙人',{desc:'黄金弗利萨的黄金死星：璀璨外表下是毁灭星辰的可怖威力。'}),
  k('beerus_ball','比鲁斯球',null,'GIANT_BALL',4.51,3.6,0.5,'28s',11500,'比鲁斯 / 万能卡林仙人',{desc:'破坏神比鲁斯的紫色破坏能量球：连神都能吞噬的破坏之力具现。'}),
  k('spiritbomb_super','超级元气弹',null,'GIANT_BALL',4.9,30,0.35,'600s',12500,'北界王 / 万能卡林仙人',{desc:'汇聚整个宇宙元气的究极元气弹，冷却长达 600 秒：为终结一切邪恶而降下的神罚。'}),
];
const KI_BOSS = '剧情 Boss 从 ID 22 起另有 11 个气功枚举条目（与玩家技模板分开，部分同名招式也可向导师学习）：哆哆波、10倍龟派气功、复仇死亡球、超级加力炮、大爆炸冲撞、黄金死亡球、爆魔烈气弹、黑色龟派气功、超级黑色龟派气功、消抹加农炮、欧米伽爆破。';

/* ================= 近战技 ================= */
const STRIKES = [
  {id:'meteor',cn:'流星',dmg:1.25,dur:'40 tick',cd:'160 tick',tp:3000,masters:'弗利萨 / 沙鲁 / 特兰克斯 / 万能卡林仙人',desc:'化作流星般的高速连打突进：40 tick 内对目标倾泻密集拳脚，如陨石雨坠落大地。'},
  {id:'wolf_fang',cn:'狼牙风风拳',dmg:1.25,dur:'35 tick',cd:'140 tick',tp:3500,masters:'雅木茶 / 万能卡林仙人',desc:'雅木茶的成名绝技：35 tick 的狼形连击，以獠牙般的掌爪撕裂对手防线，狼影随行。'},
  {id:'kaioken_attack',cn:'界王拳攻击',dmg:1.75,dur:'45 tick',cd:'240 tick',tp:5000,masters:'北界王 / 万能卡林仙人',desc:'界王拳状态下的爆发连段：45 tick 内每一击都缠绕着赤红气焰，以身体负担换取爆发输出。'},
  {id:'dragon_fist',cn:'龙拳',dmg:2.50,dur:'50 tick',cd:'320 tick',tp:6000,masters:'悟空 / 万能卡林仙人',desc:'悟空的究极拳击：50 tick 内金龙缠身破空而出，一拳贯穿敌人——龙拳爆发！'},
  {id:'deadly_dance',cn:'致命之舞',dmg:1.25,dur:'40 tick',cd:'160 tick',tp:8000,masters:'弗利萨 / 沙鲁 / 克林 / 万能卡林仙人',desc:'如舞蹈般优雅的 40 tick 连击：弗利萨一系偏爱的处刑舞步，美丽而致命。'},
  {id:'super_god_fist',cn:'超级神拳',dmg:2.00,dur:'25 tick',cd:'240 tick',tp:10000,masters:'悟空 / 万能卡林仙人',desc:'神之境的短促重拳：仅 25 tick 的极快连打，出手即至，是神之领域的体术。'},
  {id:'deadly_dance_vegetto',cn:'致命之舞（贝吉特）',dmg:1.50,dur:'40 tick',cd:'200 tick',tp:12000,masters:'贝吉塔 / 万能卡林仙人',desc:'贝吉特版的致命之舞：40 tick 内攻防一体的华丽连段，融合战士的从容与压制力。'},
  {id:'oozaru_fist',cn:'巨猿之拳',dmg:2.25,dur:'35 tick',cd:'280 tick',tp:15000,masters:'悟空 / 万能卡林仙人',desc:'巨猿之力的具现重拳：35 tick 的狂暴锤击，每一击都地动山摇。'},
];

/* ================= 技能 ================= */
const SKILLS = [
  {id:'sprint',cn:'冲刺',lv:10,prices:[300,600,900,1200,1500,1800,2100,2400,2700,3000],eff:'每级移动速度 <b>+10%</b>（10 级合计 ×2）。需力量释放 ≥ 5 且技能开启。'},
  {id:'jump',cn:'跳跃',lv:10,prices:[300,600,900,1200,1500,1800,2100,2400,2700,3000],eff:'目标跳跃高度 1.0 + 等级×0.1 格；空中可续跳（次数 = 等级）；10 级时 12.25 格内免摔伤。'},
  {id:'kisense',cn:'气感知',lv:10,prices:[300,600,900,1200,1500,1800,2100,2400,2700,3000],eff:'战斗感知半径 10+3×级（10 级 40 格）；搜索感知 30+20×级（230 格）；锁定范围 15+5×级（65 格）。按 F4 三态循环。'},
  {id:'meditation',cn:'冥想',lv:10,prices:[300,600,900,1200,1500,1800,2100,2400,2700,3000],eff:'每级 <b>+5%</b>：同时提升气回复、体力回复与架势回复（不影响生命回复）。'},
  {id:'fly',cn:'飞行',lv:10,prices:[1500,600,900,1200,1500,1800,2100,2400,2700,3000],eff:'按 F 开关（需气控制）。速度 ×(1+0.2×级)，10 级 ×3；气耗随等级下降（启动耗气为基准消耗的 14.8%→1%）。快速飞行时暂停气/体力回复。'},
  {id:'kicontrol',cn:'气控制',lv:1,prices:[3000],eff:'纯门禁技能（新手免费送 1 级）：气弹、蓄力、打击、太阳拳、飞行、影分身、气武器等 10 项功能的前置。'},
  {id:'kimanipulation',cn:'气操控',lv:10,prices:[600,1200,1800,2200,2600,2800,3000,3200,3600,4000],eff:'普通气弹伤害 ×(0.5+0.05×级)；解锁气武器（镰刀/爪枪/刃）追加伤害；≥5 级可召唤影分身。需主手为空。'},
  {id:'kiprotection',cn:'气护盾',lv:10,prices:[600,1200,1800,2200,2600,2800,3000,3200,3600,4000],eff:'每级 <b>+2.5% 伤害减免</b>（10 级 25%），耗气为防御结算后的伤害 ×0.15（在气护盾自身减伤之前计算）；气不足时按比例削弱。'},
  {id:'defense_penetration',cn:'防御穿透',lv:10,prices:[600,1200,1800,2200,2600,2800,3000,3200,3600,4000],eff:'每级 +2.5%（10 级 25%）；附魔取主/副手较高等级，每级 +2.5%，总上限 50%。'},
  {id:'healing_reduction',cn:'治疗削减',lv:10,prices:[600,1200,1800,2200,2600,2800,3000,3200,3600,4000],eff:'每级 +2%（10 级 20%）：你的伤害使目标 HP 回复削减 6 秒；附魔每级再 +5%，总上限 40%。'},
  {id:'ki_infusion',cn:'气灌注',lv:10,prices:[600,1200,1800,2200,2600,2800,3000,3200,3600,4000],eff:'近战附加伤害 = 最大气的 2.5%×级（10 级 25%）；每次命中耗气 2.5%→7.5%，气不足则当次不生效。'},
  {id:'kiboost',cn:'气强化',lv:4,prices:[2000,4000,6000,8000],eff:'每级 <b>+25% 主动气回复</b>（4 级 ×2）；仅作用于「按住 C 蓄气」分支。'},
  {id:'potentialunlock',cn:'潜力解放',lv:13,prices:[600,1600,2400,3200,4000,4800,5600,6400,7200,8000,-1,8800,9600],eff:'力量释放上限 50+5×级（10 级 = 100）。<b>实际只能买到 10 级</b>；那美克星大长老（好感≥50 且 10 级）可再 +1 级。'},
  {id:'instant_transmission',cn:'瞬间移动',lv:10,prices:[600,1200,1800,2200,2600,2800,3000,3200,3600,4000],eff:'H 短按瞬移到锁定目标（25+10×级，10 级 125 格）；H 长按（≥5 级）打开传送点界面，可传送 200 格×级 内的玩家。'},
];
const SKILLS_SPECIAL = [
  {id:'kaioken',cn:'界王拳',lv:5,prices:[1000,1500,2500,4000,7500],rest:'全种族',eff:'叠加形态（x2 → x20），各级共享 25% 熟练度。'},
  {id:'ultimate',cn:'究极',lv:1,prices:[-1],rest:'全种族',eff:'剧情解锁：老界王神好感 > 61 且潜力解放 10 级；倍率动态跟随最强基础形态。'},
  {id:'fusion',cn:'融合',lv:5,prices:[25000,5000,10000,15000,20000],rest:'全种族',eff:'解锁合体（融合舞 / 波塔拉耳环）。'},
  {id:'ultrainstinct',unverified:'初次购价与运行条件：代码默认值，未经生产核实',cn:'自在极意',lv:2,prices:[500000],rest:'赛亚人 / 半赛亚人（需五转神境）',eff:'维斯提供旧技能购入，费用为初次购入价；生效还需五转及自在极意神境准入，当前未开放。'},
  {id:'ultraego',unverified:'初次购价与运行条件：代码默认值，未经生产核实',cn:'自我极意',lv:2,prices:[500000],rest:'赛亚人 / 半赛亚人（需五转神境）',eff:'比鲁斯提供旧技能购入，费用为初次购入价；生效还需五转及自我极意神境准入，当前未开放。'},
  {id:'frostgodforms',cn:'神之冰冻形态',lv:2,prices:[10000000,10000000],rest:'仅冰冻恶魔',eff:'解锁黄金 / 黑色形态购买资格，售于弗利萨。'},
  {id:'friezabiodata',cn:'冰冻恶魔细胞样本',lv:2,prices:[350000,1500000],rest:'仅生化人造人',eff:'解锁黄金 / 黑色进化购买资格，售于沙鲁。'},
  {id:'piccolobiodata',cn:'那美克星人细胞样本',lv:2,prices:[400000,1750000],rest:'仅生化人造人',eff:'解锁橙色 / 橙色巨人进化购买资格，售于沙鲁。'},
];
const TP_SOURCES = [
  ['+2','每次命中'],['+1','被动周期'],['+1','每移动 20 格'],['+1','每挖 1 格'],['+1','每合成 1 件'],
  ['×1.75','精神时光屋内'],['×1.25','难度模式（仅剧情来源）'],['+25%','冰冻恶魔天赋'],['×1.25','突变体持有'],
  ['×2.0','重力训练峰值'],['500 万','波仑伽许愿「数不尽的力量」 <span class="tag" title="生产最终可选愿望与奖励未经核实">未核实</span>'],['+5','属性胶囊（每种）'],
];
const MASTERS = [
  ['goku','悟空','飞行、瞬间移动、融合、元气弹、龙拳、超级神拳、巨猿之拳、真·龟派气功、超级龟派气功、愤怒龟派气功、10 倍龟派气功、大爆炸龟派气功'],
  ['vegeta','贝吉塔','防御穿透、潜力解放、伽力克炮、大爆炸攻击、终极闪光、终极爆炸、伪·月亮、致命之舞（贝吉特）、最终爆发加农炮、超级加力炮、最终闪耀攻击'],
  ['piccolo','比克','潜力解放、气控制、魔闪光、魔贯光杀炮、气圆斩、全功率魔贯光杀炮、光榴弹、爆魔烈气弹'],
  ['gohan','悟饭','气强化、气护盾、气感知、魔闪光、魔贯光杀炮、超级魔闪光、终极魔闪光、野兽形态'],
  ['frieza','弗利萨','飞行、跳跃、冲刺、气感知、冥想、潜力解放、瞬间移动、死亡光线、帝王死亡光线、超新星、双重气圆斩、致命之舞、流星、死亡球、超载死亡球、黄金死亡球、死亡炮、神之冰冻形态'],
  ['cell','沙鲁','气控制、气操控、气灌注、气护盾、防御穿透、治疗削减、气强化、气圆斩、伽力克炮、魔闪光、死亡光线、致命之舞、流星、大爆炸冲撞、光子闪光、能量闪击、完美屏障、人造人屏障、那美克星人细胞样本、冰冻恶魔细胞样本'],
  ['krillin','克林','冲刺、气感知、气圆斩、双重气圆斩、致命之舞'],
  ['tien','天津饭','哆哆波、太阳拳、龟派气功、气弹连射'],
  ['yamcha','雅木茶','气控制、气灌注、狼牙风风拳、元气球'],
  ['trunks','特兰克斯','气强化、气护盾、烈焰攻击、伽力克炮、流星、巴斯特加农炮、终结爆裂'],
  ['roshi','龟仙人','跳跃、冥想、气控制'],
  ['kingkai','北界王','界王拳、潜力解放、气操控、界王拳攻击、元气弹、超级元气弹'],
  ['oldkai','老界王神','气灌注、治疗削减、灵魂惩罚者'],
  ['beerus','比鲁斯','比鲁斯球、自我极意'],
  ['whis','维斯','自在极意'],
  ['buu','布欧','魔人龟派气功、消失能量球'],
  ['tournament_announcer','武道会主持人','不出售技能（纯任务 NPC）'],
  ['universalkarin','万能卡林仙人','汇总已注册的被动、形态、叠加形态、气功和打击技；仍须满足种族、价格与解锁条件'],
];

/* ================= 职业 ================= */
const CLASSES = [
  {id:'warrior',cn:'战士',base:[6,3,2,1,1,0],growth:[1.0,0.7,0.6,0.4,0.6,0.3,1.0],pass:'<b>战意叠层</b>：近战命中且未被格挡 +1 层（最多 10 层，持续 5 秒）。每层耐力回复 +5%、防御穿透 +1%；停止攻击逐渐消退。'},
  {id:'berserker',cn:'狂战士',base:[7,3,2,2,0,0],growth:[1.0,0.8,0.9,0.7,0.7,0.1,0.6],pass:'<b>浴血</b>：每损失 1% 生命，暴击率 +0.5%、暴击伤害 +1%（半血时 +25% / +50%）。'},
  {id:'martialartist',cn:'武术家',base:[4,1,2,2,4,2],growth:[1.0,0.8,0.7,0.7,0.2,1.0,1.2],pass:'<b>收割</b>：对生命低于 50% 的敌人，近战/打击/气攻击伤害 +25%。'},
  {id:'paladin',cn:'圣骑士',base:[5,1,3,1,1,1],growth:[1.0,0.5,0.9,0.9,0.8,0.7,1.6],pass:'<b>守护</b>：队友承受伤害的 15% 转移给你（50 格内）；你回复相当于队友造成伤害 15% 的生命。'},
  {id:'tank',cn:'坦克',base:[3,0,3,3,2,1],growth:[0.7,0.4,0.9,1.0,1.0,0.5,1.6],tpGain:'+25%',pass:'<b>韧性转化</b>：体力回复的 50% 转为额外生命回复；受治疗 +25%；生命低于 30% 时两项翻倍。'},
  {id:'speedster',cn:'疾速者',base:[1,6,0,0,3,2],growth:[0.7,1.0,0.8,0.4,0.6,0.6,1.6],pass:'<b>动量</b>：近战命中叠层（最多 10 层，10 秒）：每层 SPD +1%，并获得 SPD 5% 的额外伤害。'},
  {id:'duelist',cn:'决斗者',base:[2,3,2,2,2,2],growth:[0.7,0.9,1.0,0.6,0.6,0.7,2.0],pass:'<b>招架大师</b>：招架近战 +10% 韧性伤害；招架气弹使其以 +20% 速度转向；攻击破防敌人伤害 +50%、击退 +100%。'},
  {id:'kiassassin',cn:'气刺客',base:[0,4,0,0,6,4],growth:[0.0,0.8,0.5,0.3,0.5,1.0,2.0],pass:'<b>速射</b>：无附加效果的气技施法 −50%、弹速 +50%；有附加效果的气技施法 −20%、弹速 +20%。'},
  {id:'cleric',cn:'牧师',base:[0,2,1,0,4,5],growth:[0.2,0.7,0.6,0.6,1.0,0.9,2.0],tpCost:'−10%',tpGain:'+25%',pass:'<b>祝福</b>：治疗型气技冷却与消耗 −20%；带附加效果时改为冷却 −15%、持续时间 +25%。'},
  {id:'spiritualist',cn:'灵能师',base:[0,2,1,0,6,3],growth:[0.2,0.6,0.4,0.5,0.6,1.0,2.0],pass:'<b>灵能</b>：伤害型气技冷却与消耗 −20%；带附加效果时改为冷却 −15%、持续时间 +25%。'},
  {id:'potentialist',cn:'潜能系',base:[3,3,3,3,3,3],growth:[0.6,0.6,0.6,0.6,0.6,0.6,1.2],pass:'<b>潜能突破</b>：生命 ≤ 50% 时临时突破潜力解放上限（释放 ×1.5，持续 30 秒，冷却 90 秒）。'},
];

/* ================= 进阶系统 ================= */
const ADVANCED = [
  {
  "ico": "✦",
  "cn": "遗迹、团本与三环星图",
  "en": "EXPLORATION",
  "lines": [
    "按 O 打开今日手账，从周历查看活动。师门、天下第一武道会和全服元气弹借气随本版开放，活动按周历时间参加。脱战后可在修行工坊保存三套配装，每个角色单独记录，换装仍需持有对应装备。",
    "世界探索的罗盘每天从 11 座遗迹中选两处，按北京时间轮换。留意附近的先遣队和首领奇遇。木桶可开出项链，亲手击败遗迹首领可获得护符。首次收取绑定角色，历史最高等级达到 150 级后可佩戴。卸下后可在星际锻造台强化至 +10、刷新词条或修理。",
    "1 至 4 人可挑战弗利萨宇宙旗舰、沙鲁游戏浮空擂台、界王神界圣域和三魔眼王座，每场限时 20 分钟。按通关时间计算，每周一零点刷新各本奖励。每人每本每周结算一次，首次参与最终战并通关还可取得称号。",
    "遇到角力提示，迎面发射气功波或贴身拼拳，连点攻击，在金区再按一次。命中瞬间精准格挡有机会弹反气弹。看到破防提示再追击，适用首领破防期间受到的玩家伤害提高 10%。可在设置关闭角力侧视镜头。",
    "从公会大厅打开三环星图。内环用于常规探索，中环殖民星可按门槛认领建设，外环奇观围绕信标展开主权争夺。先查看目标星详情和开战时间，再组织跃迁。星域分红以材料为主。",
    "四地新增武道赤铁、阿吉萨灵晶、重力晶簇和魔界星核。集齐原始特产各 8 件可兑换「四星行者」。在星球交易行选样品发布求购，确认后托管祈子。按整批总价填写，超出保护价会触发熔断，请核对件数后重报。组队悬赏本次暂未开放。",
    "打开武道名片发起切磋，双方确认后开始。荣誉榜分深渊试炼、传奇首通、邪影守擂和师门侠义四栏。首通队员共享团队名次，榜单按周期刷新。广场雕像的展示位置以实际场地为准。",
    "当前上限仍为三转。四转、五转、力量大会、五转神职与星愿季暂未开放。"
  ]
},
  {ico:'☄',cn:'合体',en:'FUSION',lines:[
    '两种方式：<b>融合舞</b>（允许跨种族）与 <b>波塔拉耳环</b>。',
    '属性分享比例：融合舞 0.5~1.0 / 波塔拉 0.75~1.25，七项属性全部参与。',
    '持续 15 分钟，冷却 30 分钟；HP / 气 / 体力按两人融合前百分比的平均值开始并共享。',
    '双方职业被动同时生效；变身会按形态强度差缩短剩余融合时长。']},
  {ico:'✸',cn:'突变体',en:'MUTANT',lines:[
    '每 30 分钟抽取 1 人（概率 0.2），全服同时最多 1 人持有。',
    'TP 获取 ×1.25、形态熟练度获取 ×1.5。',
    '变异形态组倍率增量：有对应技能 ×1.33，无技能 ×0.33。',
    '<b>死亡会失去突变体</b>。']},
  {ico:'🔥',cn:'气超载',en:'KI OVERCHARGE',lines:[
    '普通气功蓄力上限为 100%。二转起可查看超负荷课程资格，实际进度以面板为准。',
    '以下为满足课程条件后的超载规则：超过 200% 后每多 +100% 蓄力，额外燃烧 20% 最大气条；气尽自动发射。',
    '超过 800% 发射会浪费全部剩余气；爆炸类超过 500% 开始燃烧生命。',
    '视觉：175% 出气焰、200% 破地、体积最大 14 倍、气圆斩可切地形。']},
  {ico:'🥋',cn:'种族专属打击技',en:'PROTECTED ABILITIES',lines:[
    '<b>安卓吸收</b>（生化人造人 / 安卓升级地球人）：束缚目标 3 段打击，每段实际扣血的一半同时回血回气。',
    '<b>睡眠恢复</b>（魔人）：静止引导，把技能气耗转化为治疗。',
    '<b>那美克回复</b>（那美克星人）：恢复最大生命 20%，消耗等量体力，冷却 60 秒。',
    '以上为受保护能力：不可删除，种族变更时自动移除/返还。']},
  {ico:'♻',cn:'转生',en:'PRESTIGE',disabled:false,lines:[
    '本服使用 Astra 转生：当前开放至三转，设计上限五转；旧转生入口只显示说明。',
    '一转需集齐地球七龙珠。等级、基础属性与试炼要求请用 /astra next 查看，具体保留比例见祈愿确认页。']},
  {ico:'⌁',cn:'关键机制备忘',en:'RULES OF THUMB',lines:[
    '形态倍率为<b>加法叠加</b>：1 + (a−1) + (b−1) + …，不是连乘。',
    '形态消耗 = JSON 基准 × 80 × 战力开方缩放；数值仅供横向比较。',
    '气 / 体力 / 生命任一耗尽 → 叠加形态与基础形态同时强制解除。',
    '熟练度只在保持变身时每 5 秒被动增长；满熟练再乘 maxStatsMultiplier（多为 1.5）。',
    '装备位限制：Advanced 最多 2 个、Ultimate 最多 2 个（气技与打击技合计）。']},
];

/* ================= 版本更新日志 ================= */
const CHANGELOGS = [
  {
  "ver": "2.1.3-qy0.1.19",
  "date": "2026-12-28",
  "kind": "minor",
  "latest": true,
  "title": "12 月 28 日静默热修 · 1～5 转导师碑考场防卡死与汉化补齐（v92 / v85）",
  "highlights": [
    "消除神殿与大魔界导师碑「考场被占用」卡死",
    "1～5 转全章节考试教官与靶子防卡墙",
    "换主修材料与觉醒提示英文 ID 汉化"
  ],
  "sections": [
    {
      "label": "1～5 转导师碑考场防卡死与教官安全摆位",
      "items": [
        "调整思路　修复官方神殿/大魔界导师碑因自带立柱与台阶触发「考场被占用」卡死玩家的问题，并同步排查 1～5 转全部考试。",
        "调整前　导师碑周围 8 格内只要有任意实体方块即拒绝开考；开考后教官与靶子按固定坐标偏移摆位可能卡进墙体。",
        "调整后　改为只要导师碑周围 8 格内存在可用 2 格净空落脚点即可正常开考；1～5 转全部考试（武道传承、正念双修、种族觉醒、神境考核）教官与靶子生成和移动摆位均自动吸附到最近净空位。"
      ]
    },
    {
      "label": "修行导师碑菜单汉化",
      "items": [
        "调整思路　清理菜单与提示中暴露的底层英文物品与觉醒标识。",
        "调整前　换主修材料显示 gold_ingot×8，邪恶龙觉醒提示包含 shadow_equilibrium。",
        "调整后　统一显示为「金锭×8」（同步覆盖铁锭、钻石、绿宝石、下界合金锭）及「邪龙平衡」觉醒。"
      ]
    }
  ]
},
  {
  "ver": "2.1.3-qy0.1.19",
  "date": "2026-12-27",
  "kind": "minor",
  "latest": false,
  "title": "12 月 27 日热修 · 那美克星防崩修复与西都 NPC 原神式沉浸对话（v91 / v84）",
  "highlights": [
    "修复传送那美克星渲染导师弗利萨闪退",
    "西都 11 位 NPC 升级原神式底部沉浸对话"
  ],
  "sections": [
    {
      "label": "修复传送那美克星渲染崩溃问题",
      "items": [
        "调整思路　彻底修复传送那美克星渲染导师弗利萨触发客户端闪退的严重问题。",
        "调整前　动画回调对实体类型直接强转，加载导师弗利萨尾巴动画时抛出类型转换异常导致闪退。",
        "调整后　全部 5 个动画回调改为安全类型判断，传送那美克星及其他任意星球渲染导师与非剧情实体时不再崩溃。"
      ]
    },
    {
      "label": "西都 11 位 NPC 升级原神式底部沉浸对话",
      "items": [
        "调整思路　告别西都 NPC 在左下角聊天框刷屏并与技能栏重叠的问题，提供更清爽的沉浸式交互。",
        "调整前　右键布里夫博士等西都 NPC 时直接向聊天框刷出多行文字并立刻强行弹出菜单。",
        "调整后　右键西都全部 11 位 NPC 时保持 3D 世界与面前角色可见，在屏幕底部展开通透渐变对话栏，支持平滑逐字显现、点击翻页，并在右侧提供悬浮选项按钮一键直达对应工坊、交易行、六座传奇团本或西都委托。"
      ]
    }
  ]
},
  {
  "ver": "2.1.3-qy0.1.19",
  "date": "2026-12-27",
  "kind": "major",
  "latest": false,
  "title": "万象星域 · 四大原创玩法、六座传奇团本与战术角色面板（v90 / v83）",
  "highlights": [
    "四大原创长线玩法（万象录/星域探索/武道羁绊/嘉年华家园）",
    "战术角色面板焕新（兼容手机横屏）",
    "六座传奇团本西都直开返城 & 11 遗迹支线补齐"
  ],
  "sections": [
    {
      "label": "四大龙珠原创长线玩法上线，O 键菜单一键直达",
      "items": [
        "调整思路　补齐覆盖探索、收集、角色羁绊与周末休闲的长线玩法闭环，全部接入 O 键对应分页，新老玩家零门槛体验。",
        "调整前　O 键菜单未提供全服图鉴成就、星域探索度、武道羁绊、西都周末嘉年华与胶囊家园入口。",
        "调整后　上线《龙珠万象录》（/qycodex，四卷 40 图鉴与 20 成就）、《星域探索度》（/qyexplore，五大星域 60 点位与十级神龙星坛）、《武道羁绊》（/qypartner，六位经典角色五级羁绊与 18 篇原创小传，原 /qybond 商店保留）、《西都周末嘉年华》（/qyfest，送奶冲刺/星海垂钓/界王答题）与《胶囊家园》（/qyhome，8 件展藏、周回馈与双向互助）。"
      ]
    },
    {
      "label": "角色属性面板战术视觉焕新（兼容手机横屏）",
      "items": [
        "调整思路　提升 V 键角色属性页视觉辨识度，并解决手机横屏加点按钮偏小的问题。",
        "调整前　V 键角色属性页为传统对称排布，手机 19.5:9 / 20:9 宽屏下触控热区偏窄。",
        "调整后　升级为战术倾斜风布局，保留全身 3D 角色模型与鼠标跟随，优化力量、速度、抗性、生命、气力、能量（气上限）六维层级并自适应放大手机横屏触控热区，原有加点公式不变。"
      ]
    },
    {
      "label": "六座传奇团本补齐、11 遗迹支线与大魔界防卡关",
      "items": [
        "调整思路　补齐全部六座传奇团本并打通西都主城开团返城，同时消除野外遗迹缺支线与大魔界导师碑卡关问题。",
        "调整前　传奇团本仅展示 4 座且无法在西都直接开团；11 座野外遗迹缺到访支线；大魔界界王神·辛对话静态。",
        "调整后　新增布罗利冰原与扎马斯未来裂隙（共 6 座），支持在西都主城直接开团并原路返城，O 键新增每周委托入口；新增 11 条野外遗迹到访支线（12/12 全覆盖）；界王神·辛按三段觉醒动态指路并附聊天栏「打开修行导师碑菜单」快捷按钮。"
      ]
    },
    {
      "label": "六项长线玩法同步开放（转世上限保持三转）",
      "items": [
        "调整思路　按版本进度开放已验证完成的互动与赛季玩法。",
        "调整前　合体气功、宿敌、见证、那美克争珠、三律法令与星愿季处于关闭状态。",
        "调整后　同步开启合体气功、宿敌系统、见证系统、那美克争珠（最低 2 转）、三律争衡与法令投票、星愿季。当前最高转世上限仍为三转，七星言灵（含出题擂台）与四/五转玩法暂未开放。"
      ]
    }
  ]
},
  {
  "ver": "2.1.3-qy0.1.18",
  "date": "2026-12-24",
  "kind": "minor",
  "latest": false,
  "title": "12 月 24 日晚间更新 · 怪物与首领战斗机制全面补齐（v89 / v82）",
  "highlights": [
    "副本/远征/世界首领/团本接入迎击弹反",
    "剧情首领普攻无连重三段轮换",
    "敌方气功伤害默认 0.75 倍（可热调）"
  ],
  "sections": [
    {
      "label": "副本、远征、世界首领与传奇团本接入迎击、弹反与破防",
      "items": [
        "调整思路　此前迎击（拼拳/拼波）、精准格挡弹反与破防增伤仅覆盖剧情怪与遗迹守卫，本次扩大到更多精英与首领战斗。",
        "调整前　地下城精英/首领、远征精英/首领、世界首领与传奇团本首领缺少统一的对拼提示与破防闭环。",
        "调整后　上述四类敌人全面接入拼拳（3 秒）、拼波（3.6 秒）、精准格挡弹反与破防（2 秒、受玩家伤害提高 10%）；普通原版怪、村民、导师与西都角色不受影响。同时修正眩晕清理误删角力波束的问题。"
      ]
    },
    {
      "label": "人形剧情首领普攻动作轮换与轻重节奏优化",
      "items": [
        "调整思路　解决剧情首领普攻盲随机容易连放同招的问题。",
        "调整前　每次挥击纯随机选招且动作速度一致。",
        "调整后　改为按实体顺序三段轮换且不连续重复，轻/中/重速度分别为 1.12 / 1.00 / 0.92 倍，覆盖全部五种风格；碰撞箱与伤害判定保持不变。"
      ]
    },
    {
      "label": "敌方气功伤害与玩家侧节奏对齐",
      "items": [
        "调整思路　与玩家气功伤害下调保持整体战斗节奏一致。",
        "调整前　敌方气功沿用 1.0 默认伤害倍率，缺少统一热重载开关。",
        "调整后　非玩家生物发射的气功伤害默认调整为 0.75 倍（支持服务端 0.25～2.0 热调，设为 1.0 还原）；不影响玩家气功、治疗与近战伤害。"
      ]
    }
  ]
},
  {
  "ver": "2.1.3-qy0.1.18",
  "date": "2026-12-24",
  "kind": "minor",
  "latest": false,
  "title": "12 月 24 日综合更新 · 普攻动作升级、西都主城 O 键入口与气功平衡",
  "highlights": [
    "空手 7 段连招与气武器动作升级",
    "确认命中星芒/双环与轻度微停",
    "O 键首页与世界探索新增西都直达"
  ],
  "sections": [
    {
      "label": "普攻动作多样性与打击手感升级",
      "items": [
        "调整思路　此前空手普攻与气武器、常规近战武器的出招轨迹较为接近，连击时缺少拳脚交替与发力层次，命中目标和挥空也缺乏直观区分。本次在不改动攻击距离、伤害倍率、前摇比例、按键操作与角色位移的前提下，全面升级空手七段套路、气武器与常规近战动作，并补齐确认命中后的视觉与轻度顿帧反馈。",
        "调整前　空手连段区分度有限，缺乏左右换势与拳脚衔接；气刃、气镰、天使杖、气爪枪与常规武器动作偏单一；命中与挥空缺少明确击中反馈。",
        "调整后　电脑端与手机端均须关闭游戏并重新启动更新器后进服：",
        "空手七段武道连招：右刺拳 → 左摆勾 → 右低扫 → 右上勾 → 左正蹬 → 左重拳 → 右气附魔终结（第七段需开启且达到 5 级「气附魔」时触发），连轮左右换势，疾跑首击与空战动作独立区分，攻击距离、判定范围与伤害数值完全保持不变。",
        "气武器与常规近战：气刃拆分横斩/反斩/突刺，气镰优化回扫，天使杖左右挥扫，气爪枪三段刺击，常规近战叠加腰肩发力表现。",
        "确认命中反馈与微停：仅确认命中目标时触发星芒/气浪/双环与轻度微停（挥空不触发），格挡、弹反、瞬步、闪避、换装与角力会立刻衔接清空。沿用设置内四条滑条可随时关闭，低画质或减少动效自动关闭新增粒子与微停。"
      ]
    },
    {
      "label": "O 键菜单新增「西都主城」与「星海工坊」直达入口",
      "items": [
        "调整思路　让玩家在 O 键终端首页与世界探索页都能一键直达西都新主城与星海工坊。",
        "调整前　O 键首页与世界探索页顶部缺少西都主城与星海工坊的快捷入口。",
        "调整后　O 键首页六宫格下方新增「西都主城 · 星海圣城」与「西都 · 星海工坊」双按钮快捷栏；O 键世界探索页顶部扩展为三列（遗迹探索罗盘 / 西都·星海圣城 / 西都·星海工坊），官方路径点清单同步收录两处坐标。"
      ]
    }
  ]
},
  {
  "ver": "2.1.3-qy0.1.18",
  "date": "2026-12-24",
  "kind": "config",
  "latest": false,
  "title": "12 月 24 日在线更新 · 新主城「西都·星海圣城」上线与星海工坊 NPC 就位",
  "highlights": [
    "西都六区主城实装（/spawn 直达）",
    "万能卡林仙人与 12 位龙珠导师就位",
    "布里夫博士等 5 位龙珠装备 NPC 与真实锻造台"
  ],
  "sections": [
    {
      "label": "新主城「西都·星海圣城」正式开放",
      "items": [
        "调整思路　此前主城仅以旧出生点过渡，缺少集中式的功能分区、龙珠导师聚集点与主城沉浸感。本次在出生世界无损实装六区完整版「西都·星海圣城」，将日常修行、装备养成、技能拜师、商街交易、武道擂台与团本入口整合在同一座龙珠世界观主城中，同时完整保留旧出生点原貌。",
        "调整前　输入 /spawn 传回旧出生平台；万能卡林仙人需前往卡林塔顶寻找，星海工坊与各类功能入口分散在不同界面与站点。",
        "调整后　输入 /spawn（以及新玩家首次入服）将直接落于「西都·星海圣城 · 日蚀广场」主城星盘，无需更新客户端：",
        "中央 · 日蚀广场与神龙圣殿：落脚正前方即见万能卡林仙人（全技能总管，原卡林塔顶同步保留）、布尔玛、丹迪、波波先生、占卜婆婆，正中设全服武道荣誉榜底座与真实神龙祈愿祭坛。",
        "西侧 · 星海工坊与万界商街：配备两台真实星际锻造台、工作台、高炉、两座本命星装实装展台，以及交易行、公会三环星图、星海食铺与胶囊矿材商行。",
        "东侧 · 天下第一武道大擂台：孙悟空与克林坐镇；南侧 · 胶囊重力特训港：武天老师、贝吉塔、特兰克斯、银河巡警加克与四星航线看板；北侧 · 界王神学宫与裂隙大厅：界王神辛、老界王神与四大传奇团本、无尽深渊入口。"
      ]
    },
    {
      "label": "龙珠世界观 RPG 装备 NPC 入驻星海工坊与神龙圣殿",
      "items": [
        "调整思路　本命星装、野外遗迹饰品、星际锻造台与祈愿祭坛突破构成当前核心装备体系，但在主城内缺少贴合龙珠设定的向导与一站式指引，新老玩家不易快速理清各环节分工。",
        "调整前　星海工坊与装备养成主要依赖手册或命令行查询，主城内没有对应的龙珠角色引导。",
        "调整后　五位龙珠世界观装备专题角色正式入驻西都，右键对话即可查看说明并直达功能界面：布里夫博士（本命星装直造/强化/洗练/旧装置换，打开装备向导）、胶囊装备科主任（六大星矿脉与每日 2 处轮换的 11 座野外遗迹饰品，打开世界探索）、皮拉夫工坊学徒（1 陨铁锭免费修理与脱战三套配装，打开星海工坊）、那美克星祭坛使者（0～5 转本命星装祭坛突破与转世压制规则，打开星海祈愿旅程）、胶囊矿材商行执事（星球矿材与四地原始特产兑换，打开矿材市场）。"
      ]
    }
  ]
},
  {
  "ver": "2.1.3-qy0.1.18",
  "date": "2026-12-24",
  "kind": "config",
  "latest": false,
  "title": "12 月 24 日在线配置调整 · 气功消耗与伤害平衡",
  "highlights": [
    "11 类气功分级减耗",
    "单发气功伤害合理收敛",
    "服务端热更新免重下客户端"
  ],
  "sections": [
    {
      "label": "气功招式气消耗与伤害全类下调",
      "items": [
        "调整思路　此前全系气功的消耗与伤害均沿用默认 1.0 倍率，常规招牌气功一两发即抽干能量（气上限），巨型气弹与爆裂大招甚至超出满管气量并倒扣生命；同时气功单发爆发偏高，叠加变身、专精与高转压缩后容易瞬间秒杀对手。本次按气功定位分级下调耗气与伤害，让轻中重各档招式都能顺畅出手，同时保留近战、打击技与护盾、治疗气功的战术空间。",
        "调整前　全部 11 类气功的消耗倍率与伤害倍率均为 1.0。常规气功波满蓄力单发消耗常超半管能量（气上限），巨型气弹与爆裂终结技单发消耗可达满管气量的数倍并易倒扣生命；单发爆发倍率普遍偏高。",
        "调整后　按气功类型分级生效，覆盖普通预定义气功、自创气功、星穹秘典、至尊气功、原初气功与超必杀气功招式（近战普攻与打击技不受影响）：",
        "轻型气功：小气弹耗气倍率降至 0.65、伤害倍率降至 0.75；激光耗气倍率降至 0.60、伤害倍率降至 0.75。",
        "中型技巧：气弹幕、气圆斩、贯穿光束耗气倍率统一降至 0.55，伤害倍率统一降至 0.70。",
        "主力爆发：中型气球、气功波耗气倍率统一降至 0.45，伤害倍率统一降至 0.65（满管能量下龟派气功可连发约 3 至 4 发）。",
        "护盾与领域：气护盾耗气倍率降至 0.45、效能倍率降至 0.80；范围领域耗气倍率降至 0.50、效能倍率降至 0.75。",
        "重型终结：爆裂大招耗气倍率降至 0.35、伤害倍率降至 0.60；巨型气弹耗气倍率降至 0.20、伤害倍率降至 0.60（大幅缓解高阶大招超载耗气过猛与倒扣生命的问题）。"
      ]
    }
  ]
},
  {
  "ver": "2.1.3-qy0.1.18",
  "date": "2026-12-21",
  "kind": "major",
  "latest": false,
  "title": "遗迹寻踪 · 传奇团本与三环星图",
  "highlights": [
    "11 座遗迹与 10 件饰品",
    "四座传奇团本",
    "三环星域和四地特产",
    "三转上限不变"
  ],
  "sections": [
    {
      "label": "更新与补偿",
      "items": [
        "2026 年 12 月 21 日 · 2.1.3-qy0.1.18 · 电脑端与手机端均须关闭游戏，重新启动更新器。",
        "北京时间 12 月 21 日 23:39:59 至 12 月 22 日 00:09:59 为本次更新补偿窗口，在窗口内上线可领 50 万训练点，每个账号一次。"
      ]
    },
    {
      "label": "从冒险大厅安排今天的修行",
      "items": [
        "调整思路　把当天能做的事和下一步入口放在一起，减少来回翻页。",
        "调整前　日常任务、活动时间和探索入口分散在不同页面。",
        "调整后　按 O 打开今日手账，从周历查看活动。师门、天下第一武道会和全服元气弹借气随本版开放，活动按周历时间参加。脱战后可在修行工坊保存三套配装，每个角色单独记录，换装仍需持有对应装备。"
      ]
    },
    {
      "label": "跟着编年史继续剧情",
      "items": [
        "调整思路　让回归玩家能接上已有任务，也让对话留在场景里。",
        "调整前　回看旧任务时，需要自己对照章节、人物和目的地。",
        "调整后　在任务簿点「编年史」，沿四条故事线、五章内容追踪下一目标。16 位角色配有对话剧本，悬浮对话可直接转到追踪。11 组剧情建筑更新。西都规划包含六区和 45 个定位点，实际开放区域以游戏内传送入口为准。"
      ]
    },
    {
      "label": "每天两处遗迹，五套项链和护符",
      "items": [
        "调整思路　让探索有明确方向，让掉落的饰品能长期培养。",
        "调整前　探索页没有每日轮换的遗迹目标，也没有这十件遗迹饰品。",
        "调整后　世界探索的罗盘每天从 11 座遗迹中选两处，按北京时间轮换。留意附近的先遣队和首领奇遇。木桶可开出项链，亲手击败遗迹首领可获得护符。首次收取绑定角色，历史最高等级达到 150 级后可佩戴。卸下后可在星际锻造台强化至 +10、刷新词条或修理。"
      ]
    },
    {
      "label": "四座传奇团本与周首通",
      "items": [
        "调整思路　让小队既有配合目标，也能分清每周奖励和永久称号。",
        "调整前　普通副本没有这四场独立的机关战，也没有对应的全服首通记录。",
        "调整后　1 至 4 人可挑战弗利萨宇宙旗舰、沙鲁游戏浮空擂台、界王神界圣域和三魔眼王座，每场限时 20 分钟。按通关时间计算，每周一零点刷新各本奖励。每人每本每周结算一次，首次参与最终战并通关还可取得称号。"
      ]
    },
    {
      "label": "迎击、弹反与破防",
      "items": [
        "调整思路　让近战和远程玩家都能读懂敌人的出招时机。",
        "调整前　面对守卫蓄力，难以判断何时迎击、何时追击。",
        "调整后　遇到角力提示，迎面发射气功波或贴身拼拳，连点攻击，在金区再按一次。命中瞬间精准格挡有机会弹反气弹。看到破防提示再追击，适用首领破防期间受到的玩家伤害提高 10%。可在设置关闭角力侧视镜头。"
      ]
    },
    {
      "label": "角色动作和招式表现",
      "items": [
        "调整思路　让玩家通过动作和发光部位区分不同对手。",
        "调整前　多位敌人和导师沿用旧模型与动作。",
        "调整后　更新 311 个角色模型与发光层，调整 142 招的表现。战斗时结合起手动作和屏幕提示判断时机。"
      ]
    },
    {
      "label": "公会三环星域",
      "items": [
        "调整思路　让成员出发前就能区分普通探索、殖民和主权争夺。",
        "调整前　原有星球入口缺少三环总览，难以比较各星用途。",
        "调整后　从公会大厅打开三环星图。内环用于常规探索，中环殖民星可按门槛认领建设，外环奇观围绕信标展开主权争夺。先查看目标星详情和开战时间，再组织跃迁。星域分红以材料为主。"
      ]
    },
    {
      "label": "四地特产、求购与价格保护",
      "items": [
        "调整思路　让缺货的人能主动出价，减少把单价填成整批价格的损失。",
        "调整前　买家主要等待卖家寄售，跨星球采购难以约定数量和价格。",
        "调整后　四地新增武道赤铁、阿吉萨灵晶、重力晶簇和魔界星核。集齐原始特产各 8 件可兑换「四星行者」。在星球交易行选样品发布求购，确认后托管祈子。按整批总价填写，超出保护价会触发熔断，请核对件数后重报。组队悬赏本次暂未开放。"
      ]
    },
    {
      "label": "武道名片与荣誉榜",
      "items": [
        "调整思路　让玩家更容易找到对手，也让首通小队和带新师父留下记录。",
        "调整前　分散的挑战记录无法在同一处对照，也不便从名片约战。",
        "调整后　打开武道名片发起切磋，双方确认后开始。荣誉榜分深渊试炼、传奇首通、邪影守擂和师门侠义四栏。首通队员共享团队名次，榜单按周期刷新。广场雕像的展示位置以实际场地为准。"
      ]
    },
    {
      "label": "转世进度",
      "items": [
        "调整思路　让新内容与现有养成进度衔接。",
        "调整前　最高开放至三转。",
        "调整后　当前上限仍为三转。四转、五转、力量大会、五转神职与星愿季暂未开放。"
      ]
    }
  ]
},
  {
  "ver": "2.1.3-qy0.1.17",
  "date": "2026-12-13",
  "kind": "config",
  "latest": false,
  "title": "12 月 13 日热修 · 塔玛加米试炼与魔界回响",
  "highlights": [
    "三处试炼机关恢复",
    "每站 32 份魔界回响",
    "历史差额按站补齐"
  ],
  "sections": [
    {
      "label": "塔玛加米三道试炼",
      "items": [
        "调整思路　旧场地应能继续游玩，保留已经完成的立约与巡逻。",
        "调整前　藏杯、共鸣柱和符印可能提示机关暂不可用。",
        "调整后　修正三站共 11 个位置的校验。",
        "已经完成立约和魔界巡逻的角色不用重做。按 O → 我的修行，前往当前追踪的试炼场，等场地加载完毕后再右键中央召唤台，按任务提示继续。还在立约阶段的角色请先在驿站完成巡逻。"
      ]
    },
    {
      "label": "归营整备与旧奖励补发",
      "items": [
        "调整思路　三站的奖励应足够完成整备。",
        "调整前　七站奖励沿用到三站，实际只给 13、13、14 份。",
        "调整后　三站各发 32 份，合计 96 份。印核需求不变。",
        "仍在大魔界篇、尚未完成归营整备的角色，若已领过旧站点奖励，登录对应角色后会按站补齐。一星补 19 份，二星补 19 份，三星补 18 份，合计最多 56 份。无需重打或手动申请。背包满时请腾出空位，待发材料会继续发放。新奖励和补发不能重复领取。"
      ]
    },
    {
      "label": "后续勘察（尚未开放）",
      "items": [
        "调整思路　让勘察要求与可召唤目标一致。",
        "调整前　西里尔星与超级龙珠篇缺少勘察目标的召唤和记账入口。",
        "调整后　读完三块壁画，右键中央召唤台查看目标与费用，蹲伏右键依次召唤两场，靠近南侧报名参战。当前上限仍为三转。"
      ]
    }
  ]
},
  {
  "ver": "2.1.3-qy0.1.17",
  "date": "2026-12-13",
  "kind": "config",
  "latest": false,
  "title": "12 月 13 日热修 · 逆影魔境与界门立约",
  "highlights": [
    "立约后从中央召唤台继续",
    "分身显形与擂台保护"
  ],
  "sections": [
    {
      "label": "大魔界 · 界门暗号",
      "items": [
        "调整思路　让立约后的玩家有地方召唤巡守，击败后能继续一星任务。",
        "调整前　立约后缺少召唤入口，击败巡守可能只拿到材料，勘察不推进。",
        "调整后　补上巡守召唤和正式参战记录。同一场不会重复结算材料。",
        "立约记录保留，不用重新对暗号。之前打过巡守但任务仍未完成的角色，请按下面的步骤再打一场。",
        "① 回到大魔界「界门暗号·传送大人立约」任务场地，找中央召唤台。立约用的是北侧中碑，召唤要回中央。",
        "② 空手普通右键召唤台，先看本次费用。确认后蹲伏右键，召唤成功才扣祈子，金额以游戏内提示为准。",
        "③ 往召唤台南侧走约 8 格，靠近魔界巡守报名。看到报名提示后留在场内，等 30 秒开战。已有巡守在报名时，直接靠近参加即可。",
        "④ 开战后亲自参战并击败巡守。符合参战要求后，系统会记录巡逻并自动交付勘察。按 O 打开「我的修行」，查看下一步的一星龙珠任务。",
        "还没立约的武道家，先右键北侧中碑领取暗号，按照提示顺序核对三座界碑，再回中碑蹲伏右键立约。"
      ]
    },
    {
      "label": "逆影魔境",
      "items": [
        "调整思路　让武道家看得见对手，也能放心在擂台上施展气功。",
        "调整前　部分玩家只能看见血条，气功还会打穿擂台。",
        "调整后　恢复邪恶分身和夺招战守卫显示，新增发光轮廓、随视角转动的箭头与距离提示。逆影魔境的地形不再受气功破坏，其他地图规则不变。"
      ]
    }
  ]
},
  {"ver": "2.1.3-qy0.1.17", "date": "2026-12-12", "kind": "major", "latest": false, "title": "武道修行 · 逆影魔境", "highlights": ["三转主线与师父指路", "邪恶分身", "魔界夺招战", "形态半身像"], "sections": [{"label": "本次重做", "items": ["调整思路　让每一转都有能亲手练的招式，让同伴的选择影响最后一战。", "调整前　转世后需要在多个页面找目标，技能树缺少形态对照，旧进度可能卡在魔界站点准备。", "调整后　主线接续当地师父的教学，技能树按种族和形态展示半身像。旧进度保留，可继续前往大魔界。副本挑战新增邪恶分身与魔界夺招战。"]}, {"label": "一、主线重做，转世后跟谁学？", "items": ["以前转世后，任务、传送和修行条件分散在几个页面。这次把本章目标、下一站、龙珠取得记录和祈愿条件放到了一起。重复的基础属性要求合并显示，实际门槛不变。龙珠按角色记录，祈愿时仍要带齐实物。", "一转 · 地球\n神龙许愿成功后接上那美克星篇。在金色祭座旁右键找龟仙人，背上龟壳，看准时机格挡、还拳，再护住徒弟。按 V 可以查看副职业修行。", "二转 · 那美克星\n跟大长老学着把气压到三成，避开侦察兵，救出村民。准备冲三转的玩家，回到地球后从「我的修行」找「前往大魔界」。此前卡在任务站点准备的旧进度已经保留。进入大魔界后再看任务簿，继续找守护者。", "三转 · 大魔界\n找界王神·辛参加「绝招试练」，借用本族绝招试试手，摸清分身的破绽，再决定专精点怎么花。借招只在练习中生效。", "三项练功每场限时 3 分钟，按角色记最快成绩，不扣每日首胜，也不发祈子和训练点。练功可以反复挑战。"]}, {"label": "二、师父指路，跟着金框走", "items": ["追踪主线后，先和当地引路人交谈，菜单会分步标出下一项。错过对话，下一站也能补听。正在追踪支线的玩家，可以到「我的修行」切回主线。学会舞空术、气感知时，会按你的实际键位提醒。", "在 O 大厅按 H，左右翻页，选择「跟我来」重看路线。也可以跳过单条或关闭自动提醒，不影响任务与奖励。"]}, {"label": "三、邪恶分身，和自己打一场", "items": ["从 O → 副本挑战 → 邪恶分身进入逆影魔境，限时 5 分钟。邪影会根据你平时的远近攻击、蓄力和弹反习惯出招。每挨 5 次攻击，它会针对你常用的打法防守约 3 秒。看到气盾就贴身打，看到反击提示就拉开距离放气功。", "在「逆影大厅」可自愿公开自己的邪影，离线时朋友也能挑战。可以更新或撤回。公开切磋没有经济奖励，不占单人首胜。"]}, {"label": "四、魔界夺招战，剩下的招式都归魔王", "items": ["点「魔界夺招战」直接单人开局。想组队就在「逆影大厅」招募，最多 4 人，满员或等满 30 秒出发。全程 18 分钟，包含招募和投票。", "四幕开战前各有两招，20 秒内左键投票。选中的招式全队共享，另一招归最终魔王。每幕重获 100 点影心，已选招式一直保留到本局结束。投票窗口关早了，回大厅可以重新打开。", "30 招里藏着 8 组组合。比如「崩拳＋回响」能打出裂空连拳，最终伤害额外提高 25%。魔王也能凑组合！看到红圈赶快离开，遇到双火线往侧面躲，蓝色风眼出现时要站进去。"]}, {"label": "五、首胜奖励怎么算？", "items": ["每天北京时间零点刷新。每个账号的邪恶分身和魔界夺招战各有一次首胜。按自己已解锁的最高地下城层数计算，最多取第 6 层。分身给该层普通怪祈子、训练点的 8 倍，夺招战给 24 倍。", "组队按每个人的进度分别结算，最终战至少命中 3 次并存活到胜利才有收益。重复获胜、失败或中途离开不额外发奖。"]}, {"label": "六、拳脚、形态树和角色面板", "items": ["普通攻击操作不变。在野外对同一只普通敌怪，精准格挡后还拳、普攻接打击技再出拳、拳气交替三击，分别让收尾一击提高 3%、4%、5%，共用 3 秒冷却。玩家对战不生效。", "V 角色页换上落日擂台，保留自己的全身模型和跟随鼠标转头。技能树加入按种族与形态显示的半身像。V → 设置可以调节出拳幅度、气武器持姿、命中气浪和重音。想看连招和副职业提示，在 O → 设置里开启。", "遇到异常，请带上角色名、发生时间、所在星球、任务名和截图反馈。祝大家首战告捷！"]}]},
  {
    ver:'2.1.3-qy0.1.16', date:'2026-12-09', kind:'major', latest:false,
    title:'全种族被动平衡重做（调整前后对照）、被动面板可视化与跨系统冲突修复',
    highlights:['冰冻恶魔重做（+气功节能/-35%气耗）','全种族同步能量气上限加成','P键实时被动面板与UI热修'],
    sections:[
      {label:'冰冻恶魔平衡重做（调整前 → 调整后）', items:[
        '<b>调整思路</b>：旧版只减近战体力不减气功耗蓝，且进化/残血不加能量（气上限），导致放不出几个气功就空蓝。本次保留慢热与残血爆发特色，收敛极限滚雪球幅度，补齐气功节能与能量（气上限）同步成长。',
        '<b>自然进化</b>：每 25 分钟 +10%（时光屋 +20%）力量/速度/气力（上限 +200%）不变；<b>新增</b>按输出增幅 <b>50% 比例同步提升能量（气上限 +100%）</b>；死亡保留 70%。',
        '<b>危险疾速</b>：由「每损 1% 血速度与战力 +0.5%（最高 +50%）」调整为「每损 1% 血打击与气功威力 <b>+0.25%（上限 +25%）</b>，并随损失生命提供最高 <b>+20% 移速与 +20% 攻速</b>」。',
        '<b>帝王节能</b>：<b>新增气功技能消耗 -35%</b>；近战攻击体力消耗由 <b>-50% → -30%</b>；TP 获取额外加成保持生效。'
      ]},
      {label:'其他五大种族被动同步调整（调整前 → 调整后）', items:[
        '<b>赛亚人</b>：赛亚人之怒（<90% 血最高 +85% 输出）与濒死强化（≤25% 血叠层永久成长）均<b>新增同步提升能量（气上限）</b>（怒气按输出增幅 50% 折算；濒死将能量纳入成长池），P 键面板实时显示层数、效率与冷却。',
        '<b>地球人</b>：潜能爆发（小键盘 0，最高 ×2.1 输出）<b>新增按增幅 50% 同步提升能量（气上限）</b>；补全 <code>humanrevamp</code> 识别，统一气回 +25%/+50%、气耗 -25%/-50% 与满气增伤说明。',
        '<b>那美克星人</b>：重生传承（上限 +50%）<b>新增按 50% 比例同步提升能量（气上限 +25%）</b>；同化（回 35% 血 + 七项原始属性 +15%）覆盖能量，补全 <code>namekianrevamp</code> 技能路由。',
        '<b>生化人造人</b>：精炼/适应<b>新增按 50% 比例同步提升能量（气上限）</b>；完美 DNA 同步继承调整后的四族被动（含 -17.5% 气耗、-15% 体力消耗、+10% 移速/攻速、+12.5% 威力与细胞回血）；修复 <code>bioandroidrevamp</code> 尾吸双端失效与小额回血被吞。',
        '<b>魔人</b>：魔人吸收复制属性池由 5 项<b>新增纳入能量（气上限）</b>（力量/速度/气力/防御/体力/能量），死亡保留比例明确为 <b>70%</b>；可在 P 键面板融合 2 名玩家吸收形态。'
      ]},
      {label:'界面可视化、按键与跨系统冲突修复', items:[
        '<b>实时被动面板与 UI 热修</b>：<code>PassivesScreen</code> 默认快捷键由与深渊试炼冲突的 <code>K(75)</code> 改为 <b>P(80)</b>，并在 V 面板种族名下新增「种族被动」按钮、技能页右上角新增「实时被动面板」按钮；修复 V 面板右侧「专精点」与「战力」在 <code>centerY+54</code> 重叠遮挡问题，统一技能页全 6 族被动说明。',
        '<b>战斗与格挡</b>：修复伤害缓存覆写与擂台伤害强制介入导致格挡/弹反失效，修复瞬移反击伤害异常（<code>120% → 20%</code>），修正灵能师/牧师持续时间与决斗者弹反反弹。',
        '<b>成长/TP/形态</b>：修复 TP 二次叠乘与技能点退款膨胀、属性加点折扣与 Astra 困难门禁冲突、移速/飞行惩罚抵消、自在/自我极意双倍倍率/熟练度与瞬变绕过门禁、退变/吸收强套问题，补充 <code>dmzsparking</code> 动画并清理 19 个失效底层模块。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.1.15', date:'2026-12-07', kind:'major',
    title:'四转/五转剧情建筑、自在极意流光气焰与神性星装扩展',
    highlights:['四转天青残垣','五转至高神域','自在极意复合流光气焰'],
    sections:[
      {label:'玩法与世界内容', items:[
        '新增四转「天青残垣（<code>cerulean</code>）」与五转「至高神域（<code>super</code>）」剧情任务线，以及对应专属世界建筑、约 1,000 格环形站点间距、地形准入策略与防破坏保护。',
        '「自在极意功（<code>qyinstinct</code>）」L1–L5 切换为 <code>composite</code> 复合光丝 + 流光气焰表现。',
        '强化星海本命星装星符（StarRune）战斗与锻造体系；完善神性（Divinity）与印记系统，新增无尽神域楼层。',
        '扩展回廊词缀、虚影试炼奖励、世界 Boss 与晋升特效；同步更新《星海修行手册》中英文条目。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.1.14', date:'2026-12-05', kind:'major',
    title:'客户端帧率专项优化与基础体验整合',
    highlights:['粒子与光环帧率优化','HUD/实体渲染降载'],
    sections:[
      {label:'性能优化', items:[
        '客户端 P0 + P1 帧率专项优化：显著降低粒子、光环、HUD、实体渲染与客户端 tick 热路径开销，在不降低视觉质量的前提下提升团战与高特效场景帧率。',
        '同步整合碰撞检测、AI 寻路、巨人渲染边界（<code>GiantRenderBounds</code>）与存储管理器稳定性优化。'
      ]}
    ]
  },
  {
    ver:'配置开放三转', date:'2026-12-03', kind:'config',
    title:'正式开放星海三转与大魔界主线',
    highlights:['maxAvailableTier → 3','3-5 转倍率调优'],
    sections:[
      {label:'配置与开放进度', items:[
        '服务端转世开放上限由 2 转提升至 <b>3 转</b>，正式开放大魔界主线、三转试炼与本命星装 3 转突破（纯服务端配置变更，无需更新客户端）。',
        '同步调整七大种族 3–5 转原创转世形态的主属性倍率与基础消耗，1–2 转保持不变。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.1.13', date:'2026-12-02', kind:'major',
    title:'星海本命星装重构、三转技能视觉与人造人转世形态',
    highlights:['9 件套星装 +60 突破','9×6 星际锻造台','人造人 1–5 转形态'],
    sections:[
      {label:'星海工坊与技能', items:[
        '<b>本命星装全面重构</b>：工作台直造 9 件套一路穿到底（可多套备用）；潜行右键祈愿祭坛无损突破上限（<code>+10 → +60</code>，全套属性上限升至 90 万级别）。',
        '<b>星际锻造台 9×6 四页签</b>：支持强化、锁槽洗炼方向、流星锭免费修理；祈子（0.5%）/愿子（100% 必出）抽取至尊词条并全服播报；旧版 E0–E6 支持一键无损置换，跨转穿戴新增红字压制标注。',
        '补齐七族三转主被动技与共振特效（四/五转可继承）；开放人造人改造人类 1–5 转形态；三转默认等级门槛调至 <code>80,000</code>；同步手册与 JEI 中英文提示。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.1.12', date:'2026-11-30', kind:'major',
    title:'转世专精体系（M1–M8）与手册/工坊指引修正',
    highlights:['转世专精账本与超载','极意粒子预算','防重放修复'],
    sections:[
      {label:'系统与修复', items:[
        '实装转世专精点数账本、路线强化、气功专精与超载释放，并搭建三至五转章节契约与印记系统。',
        '增加自在极意粒子预算控制，减少长时间特效卡顿；修复技能点/TP 精确报价偏差、专精点跨操作重放及扣点保存问题，神境下线自动清理。',
        '修正星海工坊与 JEI 中的近战优先培养指引。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.1.11', date:'2026-11-27', kind:'major',
    title:'地下城 10 层与 4 倍封顶、美食图鉴上线及旧版回退修复',
    highlights:['地下城 1 小时 4 倍封顶','美食收集图鉴','移除 reforgedplaymod'],
    sections:[
      {label:'玩法与修复', items:[
        '地下城固定 10 层推进，时长收益调整为 1 小时线性 <code>1.0x → 4.0x</code> 封顶（守关者 10 倍奖励不变）。',
        '《星海修行手册》新增实时「美食收集图鉴」页（<code>/qyguide food</code>），展示农夫乐事收集进度、永久全属性加成、里程碑与 6×3 交互筛选网格。',
        '修复此前版本漏合的 1–5 转自在极意/自我极意、冰冻恶魔线性形态/光效、虚拟在线、TP/属性宝石停用、<code>/list</code> 与切维保护问题，并移除 <code>reforgedplaymod</code>。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.1.10', date:'2026-11-24 ~ 25', kind:'major',
    title:'美食炼气、长线赛季玩法、星海工坊与 11-25 紧急热修',
    highlights:['23 道美食炼气料理','武道会/元气弹/师门/悬赏','JPMS 与言灵热修'],
    sections:[
      {label:'主要更新（11-24）', items:[
        '启用农夫乐事「美食炼气」分类、招牌菜效果与客户端悬浮提示；O 键商城「美食专区」上架 23 道料理。',
        '整合武道会、元气弹、那美克争珠、师门、七星言灵每日、三律法令、悬赏、回廊、残像、宿敌、见证册与羁绊/名片/神职系统。',
        '星海工坊新增装备强化、项链配方与 JEI 提示，同步上线帕秋莉《星海修行手册》。'
      ]},
      {label:'同版热修（11-25）', items:[
        '修复客户端启动 JPMS 分包冲突崩溃（无需停服）。',
        '修复服务端通关「七星言灵 · 每日一句」发放 5,000 祈子时的 <code>NoSuchMethodError</code> 崩服问题。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.1.9', date:'2026-11-16 ~ 23', kind:'major',
    title:'V 面板/愿子商城、深渊飞升、二转减负与防刷修复',
    highlights:['至尊/原初/超必杀八式','一二转门槛大幅下调','0% 气释放防刷'],
    sections:[
      {label:'核心更新与热修', items:[
        '上线 V 面板 Alt 界面、愿子商城、至尊气功、原初气功、超必杀八式（zenith）、气焰 Nova 三式与 O 面板冒险大厅重构；完善深渊「更下一层楼」机制。',
        '一转总基础属性门槛由 60 万降至 <b>6 万</b>，二转由 120 万降至 <b>12 万</b>；移除二转主修传承 L0/10 强制卡关要求；那美克生态调查碑支持原版水桶。',
        '修复地下城 0% 气释放刷 100% 祈子漏洞，按全程加权气释放比例缩放奖励，并补全守关者抬升倍率。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.1.8 / 0.1.5', date:'2026-11-08', kind:'major',
    title:'形态线整合、大魔界适配与灵魂惩罚者热修',
    highlights:['商店/限定/线性形态线','天象六式与大魔界','灵魂惩罚者崩溃热修'],
    sections:[
      {label:'更新与修复', items:[
        '整合形态线（商店 + 限定 + 线性）、天象六式、控制打击技、专精、大魔界三转适配、二三转旧任务场地升级与在线奖励称号。',
        '同日客户端热修修复释放「灵魂惩罚者（Castigador）」时尖刺渲染数组越界崩溃。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.0.93 ~ 0.0.94', date:'2026-10-23', kind:'major',
    title:'魔封波试炼、星位科技建筑与日月潮汐仪式光效',
    highlights:['1–4 人魔封波试炼','35 处星位科技建筑','1–3 转仪式光效'],
    sections:[
      {label:'更新内容', items:[
        '上线 1–4 人组队「魔封波试炼」（三项准备挑战、Boss 预警、协作封印与成绩结算）。',
        '五章 35 处新星位采用科技建筑；更新日月潮汐与转世祈愿仪式 1–3 转差异化表现，并升级组队桥接支持。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.0.82 ~ 0.0.90', date:'2026-10-17 ~ 21', kind:'major',
    title:'深渊试炼、星海一转开放、副职业与 54 形态专精',
    highlights:['深渊试炼（K/O 面板）','七族 35 转世形态','初始等级上限 100,000'],
    sections:[
      {label:'阶段里程碑', items:[
        '<b>qy0.0.90（10-21）</b>：上线副职业、54 个形态专精、被动触发反馈、升级特效与正念/战斗界面更新。',
        '<b>qy0.0.84（10-17）</b>：星海旅程指引与转生等级上限补丁，初始等级上限由 50,000 提升至 <b>100,000</b>。',
        '<b>qy0.0.83（10-17）</b>：深渊试炼二轮——那美克友军雇佣、8 件遗物兑换、K/O 试炼面板、圣所方向指引与战利品出售。',
        '<b>qy0.0.82（10-17）</b>：深渊试炼随机场景上线，修复 9 处实体遍历崩溃，上线 <code>QyUpdateCare</code> 维护 50 万 TP 补偿插件。'
      ]}
    ]
  },
  {
    ver:'2.1.3-qy0.0.64 ~ 0.0.75', date:'2026-10-04 ~ 14', kind:'config',
    title:'早期基建：修行之道、摸金五区域、巅峰赛、公会战与星海工坊',
    highlights:['修行之道引导','摸金/巅峰/公会战','215 件星海装备'],
    sections:[
      {label:'早期里程碑汇总', items:[
        '<b>10-14</b>：开放普通装备战利品回收（排除星海工坊自造装备）。',
        '<b>qy0.0.74–0.0.75（10-11 ~ 12）</b>：正式开放星海 RPG 修行（215 件装备破损保留/维修、共鸣阵基座、节点账本性能优化）。',
        '<b>qy0.0.71（10-06）</b>：混血赛亚人、祈愿祭坛多方块、生活玩法（仙豆园/栽培人/摩托）、摸金五区域、巅峰赛与公会战框架。',
        '<b>qy0.0.64–0.0.69（10-04）</b>：「修行之道」成长引导任务树与拟态章节 TP 学习上线。'
      ]}
    ]
  }
];
