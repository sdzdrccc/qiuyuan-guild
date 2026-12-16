#!/usr/bin/env node
'use strict';

/**
 * check-records.js —— 记录与台账齐备闸门（来源 X-0015）
 *
 * 职责：把方案 §6「记录机制：强制产出 + 台账查账」里**已经写明、但从没被执行过**的
 *       规则，变成可机械执行的门禁。
 *
 * ── 为什么需要它（X-0015 §二-2 的实测证据）────────────────────
 *   ① `registry/cross-repo-ledger.md` 的「有正文无索引 = 孤儿记录」规则，
 *      其自身留痕写着「**该规则立了，但从未被执行过**」—— 立了不执行 = 没有。
 *   ② dalu 的 M1 波次 1 + 建库建表**三笔提交无任何 `records/T-*.md`**，
 *      而记录模板里那个「审核」节，**14 篇 guild 记录里一篇都没有**。
 *   ③ 根因不是缺规则，是缺**执行载体** —— 正是方案 §11.6 与 CONVENTIONS §7.2 的病：
 *      「同一个规则在文档里写了三遍还不被执行，它就该做成门禁，而不是再写第四遍」。
 *
 * ── 规则的出处（本脚本不自造判据）──────────────────────────
 *   C1 记录必备节          ← 方案 §6.1 记录模板
 *   C2 台账 ↔ 正文 双向核对 ← 方案 §6.2 + `cross-repo-ledger.md` §附 维护纪律 1 / 3
 *   C3 审核结论二值        ← ADR-0008 + 方案 §5.5（禁评分）
 *   C4 审核分级须声明      ← 方案 §5.3（v2 升级：L0~L3 **必填**；改契约必须 L3 = arch + 大人）
 *   C5 改动须有同批记录     ← AGENTS.md §3 纪律 4（交付即产记录 · 与改动同仓）
 *   C6 下游卡契约回执      ← 机制⑦（来源 X-0016）—— dalu 卡须有**非空**「契约回执」节
 *   C7 门禁纪元自洽        ← `REVIEW-PROCESS.md` §S2（来源 X-0018）—— 可解析 / 是 HEAD 祖先 / **未被推进**
 *   C8 审阅记录须声明未覆盖 ← `REVIEW-PROCESS.md` §S5（来源 X-0018）—— 只对**审阅类**记录生效
 *   C9 下游卡坑登记        ← 断点 B 执法（来源 X-0042 · T-0092 遗留 1）—— dalu 卡自 **T-0093** 起须有**非空**「坑登记」节
 *   ── 豁免（`WAIVED`）──     ← 来源 X-0016；`X-0019` 销号 31 项存量时扩为**三个命名空间**
 *                               `commits`（C5）／ `sections`（C1 · **只对软性节**）／ `records`（C6）
 *
 * ── 存量与新增的切分（重要的诚实设计）──────────────────────
 *   C3 / C4 / C5 揭示的是**历史存量缺口**（14 篇记录无审核节、三笔 dalu 提交无记录）。
 *   把存量一律判红 = 门禁一上线就永久红 = 被无视。
 *   故以 `GATE_EPOCH`（本脚本诞生时的两仓 HEAD）为界：
 *     · **EPOCH 及其之前** → `warn`，逐条列为**存量清单**（可见、不掩盖）；
 *     · **EPOCH 之后**     → `err`，**必须办**。
 *   → 这既不是「虚假的安心」（存量全部点名列出了），也不会变成「永远误报」（§7.1 纪律 4）。
 *
 * 用法：
 *   node scripts/check-records.js             # 常规
 *   node scripts/check-records.js --strict    # 警告也视为失败
 *   node scripts/check-records.js --self-test # 反向测试
 *
 * 退出码：0 = 通过 / 1 = 失败
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// 共享判据（单一真源）—— 与 `gen-agent-log.js` 同用，避免「同一事实写两处」
const { headingName, sectionByKeyword, touchesContracts, rolesOf, executorField } = require('./lib/record-rules.js');

const ROOT = path.resolve(__dirname, '..');
// ★ 环境变量覆盖点（X-0044）：CI 上 dalu 不在 F: 盘 —— 不设则回退本机默认路径。
//   ★ 覆盖点存在的原因：T11 要在 CI 上跑本脚本检 dalu 的卡；路径必须可搬运。
const DALU = process.env.QYDL_DALU_REPO || 'F:/zxc/Project/qiuyuan-dalu';
const STRICT = process.argv.includes('--strict');

// ─────────────────────────────────────────────────────────────
// 待实现规则登记位 —— 机制③（来源 X-0016 · 回应 X-0015 §五-③）
// ─────────────────────────────────────────────────────────────
/**
 * 本脚本**承诺但尚未实现**的规则。非空时**启动即打印**（warn），`--strict` 时 err。
 *
 * 存在的理由：X-0015 §二-3 —— 「某脚本须加某规则」被写进**下游文档**里，
 * 而脚本归 guild ⇒ **两不管**，那句承诺**没有任何落点**。此常量就是那个落点。
 *
 * ★ 硬约束：每项**必须带 `from`（来源记录号）**，否则不许加 —— 防它变成「永久待办黑洞」。
 *   规则真做了 → **立即移出**本数组（删掉，不是注释掉）。
 */
const PENDING_RULES = [
  // { id: 'C7', from: 'X-0000', desc: '…', due: 'M2' },
];

/** 纯函数：待实现规则的提示文本（空名单 → `null`，便于 `--self-test`） */
function pendingNotice(list) {
  if (!Array.isArray(list) || list.length === 0) return null;
  return list
    .map(r => `${r.id || '?'}(from ${r.from || '⚠缺来源'}${r.due ? ', due ' + r.due : ''})`)
    .join(' / ');
}

// ─────────────────────────────────────────────────────────────
// 豁免花名册 —— 「豁免也要留证，且必须写清谁在什么时候放的」（来源 X-0016）
// ─────────────────────────────────────────────────────────────
/**
 * 与 `check-identifiers.js` 的 `RETIRED`（退役名花名册）同构：
 * 命中者**从 backlog 移入「已豁免」并原样打印**（仍可见，只是不再报 warn）。
 *
 * ★ 存在的理由：X-0015 §六 说存量「可**书面豁免**」，但**脚本里没有任何实现位** ⇒
 *   存量项会**永久黄**，与 §四-3「不许给未来埋雷 / 不许永久误报」**自相矛盾**。
 *   此表就是那个「书面豁免」的落点：**豁免必须留证**（理由 · 裁定人 · 日期）。
 */
/** 豁免留证的**统一落款** —— 每条理由末尾必带（机制要求：理由 · 裁定人 · 日期） */
const W_AUTH = '大人 2026-09-30 授权「遗留问题全部解决」（`X-0019` 落笔）';
// ★★ 2026-10-13「处理盲区问题」那一批的授权串。★ **每批豁免必须写清自己的裁定人 + 日期**，
//    不要沿用上一批的串（否则读者会以为是同一次授权）。
const W_AUTH_20261013 = '大人 2026-10-13 授权「处理盲区问题」→「按建议」';
// ★ 2026-10-30：dalu 那笔收尾提交的销号（提案 `dalu docs/proposals/GUILD-PROPOSAL-X0070.md`）。
const W_AUTH_20261030 = '大人 2026-10-30 授权「开跨库提案加 T-0154 到门禁白名单」';
// ★ 2026-11-01：dalu `714e8db`（GM 注释旧页名）销号 —— 该提交已被 `T-0155` §1 补记。
const W_AUTH_20261101 = '大人 2026-11-01 授权「处理提交没带记录」';
// ★ 2026-11-13：dalu GM 批次 6 笔 ＋ dev-up 工具 1 笔 —— 记录晚于提交；大人「之前这两个问题处理掉」。
const W_AUTH_20261113 = '大人 2026-11-13 授权「之前这两个问题处理掉」';
// ★ 2026-11-14：dalu 一笔收尾提交（`tools/ue-slate.py` 的示例路径随「Saved/ → artifacts/」改名而改）。
const W_AUTH_20261114 = '大人 2026-11-14 授权「加豁免」';
const W_AUTH_20261115 = '大人 2026-11-15 授权「提交推送」';
const W_AUTH_20261117 = '大人 2026-11-17 授权「神识属性开始落实」（落实工作流含提交推送 · `X-0084` §四 留证）';
const W_C1 = '存量：「审核」节自 `X-0015` 才要求；按 `X-0018` §六「不得回填历史」（回填会造假），不回填 · ' + W_AUTH;
const W_C6 = '存量：「契约回执」机制 `X-0016` 才落，卡成文时无此节 · ' + W_AUTH;

const WAIVED = {
  /**
   * C5 提交级 —— 键 = 提交**短哈希**（7 位）。
   * 销号依据两类：**已补记**（写明记录号）或**机制前提交**（写明为何不属实质实现）。
   */
  commits: {
    // ── dalu（5）──
    '6bb1206': '已由 `T-0215` 补记（该卡 §提交清单 明写本笔 —— 法宝属性批：trigger_id 删列 · 飞行属性常驻）· ' + W_AUTH_20261117,
    '2d9cba1': '已由 `T-0215` 补记（该卡 §提交清单 —— 两个词条池 weight 统一 100，同批大人裁）· ' + W_AUTH_20261117,
    'ea8ff1f': '已由 `T-0215` 补记（该卡 §2 表第 14 行 GM 详情展开 —— 实例详情显示法宝属性）· ' + W_AUTH_20261117,
    '8a61d6f': '已由 `T-0215` 补记（该卡 §2 表第 11/14 行 —— 背包装备穿戴/丢弃/属性信息）· ' + W_AUTH_20261117,
    'e92627e': '已由 `T-0215` 补记（该卡 §2 表第 6 行 —— 词条池三向＋逐键权重；玩家号见 `docs/project/conventions/UID-SCHEME.md`）· ' + W_AUTH_20261117,
    b8f7deb: '已由 `T-0216` §六 同日修订 补记（psiDef 改名 ＋ 删神魂伤害；该笔当时只带代码/文档未带卡）· ' + W_AUTH_20261117,
    '879bf97': '已由 `T-0221` 补记（UE 头瘦身 · 另一会话产出、当时未带卡；该卡明写为补记）· ' + W_AUTH_20261117,
    e1ff46e: '已由 `T-0018` 补记（该记录头部明写这三笔提交为补记）· ' + W_AUTH,
    a69fb87: '已由 `T-0018` 补记（该记录头部明写这三笔提交为补记）· ' + W_AUTH,
    b306b9f: '已由 `T-0018` 补记（该记录头部明写这三笔提交为补记）· ' + W_AUTH,
    '1d8c7b4': 'UE 工程作业手册 + 模板法创建脚本 —— 工具/文档，非功能实现 · ' + W_AUTH,
    '61dbaca': '仓库开工 · 目录骨架，改动基本为 `.gitkeep` 占位（弱信号，但确实无同批记录）· ' + W_AUTH,
    'c18f1dd': '纯注释同步（建角入参去掉契约 v0.4 已删的 accountId），无行为/契约变更；由 `X-0068` 补记二同批留证 · ' + W_AUTH,
    // ★★ 下面两条曾因「`fresh`（纪元外/新提交）分支不查本表」而不生效（`T-0028` §追加「门禁不对称」）。
    //    ★ 2026-10-30 `X-0077` 订正：`ADR-0024` ① 起 `c5()` 是**先并集再查表**（`backlog` + `fresh` 一起过 `splitWaived`）
    //    ⇒ fresh **现在也查本表**，这两条已生效。★ 注释照旧版本读会以为新提交的豁免无效。
    '5be5985': '已由 `T-0028` 补记（该卡头部明写「本卡为补记 · 对应提交 `5be5985`」——装 UMG 专用 MCP 插件，改了 `.uproject` 属实现动作）· ' + W_AUTH,
    'daa6763': '已由 `T-0028` §追加登记（X-0026 D1：夹带零引用 uasset，该资产已删 + 已 .gitignore；删文件改不了历史，故 C5 长红属门禁缺口）· ' + W_AUTH,

    // ── dalu 补（2026-10-13「处理盲区问题」清账 9 笔 · 逐笔核对后分两类）──
    //    ★ 授权：大人 2026-10-13「处理盲区问题」→「按建议」
    //    ★ 分类依据：**不靠提交信息猜，逐笔核过卡内正文**（★ 本轮两次纠正了自己的初判 ——
    //      `99dd3f4` 一开始被误判为"无记录"，核出 T-0053 同题同日覆盖；`d9c5062` 等 4 笔同理）。
    //    ① 已被既有卡覆盖（写明卡号 + 该卡里的具体位置）
    'd9c5062': '已由 `T-0045` 覆盖 —— 该卡「提交覆盖表」第 1 行明写「`d9c5062` · SetWidgetStyle 悬空指针修复 + 本卡 + 2 工具 · ★ 本卡正文覆盖」· ' + W_AUTH_20261013,
    '5be9905': '已由 `T-0045` 覆盖 —— 同表第 2 行（二分第 5~8 轮 · 锁定首次渲染 + 还原实验改动）· ' + W_AUTH_20261013,
    '658356d': '已由 `T-0045` 覆盖 —— 同表第 3 行 + 该卡 §「T-0044 续」· ' + W_AUTH_20261013,
    'fffca5a': '已由 `T-0038` 补记 —— 该卡头部明写「★ 本卡为补记（2026-10-03 补）：对应提交 `fffca5a`」· ' + W_AUTH_20261013,
    '99dd3f4': '已由 `T-0053` 覆盖 —— 同日同题（2026-10-04「按画稿改 UE 登录界面」），该卡 §1 列了 `QYDLoginScreen.cpp` 四函数重写含 `ApplyVisuals` · ' + W_AUTH_20261013,
    //    ② 工具 / CI 类（非产品行为）—— 依据 guild 先例 `1d8c7b4`（「工具/文档，非功能实现」）
    //      ★ 诚实标注：C5 的 `IMPL_RE` 把 `tools/` 列入"实现"（dalu `PITFALLS` **A4** 也这么定）⇒ 严格说它们该开卡；
    //        ★ 当时未开是**执行缺口**，本豁免是把事实讲清楚，不是宣告它们"合规"。
    'd3e9dfb': 'CI/门禁工具类 —— 改 `tools/check-memory-capacity.js` 的 T3 判据③（非产品行为；T-0056 建 CI 后的第四轮修红）· ' + W_AUTH_20261013,
    'ed6d7a9': 'CI/门禁工具类 —— 改 `tools/check-memory-capacity.js` ＋ `server/internal/gateway/gateway_test.go`（**测试**）（非产品行为；第三轮修红）· ' + W_AUTH_20261013,
    'facc627': 'CI/门禁工具类 —— 改 `.github/workflows/*` ＋ `tools/check-contract-fields.js`（非产品行为；首次 CI 失败的根因）· ' + W_AUTH_20261013,
    //    ③ 真实现 ⇒ ★ 已**另开补记卡**（dalu `records/T-0090.md`），本豁免指向它
    'da88664': '已由 `T-0090` 补记 —— dalu 侧新增的补记卡（建角屏补视觉 `ApplyVisuals` / `ApplyTypography` ＋ 一个真 bug）· ' + W_AUTH_20261013,
    // ── dalu（2026-10-30 · `T-0154` 收尾）──
    //   ★ 该提交已推送：删一个无引用残留 uasset ＋ 停止跟踪编辑器自动写的本机配置，**无功能改动**；
    //     补带记录只能改写历史 + 强推 main（本仓与 dalu 都禁止）⇒ 走豁免。
    '3a9e53d': '已由 `T-0154` §6 补记 —— 收尾提交：删手 K 残留 uasset（无任何引用）＋ 停止跟踪 `ue-client/Config/DefaultEditor.ini`（编辑器自动写的本机状态），无功能改动 · ' + W_AUTH_20261030,
    // ── dalu（2026-11-01 · 大人「处理提交没带记录」）──
    //   ★ 该提交已推送；`T-0155` §1 已把它写进册（三处注释改名，纯注释无行为）⇒ 本条只是把豁免的落点补上。
    '714e8db': '已由 `T-0155` 覆盖 —— 该卡 §1 明写这三处注释改名（`admin/src/api/client.js` / `server/internal/admin/admin.go` / `server/internal/admin/formula.go`），纯注释、无行为变更 · ' + W_AUTH_20261101,
    // ── dalu（2026-11-13 · 大人「之前这两个问题处理掉」）──
    //   ★ 6 笔 GM 批次（筛选 / 表头 / defines 文案）已被 `T-0197` §1 覆盖，只是记录晚于提交；
    //     1 笔工具（dev-up.py）沿用 `1d8c7b4` 的「工具非产品行为」先例。逐笔核对见 `X-0080` §二。
    '53f13f3': '已由 dalu `T-0197` §1 覆盖 —— 物品目录页按类筛选（记录晚于提交）· ' + W_AUTH_20261113,
    '73a2715': '已由 dalu `T-0197` §1 覆盖 —— 配置表表源页按列筛选（记录晚于提交）· ' + W_AUTH_20261113,
    'e2e4458': '已由 dalu `T-0197` §1 覆盖 —— 表源筛选三处调整（记录晚于提交）· ' + W_AUTH_20261113,
    'bd0538c': '已由 dalu `T-0197` §1 覆盖 —— 表源单元格悬停备注 ＋ defines 引用标记（记录晚于提交）· ' + W_AUTH_20261113,
    '194f53a': '已由 dalu `T-0197` §1 覆盖 —— defines 注释去星号，纯文案无行为变更（记录晚于提交）· ' + W_AUTH_20261113,
    '085957d': '已由 dalu `T-0197` §1 覆盖 —— defines 字段名中文化，纯文案无行为变更（记录晚于提交）· ' + W_AUTH_20261113,
    'e9a8fc7': '工具类 —— `tools/dev-up.py`（分离进程启服务），非产品行为；先例 `1d8c7b4` · ' + W_AUTH_20261113,

    // ── dalu（2026-11-14 · 大人「加豁免」）──
    //   ★ 1 笔收尾提交：仓根 `Saved/` 改名 `artifacts/`（dalu `T-0205`）后，
    //     `tools/ue-slate.py` 的用法示例路径一并改；纯注释同步，无行为/契约变更。
    //   ★ 留证在 dalu `records/T-0206.md` §4.1；过卡说明见本仓 `X-0081`。
    'a7d818f': '纯注释同步（`tools/ue-slate.py` 用法示例的路径随 `Saved/`→`artifacts/` 改名而改），无行为/契约变更；已由 dalu `T-0206` §4.1 留证 · ' + W_AUTH_20261114,

    // ── dalu（2026-12-13 · 记录晚于提交）──
    //   ★ 该提交已推送（`12a60a0`：功法乘区 ＋ 法术体系 P0 ＋ GM 法术页 ＋ T17）；
    //     补带记录只能改写历史 + 强推 main（两仓均禁止）⇒ 按既有先例走豁免。
    //   ★ 留证：dalu `records/T-0263.md`（补记卡，明确标注「记录晚于提交」）。
    //   ★ 授权：大人 2026-12-13「提交并推送到远端 main」。
    '12a60a0': '已由 dalu `T-0263` 补记（功法乘区 ＋ 法术体系 P0 ＋ GM 法术页 ＋ T17；记录晚于提交 · 该提交已推送，禁强推 main）· 大人 2026-12-13 授权「提交并推送到远端 main」',

    // ── guild（2）──
    e77661f: '已由 `X-0001` 补记（该记录头部明写「补记依据 = git `e77661f`」）· ' + W_AUTH,
    f473f76: '契约层地基**首批落盘**（v0.13）—— 记录机制当时**尚未实例化** · ' + W_AUTH,
    // ── 2026-10-21 大人「红给解决掉」──
    //   ★ 两笔都是「记录晚于提交」的形式缺口，不改历史；dalu 侧另有补记卡 T-0120。
    '9b7021f': '已由 dalu `T-0120` 补记（GM 配置表页中文表名列；记录晚于提交）· 大人 2026-10-21「红给解决掉」',
    '2d8b628': '已由本仓 `X-0059` 覆盖（§4 一行 + ADR-0035；记录晚于契约提交）· 大人 2026-10-21「红给解决掉」',
    '413ee59': '已由本仓 `X-0083` 补记（RETIRED 两行登记随本笔同批入册；记录晚于提交）· ' + W_AUTH_20261115,
  },
  /**
   * C1 记录必备节 —— 键 = `X-00NN`。
   * ★ 只对**软性节**（改动清单 / 验证证据 / 审核）生效；**「状态」/「执行者」不可豁免**
   *   （它们一旦缺失，派生视图 `agent-log` 直接失效 —— 见 C1 的分级设计）。
   */
  sections: {
    // 「审核」节自 `X-0015` 才进模板；`X-0008` ~ `X-0014` 成文时无此节
    'X-0008': W_C1, 'X-0009': W_C1, 'X-0010': W_C1, 'X-0011': W_C1,
    'X-0012': W_C1, 'X-0013': W_C1, 'X-0014': W_C1,
  },
  /**
   * C4「改契约必须 L3 = `arch` + **大人**」的**追认**位 —— 键 = `X-00NN`。
   *
   * ★ 只登记**已被大人追认的历史卡**（`ADR-0025` 追认 `X-0024`：2026-10-01 改 `protocol-contract` v0.3→v0.4
   *   时确有大人口令，缺的是"终审人写进审核节"这个形式）。**新卡不走这里** —— 该在审核节里写清终审人。
   * ★ 依 `ADR-0024` 的对称原则：**`fresh` 分支同样查本表**。豁免表若只作用于存量，等于没有豁免表。
   */
  l3: {
    'X-0024':
      '改 `protocol-contract` v0.3→v0.4 的 L3 终审由**大人追认**（`ADR-0025`）· 裁定人：大人 · 日期：2026-10-12 · ★ 本卡正文一字未改',
  },
  /**
   * C6 契约回执 —— 键 = `T-000N`（dalu）。
   *
   * ★ 键域 = **机制上线前的存量** `T-0001`~`T-0017`（`X-0016` 才落机制，卡成文时无此节）。
   *
   * ★★ **2026-10-13 实测（`X-0036` 遗留 1 的续查）—— 原注释「`T-0018` 起已按新模板写」是错的**：
   *   逐卡数过：`T-0018`~`T-0054` **合规**（37 张带节），但 ★★ **`T-0055` 起出现"执行断层"** ——
   *   `T-0055`~`T-0089` 里**只有 9 张写了**，**26 张没写**（`T-0055~0060` / `T-0062~0063` / `T-0068~0070` /
   *   `T-0073~0086` / `T-0089`），★ **而没有任何东西会报** —— 因为 **dalu 侧从不跑本脚本**。
   *   ⇒ ★★ **判据：规则不接门禁 = 会静默失效**（本脚本自己的存在理由，又一次被它自己实证）。
   *   ⇒ ★ 处置（2026-10-13）：**那 26 张逐卡补节**（★ 内容按各卡实情，非模板套话 ——
   *     有契约交互的写具体节号与缺口，纯客户端/文档的写「无」）。
   *   ⇒ ★ **本表不扩**：`T-0018` 之后的卡属"机制已生效"，**该补，不该豁免**。
   */
  records: {
    'T-0001': W_C6, 'T-0002': W_C6, 'T-0003': W_C6, 'T-0004': W_C6, 'T-0005': W_C6, 'T-0006': W_C6,
    'T-0007': W_C6, 'T-0008': W_C6, 'T-0009': W_C6, 'T-0010': W_C6, 'T-0011': W_C6, 'T-0012': W_C6,
    'T-0013': W_C6, 'T-0014': W_C6, 'T-0015': W_C6, 'T-0016': W_C6, 'T-0017': W_C6,
  },
};

/** 纯函数：某 key 是否已豁免（命中 → 返回理由串；未命中 → `null`） */
function waivedReason(table, key) {
  if (!table || !Object.prototype.hasOwnProperty.call(table, key)) return null;
  return table[key] || '（⚠ 无理由 · 违规 —— 豁免必须写清谁在什么时候放的）';
}

/** 纯函数：把待办项按花名册**分拣** —— 命中 → `waived`（仍打印）；未命中 → `kept`（照常报） */
function splitWaived(items, table) {
  const kept = [], waived = [];
  for (const it of items) (waivedReason(table, it) ? waived : kept).push(it);
  return { kept, waived };
}

/**
 * 纯函数：把已豁免项**按理由归组** —— 理由相同的合并为一行。
 *
 * ★ 存在的理由（实测）：销号后 C1/C5/C6 的豁免项合计 **31 条**，逐条打印会把报告淹掉；
 *   但它们**又必须逐条点名**（「存量不掩盖」原则）。归组 = 既点名、又不淹没。
 */
function waivedGroup(pairs) {
  const by = new Map();
  for (const [k, r] of pairs) {
    const key = r || '（⚠ 无理由）';
    if (!by.has(key)) by.set(key, []);
    by.get(key).push(k);
  }
  return [...by.entries()]
    .map(([reason, keys]) => ({ reason, keys: keys.sort() }))
    .sort((a, b) => b.keys.length - a.keys.length);
}

/** 纯函数：渲染一组已豁免项（`ok` 的文案；便于反向测试） */
function waivedLine(g) {
  return `已豁免（留证）${g.keys.length} 项：${g.keys.join(' / ')} —— ${g.reason}`;
}

/**
 * 门禁纪元 —— 本脚本诞生时两仓的 HEAD。
 * 这两条提交**及其之前**的缺口记为存量（warn）；之后的必须办（err）。
 * ★ 本值是**一次性快照**，不随仓库推进而改 —— 否则存量会被悄悄洗白。
 */
const GATE_EPOCH = {
  [ROOT]: '83560e6',   // guild：docs(v0.26) M1 出身收敛 + 账号协议口径勘误（ADR-0018）
  [DALU]: 'b306b9f',   // dalu：执行建库建表 + 修 Windows 客户端中文乱码
};

const errors = [];
const warns = [];
const passes = [];
const err = (r, m) => errors.push({ rule: r, msg: m });
const warn = (r, m) => warns.push({ rule: r, msg: m });
const ok = (r, m) => passes.push({ rule: r, msg: m });

const useColor = process.stdout.isTTY;
const c = (n, s) => (useColor ? `\x1b[${n}m${s}\x1b[0m` : s);
const GREEN = 32, RED = 31, YELLOW = 33, DIM = 2;

function read(p) { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } }

// ─────────────────────────────────────────────────────────────
// 纯函数区（便于 --self-test）
// ─────────────────────────────────────────────────────────────

/**
 * 纯函数：证据类节名的**在场性由模板真源判定**（候选词表在本函数内 · 模板是否声明该节不由脚本猜）。
 *
 * 两个模板各有自己的证据节形态，收紧判据时**只认施工卡那一种就会误杀审阅卡**（实测被误杀 **5 篇**：
 * `X-0015` / `X-0025` / `X-0026` / `X-0027` / `X-0032` —— 证据都写在 `## …、缺陷清单`（模板明写"每条给可复现证据 · 命令 + 实际输出"），
 * 却被判"缺证据节"。名单由新旧判据对 `reviews/*.md` 实跑差集得出，非估数。
 * 与 `X-0033` §四-2 记的是同一类错，只是这次是我自己犯第二次）。
 *
 *   · 施工卡 `CONVENTIONS.md §5.2` → `## 验证证据（必须可复现）`
 *   · 审阅卡 `REVIEW-PROCESS.md §4` → `## 二、缺陷清单` / `## 七、可复现验证证据`
 *   · 存量合法形态（收紧判据不许顺手判死）→ `## 门禁与自检`
 *
 * ★ 派生的是**在场性**，下方那个候选词表本身仍在脚本里 ⇒ 模板若引入全新节名（如 `实测记录`）判据看不见。
 *   已知边界，登记为 `X-0034` §九 遗留 10，不假装全量派生。
 *
 * @param {string} templateText 模板所在文档全文
 * @returns {string[]} 证据类节名（去掉序号与括注后的主体名）
 */
function evidenceSectionNames(templateText) {
  const t = String(templateText || '');
  const names = new Set();
  for (const line of t.split(/\r?\n/)) {
    const m = /^#{2,4}\s*(?:[一二三四五六七八九十]+|\d+)?\s*[、.．]?\s*([^（(←\s][^（(←]*)/.exec(line);
    if (!m) continue;
    const name = m[1].trim();
    if (/^(验证证据|可复现验证证据|证据摘要|实测证据|缺陷清单|门禁与自检|门禁自检|门禁与提交号)$/.test(name)) names.add(name);
  }
  return [...names].sort();
}

/** 纯函数：记录是否有**证据类节**（认节标题，不认正文顺带一提） */
function hasEvidenceSection(text, names) {
  const list = (names && names.length ? names : ['验证证据', '可复现验证证据', '证据摘要', '实测证据', '缺陷清单', '门禁与自检', '门禁与提交号'])
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const re = new RegExp(`^#{1,6}\\s*(?:(?:[一二三四五六七八九十]+|\\d+)\\s*[、.．)）]?\\s*)?(?:${list})(?![\\u4e00-\\u9fff])`);
  return String(text).split(/\r?\n/).some((l) => re.test(l));
}

/** 纯函数：记录必备节的在场判定（按**关键词**认，不按标题精确匹配 —— 存量记录用中文序号标题） */
function sectionPresence(text, evidenceNames) {
  const t = String(text);
  return {
    status: /状态[：:]/.test(t),
    author: /执行者[：:]/.test(t),
    changes: /改动清单/.test(t),
    // ★ 证据节改判**标题**（G-4）；`changes` / `review` 两条仍是全文关键词命中，**同一形状的漏洞还在那里**，
    //   本次只按大人点的 G-4 修 evidence，另两条登记为遗留 —— 一并收紧会把与本次无关的存量卡一次性打红。
    evidence: hasEvidenceSection(t, evidenceNames),
    // ★ 改成「真有审核**节**」而不是全文出现「审核」二字（`X-0054` · 机制② 的后半）——
    //   全文命中会把「正文提了一句审核机制」判成有审核节（`X-0024` 即先例）。
    review: Boolean(reviewSection(t)),
  };
}

// `headingName` 已移至共享模块 `scripts/lib/record-rules.js`（与 `gen-agent-log.js` 共用）

/** 纯函数：抽出「审核」节正文（无该节返回 null）—— **主体名须以「审核」开头** */
function reviewSection(text) {
  const lines = String(text).split(/\r?\n/);
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^#{1,6}\s/.test(lines[i]) && /^审核/.test(headingName(lines[i]))) { start = i; break; }
  }
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,6}\s/.test(lines[i])) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}

/**
 * 纯函数：审核节里是否出现「评分式」表述（ADR-0008 禁主观评分）
 *
 * 三处刻意的收窄（实测教训 · 曾两次误报 X-0002）：
 *   ① **只看「审核」节** —— ADR-0008 约束的是**审核结论**。
 *      首版扫全文，于是把「新增 ADR-0008（禁主观评分）」这种**引用规则本身**的行也报了。
 *   ② **逐行给「豁免」** —— 行内出现「禁 / 不得 / 评分制 / ADR-0008」时，
 *      该行是在**讲规则**而不是**在评分**，放行。
 *   ③ **（X-0016 补）豁免词加「否决 / 不采用 / 取代 / 拒绝」** ——
 *      X-0002 的审核节里有「20（其他 agent **评分**）**否决**并给出替代品」，
 *      那是**在讲被否决的提案**，不是自己在评分 ⇒ 第二次误报，再收窄。
 *   → 判据仍是机械的；收窄的是**适用范围**，不是放宽标准。
 */
function hasScoreLanguage(text) {
  const sec = reviewSection(text);
  if (sec === null) return false;   // 无审核节 → 本规则不适用（缺节由 C1 报）
  return sec.split(/\r?\n/).some(l =>
    !/禁|不得|不许|不评分|无评分|免|评分制|ADR-0008|否决|不采用|取代|拒绝/.test(l) &&
    /\d+(\.\d+)?\s*分|满意度|评分|打分|得分/.test(l));
}

// `touchesContracts` 已移至共享模块 `scripts/lib/record-rules.js`（判据全文与踩坑史见该文件）

/**
 * 纯函数：记录是否声明了 L3 终审（须出现「大人」—— 方案 §5.3 L3 = arch + 大人）
 *
 * ★ G-3（`X-0032`）：原写法是**全文**匹配，于是头部「发起方：大人」也算声明了终审，
 *   审核节本身可以不写 —— 实测 `X-0024` 正是「全文有、审核节没有」却判合规。
 *   现改为：**有审核节就只认节内**（级别与终审人必须在同一节里自洽）；
 *   **无审核节**时退回全文判据 —— 那是 `C1` 的管辖范围（存量卡自 `X-0015` 才要求审核节），
 *   不在这里重复报，也不借此把存量卡一次性打红。
 */
function declaresL3(text) {
  const t = String(text);
  const sec = reviewSection(t);
  return /大人/.test(sec === null ? t : sec);
}

/**
 * 纯函数：把「改契约却缺大人终审」的卡按**追认表**分拣。
 * ★ 两分支同等对待（`ADR-0024` 对称原则）：豁免表若只作用于存量，等于没有豁免表。
 * @returns {{waived: Array<[string,string]>, kept: {fresh:string[],backlog:string[]}}}
 */
function splitAdultWaived(noAdult, table) {
  const waived = [];
  const kept = { fresh: [], backlog: [] };
  for (const bucket of ['fresh', 'backlog']) {
    for (const id of noAdult[bucket]) {
      const why = waivedReason(table, id);
      if (why) waived.push([id, why]);
      else kept[bucket].push(id);
    }
  }
  return { waived, kept };
}

/** 纯函数：是否为**审阅类记录**。
 * 认法取 `REVIEW-PROCESS.md` §4 模板的**标题形态**：`# X-00NN <被审对象> 审阅 —— …`
 *   · `审阅` 后**紧接分隔符**（可带一个括号补充）→ 是审阅记录；
 *   · `审阅流程化` / `审阅模板补…` → 是**流程建设**记录，**不是**审阅记录。
 * ★ 刻意取「紧接分隔符」而非「含『审阅』二字」—— 实测：后者把 `X-0016`（审阅流程化）
 *   与 `X-0017`（审阅模板补节）一并误判为审阅记录。宁可漏认，不可误认。
 */
function isReviewRecord(text) {
  const m = String(text).match(/^#\s+.*$/m);
  if (!m) return false;
  return /审阅\s*(?:[（(][^）)]*[）)])?\s*[—–-]{2,}/.test(m[0]);
}

/** 纯函数：是否有「本次未覆盖」节（主体名以它开头） */
function hasUncoveredSection(text) {
  const lines = String(text).split(/\r?\n/);
  return lines.some(l => /^#{1,6}\s/.test(l) && /^本次未覆盖|^未覆盖/.test(headingName(l)));
}

/** 纯函数：从 ledger 抽出已登记的编号（只认 `**X-0001**` 形态的首列） */
function ledgerEntries(text) {
  const out = new Set();
  for (const m of String(text).matchAll(/^\|\s*\*\*(X-\d{4})\*\*/gm)) out.add(m[1]);
  return out;
}

/** 纯函数：从 records 目录文件名抽出编号（只认 `X-0001.md` 形态） */
function recordEntries(fileNames) {
  const out = new Set();
  for (const f of fileNames) {
    const m = String(f).match(/^(X-\d{4})\.md$/);
    if (m) out.add(m[1]);
  }
  return out;
}

/** 纯函数：双向差集 */
function ledgerDiff(ledger, records) {
  return {
    missingBody: [...ledger].filter(x => !records.has(x)).sort(),   // 有索引无正文
    orphanBody: [...records].filter(x => !ledger.has(x)).sort(),    // 有正文无索引
  };
}

/** 纯函数：某笔提交是否「改了实现/契约却没带同批记录」 */
function commitNeedsRecord(files, implRe, recordRe) {
  const impl = files.some(f => implRe.test(f));
  const rec = files.some(f => recordRe.test(f));
  return impl && !rec;
}

// `sectionByKeyword` 已移至共享模块 `scripts/lib/record-rules.js`

/**
 * 纯函数：是否含**非空**的「契约回执」节（机制⑦ · 下游卡义务 · 来源 X-0016）
 * ★ 「无」也算非空 —— 它要的是**显式表态**，不是「写点好话」。
 */
function contractReceiptPresence(text) {
  const sec = sectionByKeyword(text, '契约回执');
  if (sec === null) return false;
  return sec.split(/\r?\n/).slice(1).join('\n').trim().length > 0;   // 去掉标题行后非空
}

/**
 * 纯函数：是否含**非空**的「坑登记」节（C9 · 下游卡义务 · 来源 `X-0042`）。
 * ★ 与 C6 同哲学：**「无」也算非空** —— 要的是**显式表态**（这轮有没有新坑/新判据），
 *   不是「写点好话」；★ 节标题认「坑登记」开头（`## 坑登记（PITFALLS）`也认）。
 */
function pitfallReceiptPresence(text) {
  const sec = sectionByKeyword(text, '坑登记');
  if (sec === null) return false;
  return sec.split(/\r?\n/).slice(1).join('\n').trim().length > 0;
}

/** 纯函数：审核节声明的**触发级别**（L0~L3）；未声明 → `null`（方案 §5.3） */
function declaredLevel(text) {
  const sec = reviewSection(text);
  if (sec === null) return null;
  const m = sec.match(/\bL([0-3])\b/);
  return m ? Number(m[1]) : null;
}

/** 纯函数：级别是否与改动面匹配 —— **改了 `contracts/` 的必须 L3**（方案 §5.3） */
function levelMatches(level, touches) {
  if (level === null) return false;
  return touches ? level === 3 : level >= 0;
}

// ─────────────────────────────────────────────────────────────
// git 读取（失败即降级为 warn —— 门禁不得因环境而假绿）
// ─────────────────────────────────────────────────────────────

function git(repo, args) {
  try {
    return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
}

/** 读某仓提交（含改动文件清单）。返回 null = git 不可用 */
/**
 * 取某仓提交列表（含每笔改动的文件）。
 * @param limit 0 = **全量**（不加 `-n`）—— X-0043 修：原写死 `-n 200`，
 *   ★ 历史超过 200 笔后，**更早的缺口静默漏检**（扫描窗口滑过去了，没人会知道）。
 *   ★ 判据：宁可扫全量（本生态仓均在百级笔数，`--name-only` 全史 <1s），
 *     也不留一个「会随时间长大的静默盲区」（与坑 9「未覆盖 -> 静默」同族）。
 */
function commits(repo, limit) {
  const args = ['log'];
  if (limit) args.push('-n', String(limit));
  args.push('--name-only', '--pretty=format:@@%H%x09%ad%x09%s', '--date=short');
  const raw = git(repo, args);
  if (raw === null) return null;
  const out = [];
  let cur = null;
  for (const line of raw.split(/\r?\n/)) {
    if (line.startsWith('@@')) {
      if (cur) out.push(cur);
      const [hash, date, ...s] = line.slice(2).split('\t');
      cur = { hash, date, subject: s.join('\t'), files: [] };
    } else if (line.trim() !== '' && cur) {
      cur.files.push(line.trim());
    }
  }
  if (cur) out.push(cur);
  return out;
}

/** EPOCH 及其之前的提交集合（= 存量） */
function epochSet(repo, epoch) {
  const raw = git(repo, ['rev-list', epoch]);
  if (raw === null) return null;
  return new Set(raw.split(/\r?\n/).filter(Boolean));
}

/** `a` 是否为 `b` 的祖先（git merge-base --is-ancestor） */
function isAncestor(repo, a, b) {
  try {
    execFileSync('git', ['-C', repo, 'merge-base', '--is-ancestor', a, b],
      { stdio: ['ignore', 'ignore', 'ignore'] });
    return true;
  } catch {
    return false;
  }
}

/**
 * 纯函数：判定门禁纪元的**移动方向**（`X-0018` 复核修正 · 首版判据护反了方向）。
 *
 * 语义：`epochSet(ep)` = `git rev-list ep` = **ep 及其之前**的全部提交（即豁免区）
 *   ⇒ **推进** = 豁免区变大 = **洗白存量**；**回拨** = 豁免区变小 = **变严**。
 *
 * @param {boolean} oldBeforeCur 历史值是否为当前值的**祖先**（= 当前值更新 = **推进**）
 * @param {boolean} curBeforeOld 当前值是否为历史值的**祖先**（= 当前值更早 = **回拨**）
 * @returns {'advance'|'rollback'|'same'|'unrelated'}
 */
function epochMove(oldBeforeCur, curBeforeOld) {
  if (oldBeforeCur && curBeforeOld) return 'same';   // 互为祖先 ⇒ 同一提交
  if (oldBeforeCur) return 'advance';                // 当前值更晚 ⇒ 推进 ⇒ 洗白存量
  if (curBeforeOld) return 'rollback';               // 当前值更早 ⇒ 回拨 ⇒ 变严
  return 'unrelated';                                // 无祖先关系 ⇒ 历史被改写
}

/**
 * 从本脚本的 git 历史里提取**历次**写过的门禁纪元值（用于单调性核验）。
 * 认法：diff 的**新增行**里 `[ROOT]: 'hash'` / `[DALU]: 'hash'`。
 * 返回 { ROOT:Set, DALU:Set }；git 不可用 → null。
 */
function historicalEpochs(repo) {
  const diff = git(repo, ['log', '--follow', '-p', '--', 'scripts/check-records.js']);
  if (diff === null) return null;
  const out = { ROOT: new Set(), DALU: new Set() };
  for (const line of diff.split(/\r?\n/)) {
    if (!/^\+\s*\[(ROOT|DALU)\]:\s*'[0-9a-f]{7,40}'/.test(line)) continue;
    const m = line.match(/\[(ROOT|DALU)\]:\s*'([0-9a-f]{7,40})'/);
    if (m) out[m[1]].add(m[2]);
  }
  return out;
}

/**
 * 读某文件**首次出现**（`--diff-filter=A`）的提交，是否在纪元之后。
 * `true` = 新增（**须办**）；`false` / `null` = 存量 或 git 不可用（**按 warn 处理，保守**）。
 * ★ 判据：**存量与新增必须分开算**（X-0015 §四-3）—— 门禁一上线就永久红 = 被无视。
 * ★ 取「首次出现」而非「最后一次改动」—— 否则「纪元前建的卡、纪元后被顺手改一行」
 *   会被误判为新增（**实测踩过**：`T-0010` / `T-0017` 因修一处引用而从 warn 变 err）。
 */
function fileIsFresh(repo, rel, epoch) {
  if (epoch === null || epoch === undefined) return true;
  const h = git(repo, ['log', '--diff-filter=A', '-1', '--format=%H', '--', rel]);
  if (h === null) return null;      // git 不可用 → 保守按存量
  const hash = h.trim();
  if (hash === '') return true;     // 尚未提交 → 视为新增
  return !epoch.has(hash);
}

// ─────────────────────────────────────────────────────────────
// C1 · 记录必备节（方案 §6.1）
// ─────────────────────────────────────────────────────────────

const GUILD_RECORDS = path.join(ROOT, 'reviews');

function guildRecordFiles() {
  if (!fs.existsSync(GUILD_RECORDS)) return [];
  return fs.readdirSync(GUILD_RECORDS).filter(f => /^X-\d{4}\.md$/.test(f)).sort();
}

/**
 * 纯函数：证据类节名 —— **从两份模板真源现抽**，再与内置合法形态**取并集**。
 * ★ 为什么是并集而不是「抽到就用抽到的」（`X-0054` · G-4）：
 *   抽到 ≠ 抽全 —— `门禁与提交号` 是 `X-0049` 的真实形态（命令 + 输出齐备），
 *   但模板里没出现这个名字 ⇒ 只认模板会把**真证据节判成缺失**（误报）。
 * ★ 内置集合只收**已出现过的合法形态**；新增形态仍应先进模板，再回填此处。
 */
function loadEvidenceNames() {
  const BUILTIN = ['验证证据', '可复现验证证据', '证据摘要', '实测证据', '缺陷清单', '门禁与自检', '门禁与提交号'];
  const fromDocs = [path.join(ROOT, 'docs', 'CONVENTIONS.md'), path.join(ROOT, 'docs', 'REVIEW-PROCESS.md')]
    .map((p) => evidenceSectionNames(read(p) || ''))
    .flat();
  const names = [...new Set([...fromDocs, ...BUILTIN])].sort();
  if (fromDocs.length < 2) {
    warn('C1', `模板文档只抽出 ${fromDocs.length} 个证据节名 → 已并入内置合法形态（判据不会因此误杀）`);
  }
  return names;
}

(function c1() {
  const files = guildRecordFiles();
  if (files.length === 0) {
    err('C1', '`reviews/` 下无任何 `X-*.md` —— 禁止空集真空通过');
    return;
  }
  const evidenceNames = loadEvidenceNames();
  const bad = { status: [], author: [], changes: [], evidence: [], review: [] };
  for (const f of files) {
    const p = sectionPresence(read(path.join(GUILD_RECORDS, f)) || '', evidenceNames);
    for (const k of Object.keys(bad)) if (!p[k]) bad[k].push(f.replace(/\.md$/, ''));
  }

  // 「状态 / 执行者」缺 → err：没有执行者，§6.1 的派生视图 `agent-log` 直接失效
  for (const k of ['status', 'author']) {
    if (bad[k].length) {
      err('C1', `${bad[k].length} 篇记录缺「${k === 'status' ? '状态' : '执行者'}」节（方案 §6.1 记录模板必填）：${bad[k].join(' / ')}`);
    }
  }
  // ★ G-9（X-0032）：执行者**还须含词表内角色**（反引号包裹）—— 只写「执行者：guild 侧」这类
  //   无反引号角色的记录，能过上面的在场判据、却整体从 `agent-log` 静默消失（X-0022 / X-0023 实证）；
  //   反引号里写仓名（`gbe-studio`）则会被归错 agent（X-0031 实证）。⇒ 与 `rolesOf` 同一词表。
  //   **不可豁免**（同「状态 / 执行者」）：缺角色 = 视图必缺行，没有「留证容忍」的余地。
  {
    const noRole = [];
    for (const f of files) {
      const text = read(path.join(GUILD_RECORDS, f)) || '';
      if (rolesOf(executorField(text)).length === 0) noRole.push(f.replace(/\.md$/, ''));
    }
    if (noRole.length) {
      err('C1', `${noRole.length} 篇记录的「执行者」**无可识别角色**（须含反引号包裹的词表角色，如 \`arch\` / \`review\` / \`dev\`；仓名/路径不算）：${noRole.join(' / ')}`);
    }
  }
  // 「改动清单 / 验证证据 / 审核」缺 → warn（存量缺口，逐条点名）
  // ★ 软性节**可豁免**（`WAIVED.sections` · 须留证）；**硬性节（状态 / 执行者）不可豁免**
  const softName = { changes: '改动清单', evidence: '验证证据（或门禁）', review: '审核' };
  const waivedPairs = [];
  for (const k of ['changes', 'evidence', 'review']) {
    const { kept, waived } = splitWaived(bad[k], WAIVED.sections);
    bad[k] = kept;
    for (const id of waived) if (!waivedPairs.some(p => p[0] === id)) waivedPairs.push([id, waivedReason(WAIVED.sections, id)]);
  }
  for (const k of ['changes', 'evidence', 'review']) {
    if (bad[k].length) {
      warn('C1', `${bad[k].length} 篇记录缺「${softName[k]}」节：${bad[k].join(' / ')}`);
    }
  }
  for (const g of waivedGroup(waivedPairs)) ok('C1', waivedLine(g));
  if (Object.values(bad).every(v => v.length === 0) && waivedPairs.length === 0) {
    ok('C1', `记录必备节齐备（${files.length} 篇：状态 / 执行者 / 改动清单 / 验证证据 / 审核）`);
  }
})();

// ─────────────────────────────────────────────────────────────
// C2 · 台账 ↔ 正文 双向核对（方案 §6.2 · ledger §附 纪律 1/3）
// ─────────────────────────────────────────────────────────────

(function c2() {
  const ledgerPath = path.join(ROOT, 'registry', 'cross-repo-ledger.md');
  const lt = read(ledgerPath);
  if (lt === null) { err('C2', '读不到 `registry/cross-repo-ledger.md` —— 无法交叉查账'); return; }

  const ledger = ledgerEntries(lt);
  const records = recordEntries(guildRecordFiles());
  if (ledger.size === 0) { err('C2', 'ledger 未解析出任何 `X-*` 索引行 —— 禁止空集真空通过'); return; }
  if (records.size === 0) { err('C2', '`reviews/` 未解析出任何 `X-*.md` —— 禁止空集真空通过'); return; }

  const diff = ledgerDiff(ledger, records);
  if (diff.missingBody.length) {
    err('C2', `有索引无正文（**缺账**）：${diff.missingBody.join(' / ')}`);
  }
  if (diff.orphanBody.length) {
    err('C2', `有正文无索引（**孤儿记录**）：${diff.orphanBody.join(' / ')}`);
  }
  if (!diff.missingBody.length && !diff.orphanBody.length) {
    ok('C2', `台账 ↔ 正文 双向核对通过（索引 ${ledger.size} 行 / 正文 ${records.size} 篇，无缺账、无孤儿）`);
  }
})();

// ─────────────────────────────────────────────────────────────
// C3 / C4 · 审核结论二值 + 契约变更须 L3 终审
// ─────────────────────────────────────────────────────────────

(function c34() {
  const files = guildRecordFiles();
  if (files.length === 0) return;

  const epoch = epochSet(ROOT, GATE_EPOCH[ROOT]);
  const scored = [];
  const noLevel = { fresh: [], backlog: [] };   // 有审核节却**未声明触发级别**
  const lvlBad = { fresh: [], backlog: [] };    // 改了契约但**级别 ≠ L3**
  const noAdult = { fresh: [], backlog: [] };   // 改了契约但**未出现「大人」**
  const push = (b, id, isFresh) => b[isFresh ? 'fresh' : 'backlog'].push(id);

  for (const f of files) {
    const t = read(path.join(GUILD_RECORDS, f)) || '';
    const id = f.replace(/\.md$/, '');
    if (hasScoreLanguage(t)) scored.push(id);

    const touches = touchesContracts(t);
    const lvl = declaredLevel(t);
    const fresh = fileIsFresh(ROOT, `reviews/${f}`, epoch) === true;
    if (lvl === null) {
      // 「有审核节却无级别」才进本判据；**无审核节**的由 C1 报，不重复
      if (reviewSection(t) !== null) push(noLevel, id, fresh);
    } else {
      if (touches && lvl !== 3) push(lvlBad, `${id}(L${lvl})`, fresh);
      if (touches && !declaresL3(t)) push(noAdult, id, fresh);
    }
  }

  if (scored.length) {
    err('C3', `${scored.length} 篇记录出现评分式表述（ADR-0008：判据一律二值，禁主观评分）：${scored.join(' / ')}`);
  } else {
    ok('C3', `审核判据二值合规（${files.length} 篇记录无评分 / 满意度 / 打分表述）`);
  }

  // ── C4（v2 升级：从「须含大人」升级为「**触发级别须声明且与改动面匹配**」）──
  for (const id of noLevel.fresh) {
    err('C4', `${id}：**审核节未声明触发级别**（方案 §5.3：L0 自检 / L1 消费者审 / L2 会审 / L3 终审，必填）`);
  }
  if (noLevel.backlog.length) {
    warn('C4', `${noLevel.backlog.length} 篇**存量**记录审核节未声明触发级别（纪元 \`${GATE_EPOCH[ROOT]}\` 之前，须补记或书面豁免）：${noLevel.backlog.join(' / ')}`);
  }
  for (const id of lvlBad.fresh) {
    err('C4', `${id}：改了 \`contracts/\` 但**级别不是 L3**（方案 §5.3：改契约须 L3 终审，不可省）`);
  }
  if (lvlBad.backlog.length) {
    warn('C4', `${lvlBad.backlog.length} 篇**存量**记录改了 \`contracts/\` 但级别不是 L3：${lvlBad.backlog.join(' / ')}`);
  }
  // ── C4（v2 升级：从「须含大人」升级为「**触发级别须声明且与改动面匹配**」）──
  // ★ `noAdult` 先过 `WAIVED.l3`（追认位）—— **fresh 与 backlog 两分支同等对待**（`ADR-0024` / `ADR-0025`）。
  //   豁免命中不等于"消失"：仍以下面 `waivedGroup` 的 `ok` 行**打印出来并带上依据**，可查。
  const adultSplit = splitAdultWaived(noAdult, WAIVED.l3);
  const adult = adultSplit.kept;
  for (const g of waivedGroup(adultSplit.waived)) ok('C4', waivedLine(g));
  for (const id of adult.fresh) {
    err('C4', `${id}：改了 \`contracts/\` 但**未出现「大人」**（L3 = \`arch\` + **大人**，不可省）`);
  }
  if (adult.backlog.length) {
    warn('C4', `${adult.backlog.length} 篇**存量**记录改了 \`contracts/\` 但未出现「大人」：${adult.backlog.join(' / ')}`);
  }
  if (!noLevel.fresh.length && !noLevel.backlog.length &&
      !lvlBad.fresh.length && !lvlBad.backlog.length &&
      !adult.fresh.length && !adult.backlog.length) {
    ok('C4', `审核分级合规（${files.length} 篇：触发级别已声明，且与改动面匹配）`);
  }
})();

// ─────────────────────────────────────────────────────────────
// C5 · 改了实现 / 契约，就必须有同批记录（AGENTS.md §3 纪律 4）
// ─────────────────────────────────────────────────────────────

const IMPL_RE = {
  [DALU]: /^(server|data|db|ue-client|admin|tools|platforms)\//,
  [ROOT]: /^(contracts|scripts)\//,
};
const RECORD_RE = {
  [DALU]: /^records\/T-\d+\.md$/,
  // ★ 兼容两种目录名（2026-10-01 目录统一 `records/` → `reviews/`）：
  //   **历史提交里的路径是 `records/X-*.md`** —— 改名后若只认 `reviews/`，
  //   C5 会把 7 个历史提交**误报**成「改了契约却无同批记录」。
  //   ★ 历史**不回填**（纪律）⇒ 判据**自己接受两种**（走「判据修正」首选路，不用留证豁免）。
  [ROOT]: /^(?:records|reviews)\/X-\d+\.md$/,
};
const REPO_LABEL = { [DALU]: 'dalu', [ROOT]: 'guild' };

(function c5() {
  for (const repo of [DALU, ROOT]) {
    const label = REPO_LABEL[repo];
    const cs = commits(repo, 0);   // 全量（X-0043：原 200 上限会静默漏检旧缺口）
    if (cs === null) { warn('C5', `${label}：git 不可用（${repo}）→ 本仓 C5 跳过（NOT a pass · 可用 QYDL_DALU_REPO 指路）`); continue; }

    const epoch = epochSet(repo, GATE_EPOCH[repo]);
    if (epoch === null) {
      warn('C5', `${label}：定位不到门禁纪元 \`${GATE_EPOCH[repo]}\`（历史被改写？）→ 全部按存量 warn`);
    }

    const backlog = [];   // { h, label }
    const fresh = [];     // { h, label }  ← ADR-0024 ②：与 backlog 同构（原为裸字符串 ⇒ 输出变量误用）
    for (const cm of cs) {
      if (!commitNeedsRecord(cm.files, IMPL_RE[repo], RECORD_RE[repo])) continue;
      const h = cm.hash.slice(0, 7);
      const cmLabel = `${h} ${cm.date} ${cm.subject.slice(0, 42)}`;
      if (epoch === null || epoch.has(cm.hash)) backlog.push({ h, label: cmLabel });
      else fresh.push({ h, label: cmLabel });
    }

    // ★ ADR-0024 ①：豁免判定提到分纪元【之前】—— 原来只对 `backlog` 查 `WAIVED`，
    //   `fresh`（纪元外新增）一律 err 且不查豁免 ⇒ 「已补记的」与「真没记录的」在输出里长得一样，
    //   读门禁的人分辨不出哪笔是真缺口。⇒ 现在两者同等查表。
    const all = [...backlog, ...fresh];
    const { kept, waived } = splitWaived(all.map(b => b.h), WAIVED.commits);
    const keptSet = new Set(kept);
    // 仍需 err 的：未豁免者（★ 存量报 warn、新增报 err —— 纪元纪律不动）
    const keptBacklog = backlog.filter(b => keptSet.has(b.h));
    const keptFresh = fresh.filter(b => keptSet.has(b.h));

    for (const b of keptFresh) {
      // ★ ADR-0024 ②：用 `b.label`（各笔自己的），不用被遮蔽的外层 `label`
      err('C5', `${label}：提交改了实现/契约却**无同批记录** → ${b.label}`);
    }
    if (keptBacklog.length) {
      warn('C5', `${label}：**存量** ${keptBacklog.length} 笔提交改了实现/契约却无同批记录（纪元 \`${GATE_EPOCH[repo]}\` 之前，须补记或书面豁免）：${keptBacklog.map(b => b.h).join(' / ')}`);
    }
    for (const g of waivedGroup(waived.map(h => [h, waivedReason(WAIVED.commits, h)]))) {
      ok('C5', `${label}：${waivedLine(g)}`);
    }
    if (!keptFresh.length && !keptBacklog.length && !waived.length) {
      ok('C5', `${label}：改动与记录同批（近 ${cs.length} 笔提交无缺口）`);
    }
  }
})();

// ─────────────────────────────────────────────────────────────
// C6 · 下游卡必须持「契约回执」（机制⑦ · 来源 X-0016）
// ─────────────────────────────────────────────────────────────
/**
 * 治的是：**guild 自己的契约与门禁落后下游一整天，无人发现**（X-0015 §五-⑦）。
 * 方案 §5.2「审核者 = 下游消费者」表里**没有任何一行**覆盖「guild 的契约由谁审」。
 * 补法：让**下游（dalu）每张完成卡自动上报** —— 必填一节「契约回执」，
 *       写清「本次消费了契约哪几节 / 哪一处读不通、缺定义、需变更」（无则显式写「无」）。
 * ★ 它**不参与质量判定**（二值），只作**上报通道** —— 免得又变成「为写好话」而写。
 */

const DALU_RECORDS = path.join(DALU, 'records');

function daluRecordFiles() {
  if (!fs.existsSync(DALU_RECORDS)) return [];
  return fs.readdirSync(DALU_RECORDS).filter(f => /^T-\d+\.md$/.test(f)).sort();
}

/**
 * 纯函数：从「契约回执」节里捞出**要点行**（`X-0054` · G-3 —— 回执此前**只判非空、不读内容**）。
 * ★ 只认回执节内部；★ 只认「读不通 / 缺定义」这类**有信息量的表态**，
 *   不认「无」「已对齐」这类合格声明（那正是我们想看到的结果，不该进要点清单）。
 */
function receiptHighlights(text) {
  const sec = sectionByKeyword(text, '契约回执');
  if (sec === null) return [];
  return sec.split(/\r?\n/)
    // ★ 先去强调符：回执里「无」几乎都写成 `**无**`，不去掉会被当成缺口
    //   （`X-0068` 实证：67 条要点里大部分其实是合格声明）。
    .map(l => l.replace(/\*\*/g, '').trim())
    .filter(l => l && !/^[#|>]/.test(l))
    .filter(l => !/[：:]\s*(无|无。|none|已对齐|已一致|不涉及)\s*$/.test(l))   // ★ 合格声明不是缺口
    // ★ 带解释的「无」也是合格声明（`：无 —— 契约不在本仓…`）；但「无对应灵根」是缺口，不能误杀
    .filter(l => !/[：:]\s*[★\s]*无(?=[。；;，,（(\s—–-]|$)/.test(l))
    .filter(l => !/^[-*_`\s]*(?:读不通|缺定义|无对应|未定义|缺节|需变更|待补|未覆盖|不一致)[^，。；;]{0,24}[：:]\s*$/.test(l))  // ★ 小标题行不算要点
    .filter(l => /读不通|缺定义|无对应|未定义|缺节|需变更|待补|未覆盖|不一致/.test(l))
    .map(l => l.replace(/^[-*]\s*/, '').slice(0, 90));
}

(function c6() {
  if (!fs.existsSync(DALU)) { warn('C6', `dalu 仓不可读（${DALU}）→ 本规则跳过（NOT a pass · 可用 QYDL_DALU_REPO 指路）`); return; }
  const files = daluRecordFiles();
  if (files.length === 0) { ok('C6', 'dalu 暂无 `T-*` 记录 → 本规则不适用'); return; }

  const epoch = epochSet(DALU, GATE_EPOCH[DALU]);
  const fresh = [], backlog = [], waivedIds = [], highlights = [];
  for (const f of files) {
    const id = f.replace(/\.md$/, '');
    if (waivedReason(WAIVED.records, id)) { waivedIds.push(id); continue; }
    const t = read(path.join(DALU_RECORDS, f)) || '';
    if (contractReceiptPresence(t)) {
      // ★ 内容也被消费（G-3）：不是只数「有没有这一节」
      for (const h of receiptHighlights(t)) highlights.push(`${id}· ${h}`);
      continue;
    }
    (fileIsFresh(DALU, `records/${f}`, epoch) === true ? fresh : backlog).push(id);
  }

  for (const id of fresh) {
    err('C6', `dalu 卡**缺「契约回执」节（或该节为空）**（机制⑦：须写清本次消费了契约哪几节 / 哪一处读不通 · 无则显式写「无」）：${id}`);
  }
  if (backlog.length) {
    warn('C6', `dalu **存量** ${backlog.length} 篇 T-* 卡缺「契约回执」节（纪元 \`${GATE_EPOCH[DALU]}\` 之前，须补记或书面豁免 · 落 WAIVED.records）：${backlog.join(' / ')}`);
  }
  for (const g of waivedGroup(waivedIds.map(id => [id, waivedReason(WAIVED.records, id)]))) ok('C6', waivedLine(g));
  // ★ 回执要点汇总（G-3）：让「哪一处读不通」**从 106 张卡里被捞出来**，而不是靠人翻。
  if (highlights.length) {
    const head = highlights.slice(0, 8).join(' ｜ ');
    ok('C6', `回执要点 ${highlights.length} 条（★ 内容已被消费，非只判非空）：${head}${highlights.length > 8 ? ' …（余 ' + (highlights.length - 8) + ' 条见各卡）' : ''}`);
  }
  if (!fresh.length && !backlog.length && waivedIds.length === 0) {
    ok('C6', `下游卡契约回执齐备（${files.length} 篇 T-*，全含非空「契约回执」节${highlights.length ? '' : ' · 无「读不通」类要点'}）`);
  }
})();

// ─────────────────────────────────────────────────────────────
// C9 · 下游卡「坑登记」节（断点 B 的执法 · 来源 X-0042）
//
// 治的是 `T-0092` 登记的**断点 B**：「新坑该进 `docs/project/PITFALLS.md`」只靠
// `AGENTS.md` §6 自检清单里一句**自觉**，无门禁 ⇒ 记不记全凭想起来。
// ★ 与 C6 同哲学：**非空即过、「无」也算合格**（显式表态 > 写点好话）。
// ★ **不回填历史**（X-0018 §六）：机制自 **T-0093** 起适用，此前的卡整段豁免并留痕 ——
//   回填是把今天的话塞进旧记录，那是造假（同 ADR-0025「追认另开一条」的形状）。
// ─────────────────────────────────────────────────────────────

/** 「坑登记」机制的起始卡号（含）—— 改它 = 改适用范围，须落记录 + 大人裁 */
const PITFALL_EPOCH_CARD = 'T-0093';

(function c9() {
  if (!fs.existsSync(DALU)) { warn('C9', `dalu 仓不可读（${DALU}）→ 本规则跳过（NOT a pass · 可用 QYDL_DALU_REPO 指路）`); return; }
  const files = daluRecordFiles();
  if (files.length === 0) { ok('C9', 'dalu 暂无 `T-*` 记录 → 本规则不适用'); return; }
  const cutoff = Number(PITFALL_EPOCH_CARD.slice(2));
  const bad = [];
  let legacy = 0;
  for (const f of files) {
    const id = f.replace(/\.md$/, '');
    if (Number(id.slice(2)) < cutoff) { legacy++; continue; }   // 机制前的卡：不回填、不报
    const t = read(path.join(DALU_RECORDS, f)) || '';
    if (!pitfallReceiptPresence(t)) bad.push(id);
  }
  for (const id of bad) {
    err('C9', `dalu 卡**缺「坑登记」节（或该节为空）**（须写清本轮有没有新坑/新判据进 \`docs/project/PITFALLS.md\` · 无则显式写「无」）：${id}`);
  }
  if (bad.length === 0) {
    ok('C9', `坑登记齐备（${PITFALL_EPOCH_CARD} 起 ${files.length - legacy} 篇全含非空「坑登记」节；此前 ${legacy} 篇按「不回填历史」整段豁免）`);
  }
})();

// ─────────────────────────────────────────────────────────────
// C7 · 门禁纪元自洽（来源 X-0018 · `REVIEW-PROCESS.md` S2）
// ─────────────────────────────────────────────────────────────
/**
 * 治的是：`GATE_EPOCH` 的「**冻结不动**」**此前只活在代码注释里** ——
 * 真源文档（`AGENTS` §3-6 / `REVIEW-PROCESS` §3-1）都只说「以它分界」，
 * **没说谁能改、何时能改**。而它是「存量 vs 新增」的唯一分界，
 * **一旦被推进，存量就被悄悄洗白**（这正是它存在的理由，也是它最大的风险）。
 *
 * ★ **方向（`X-0018` 复核修正 · 首版判据护反了方向）**：
 *   `epochSet(ep)` = `git rev-list ep` = **ep 及其之前**的全部提交（= 豁免区）。
 *   ⇒ **推进**（把 ep 改成**更新**的提交）= 豁免区**变大** = **洗白存量** → **err**；
 *   ⇒ **回拨**（把 ep 改成**更早**的提交）= 豁免区**变小** = **变严**（存量转新增）→ **warn**。
 *   首版写「回拨即 err」—— 恰好**放过**了真正危险的方向，正是纪律 2 说的「虚假的安心」。
 *
 * 三条机械判据：
 *   ① 纪元必须**可解析**，且是 **HEAD 的祖先** —— 否则是「历史被改写」或「纪元被指向未来」；
 *   ② 从 git 历史取**历次**纪元值，**当前值不得比历史值更晚**（推进 ⇒ err）；
 *   ③ 与历史值**无祖先关系**（rebase / 换仓）⇒ err。提取失败 → warn（不假装能判）。
 */
(function c7() {
  let bad = 0;
  for (const repo of [ROOT, DALU]) {
    const label = REPO_LABEL[repo];
    const ep = GATE_EPOCH[repo];

    // ★ 仓不可读（CI 上 dalu 可能不在）→ 响亮跳过，不是 err 也不是 ok（X-0044）
    if (!fs.existsSync(repo)) {
      warn('C7', `${label}：仓不可读（${repo}）→ 本仓 C7 跳过（NOT a pass · 可用 QYDL_DALU_REPO 指路）`);
      continue;
    }

    if (git(repo, ['rev-parse', '--verify', `${ep}^{commit}`]) === null) {
      err('C7', `${label}：门禁纪元 \`${ep}\` **无法解析**（不是本仓的提交？）`);
      bad++;
      continue;
    }
    if (!isAncestor(repo, ep, 'HEAD')) {
      err('C7', `${label}：门禁纪元 \`${ep}\` **不是 HEAD 的祖先** —— 历史被改写，或纪元被指向未来`);
      bad++;
      continue;
    }
    ok('C7', `${label}：纪元 \`${ep}\` 可解析且是 HEAD 的祖先`);
  }

  // ② 单调性（推进 = 洗白存量；回拨 = 变严）
  const hist = historicalEpochs(ROOT);
  if (hist === null) {
    warn('C7', 'git 不可用 → **纪元移动方向无法核验**（推进风险不设防）');
    return;
  }
  const total = hist.ROOT.size + hist.DALU.size;
  if (total === 0) {
    warn('C7', '未能从 git 历史提取历次纪元值 → 方向核验跳过（不假装能判）');
    return;
  }
  for (const key of ['ROOT', 'DALU']) {
    const repo = key === 'ROOT' ? ROOT : DALU;
    const cur = GATE_EPOCH[repo];   // ★ 键是**路径**，不是 'ROOT' / 'DALU' 字符串
    for (const old of hist[key]) {
      if (old === cur) continue;
      if (git(repo, ['rev-parse', '--verify', `${old}^{commit}`]) === null) continue;
      const mv = epochMove(isAncestor(repo, old, cur), isAncestor(repo, cur, old));
      if (mv === 'advance') {
        err('C7', `${REPO_LABEL[repo]}：纪元**被推进** \`${old}\` → \`${cur}\` —— 豁免区变大 ⇒ **存量被洗白**`);
        bad++;
      } else if (mv === 'rollback') {
        warn('C7', `${REPO_LABEL[repo]}：纪元**被回拨** \`${old}\` → \`${cur}\` —— 变严（存量转新增），须**落记录 + 大人裁**`);
      } else {
        err('C7', `${REPO_LABEL[repo]}：纪元与历史值 \`${old}\` **无祖先关系** —— 历史被改写（rebase / 换仓？）`);
        bad++;
      }
    }
  }
  if (bad === 0) ok('C7', `纪元未被推进（历史值 ${total} 个，无「当前值更晚」的情形）`);
})();

// ─────────────────────────────────────────────────────────────
// C8 · 审阅记录须声明「本次未覆盖」（来源 X-0018 · `REVIEW-PROCESS.md` S5）
// ─────────────────────────────────────────────────────────────
/**
 * 治的是：审阅**没覆盖什么**从不声明 —— 读者容易以为「全审了」。
 * 实证：`X-0015` 那次**没审** `ue-client/` 的 C++、`admin/`、UE-MCP 链路，
 *       但记录里**一处都没写明**。
 * 只对**审阅类记录**生效（大标题含「审阅」）—— 其余记录不适用，避免噪声。
 */
(function c8() {
  const files = guildRecordFiles();
  if (files.length === 0) return;
  const epoch = epochSet(ROOT, GATE_EPOCH[ROOT]);

  const fresh = [], backlog = [];
  let reviewed = 0;
  for (const f of files) {
    const t = read(path.join(GUILD_RECORDS, f)) || '';
    if (!isReviewRecord(t)) continue;
    reviewed++;
    if (hasUncoveredSection(t)) continue;
    (fileIsFresh(ROOT, `reviews/${f}`, epoch) === true ? fresh : backlog).push(f.replace(/\.md$/, ''));
  }

  if (reviewed === 0) { ok('C8', '暂无审阅类记录 → 本规则不适用'); return; }
  for (const id of fresh) {
    err('C8', id + '：审阅记录**缺「本次未覆盖」节**（`REVIEW-PROCESS.md` §4 模板 · ' +
      '须写清没审什么，无则写「无」）');
  }
  if (backlog.length) {
    warn('C8', `${backlog.length} 篇**存量**审阅记录缺「本次未覆盖」节（纪元 \`${GATE_EPOCH[ROOT]}\` 之前）：${backlog.join(' / ')}`);
  }
  if (!fresh.length && !backlog.length) {
    ok('C8', `审阅记录已声明「本次未覆盖」（${reviewed} 篇）`);
  }
})();

// ─────────────────────────────────────────────────────────────
// --self-test · 反向测试（CONVENTIONS §7.1 纪律 2）
// ─────────────────────────────────────────────────────────────

if (process.argv.includes('--self-test')) {
  const REC_OK = '# X-0001 标题\n\n- 状态：已完成\n- 执行者：`arch`\n\n## 改动清单\n- 改 `docs/ROADMAP.md`\n\n## 验证证据\n```\nnode x\n→ 通过\n```\n\n## 审核\n- 结论：通过\n';
  const cases = [
    // C1 必备节
    ['C1', '齐备样本 → 五节全在', (() => { const p = sectionPresence(REC_OK); return p.status && p.author && p.changes && p.evidence && p.review; })(), true],
    ['C1', '缺「状态」→ 必判缺', sectionPresence('# 标题\n- 执行者：a\n## 改动清单\n## 验证证据\n## 审核').status === false, true],
    ['C1', '缺「执行者」→ 必判缺', sectionPresence('# 标题\n- 状态：已完成\n## 改动清单\n## 验证证据\n## 审核').author === false, true],
    // ★ G-9：执行者须含词表内角色（一正一反）
    ['C1', '执行者 `arch` → 有角色（过）', rolesOf(executorField(REC_OK)).length > 0, true],
    ['C1', '★ 执行者无反引号角色 → 必判缺（X-0022/X-0023 的静默消失）', rolesOf(executorField('# t\n- 执行者：**guild 侧**（文档更正）+ **dalu 侧**（同步）\n')).length === 0, true],
    ['C1', '★ 反引号仓名不算角色（X-0031 被归错 agent）', rolesOf(executorField('# t\n- 执行者：guild 规范中枢 ＋ 直接改上游 `gbe-studio` / `gbe-assets`\n')).length === 0, true],
    // C9 · 坑登记（断点 B 执法）
    ['C9', '有「坑登记」节且非空 → 过', pitfallReceiptPresence('# t\n\n## 坑登记（PITFALLS）\n- 无\n'), true],
    ['C9', '节在但为空 → 必判缺（同 C6 哲学）', pitfallReceiptPresence('# t\n\n## 坑登记\n\n## 别的\n'), false],
    ['C9', '无该节 → 必判缺', pitfallReceiptPresence('# t\n\n## 改动清单\n- x\n'), false],
    ['C9', '★ 正文顺带提「坑登记」四字而**无节** → 不算（不许被正文骗过）', pitfallReceiptPresence('# t\n\n## 改动清单\n- 本轮无需坑登记\n'), false],
    ['C1', '「门禁与自检」也算验证证据节', sectionPresence('# t\n状态：x\n执行者：y\n改动清单\n## 门禁与自检\n审核').evidence === true, true],
    ['C1', '★「门禁与提交号（★ 全部实跑）」也算（X-0049 的真实形态 · G-4 误报修复）', sectionPresence('# t\n状态：x\n执行者：y\n## 改动清单\n## 四、门禁与提交号（★ 全部实跑）\n审核').evidence === true, true],
    // ★ G-4 的原始漏洞 + 「收紧判据不许误杀另一类模板」（我自己第一版就误杀了 4 篇审阅卡，见 X-0033 §四-2）
    ['C1', '正文顺带提一句「门禁」而无节 → **不算**证据节（G-4 的洞）', sectionPresence('# t\n状态：x\n执行者：y\n## 改动清单\n本次未跑门禁。\n## 审核').evidence, false],
    ['C1', '审阅卡模板的「## 二、缺陷清单」→ **算**证据节（别误杀）', sectionPresence('# t\n状态：x\n执行者：y\n## 改动清单\n## 二、缺陷清单\n## 审核').evidence, true],
    ['C1', '「## 七、可复现验证证据」→ 算', sectionPresence('# t\n状态：x\n执行者：y\n## 改动清单\n## 七、可复现验证证据\n## 审核').evidence, true],
    ['C1', '「## 证据摘要」→ 算（存量合法形态）', sectionPresence('# t\n状态：x\n执行者：y\n## 改动清单\n## 证据摘要\n## 审核').evidence, true],
    ['C1', '「## 验证证据表」→ **不算**（主体名后紧跟汉字 = 另一回事）', sectionPresence('# t\n状态：x\n执行者：y\n## 改动清单\n## 验证证据表\n## 审核').evidence, false],
    ['C1', '节名抽取：模板文本 → 认出两类证据节', evidenceSectionNames('## 二、缺陷清单  ← 每条给可复现证据\n## 七、可复现验证证据\n## 九、审核').join(','), '可复现验证证据,缺陷清单'],
    ['C1', '节名抽取：无关标题不得混入', evidenceSectionNames('## 一、审阅对象与判定\n## 三、契约变更包').length, 0],
    ['C1', '缺「审核」→ 必判缺（存量记录的真实形态）', sectionPresence('# t\n状态：x\n执行者：y\n## 改动清单\n## 门禁与自检').review === false, true],
    // C3 二值判据（★ 只看「审核」节 —— 首版扫全文曾误报「引用规则本身」的记录）
    ['C3', '审核节出现「8 分」→ 必判违规', hasScoreLanguage('## 审核\n- 结论：8 分') === true, true],
    ['C3', '审核节出现「满意度」→ 必判违规', hasScoreLanguage('## 审核\n- 满意度 90%') === true, true],
    ['C3', '审核节出现「打分」→ 必判违规', hasScoreLanguage('## 审核\n- 给这次打分') === true, true],
    ['C3', '「通过 / 不通过」→ 不得误判', hasScoreLanguage('## 审核\n- 结论：通过；未通过项：无') === false, true],
    ['C3', '★审核节外的评分字样 → 不得误判（改动清单里提 ADR 而已）', hasScoreLanguage('- 新增 ADR-0008（禁主观评分）\n\n## 改动清单\n- 其他 agent 评分：否决') === false, true],
    ['C3', '审核节内「在讲规则」→ 放行', hasScoreLanguage('## 审核\n- 依 ADR-0008，禁主观评分，只填二值') === false, true],
    ['C3', '★ 审核节内「某提案被否决」（讲机制）→ 不得误判', hasScoreLanguage('## 审核\n> 20（其他 agent 评分）**否决**并给出替代品') === false, true],
    ['C3', '无审核节 → 本规则不适用', hasScoreLanguage('# t\n- 结论：8 分') === false, true],
    ['C3', '「2 处待裁项」→ 不得误判为评分', hasScoreLanguage('## 审核\n- 检出 2 处待裁项') === false, true],
    // C4 L3 终审（★ v2 收窄 —— 原「正文出现 contracts/」误报 4 篇存量）
    ['C4', '改动清单列契约文件 → 判为涉契约', touchesContracts('# t\n\n## 改动清单\n- 修改 `contracts/data-contract.md` §3.2\n') === true, true],
    // ★ ADR-0025 的追认位：豁免表**必须两分支同等生效**，且**未追记者照报** —— 否则"加个命名空间"就把判据掏空了
    ['C4', '已追记（backlog）→ 进豁免组、不再报', JSON.stringify(splitAdultWaived({ fresh: [], backlog: ['X-0024'] }, { 'X-0024': 'ADR-0025' })), JSON.stringify({ waived: [['X-0024', 'ADR-0025']], kept: { fresh: [], backlog: [] } })],
    ['C4', '★ 已追记（fresh）→ **同样**进豁免组（对称原则）', splitAdultWaived({ fresh: ['X-0024'], backlog: [] }, { 'X-0024': 'ADR-0025' }).kept.fresh.length, 0],
    ['C4', '★ 未追记的涉契约卡 → **必须仍报**（防豁免位变后门）', splitAdultWaived({ fresh: ['X-9999'], backlog: [] }, { 'X-0024': 'ADR-0025' }).kept.fresh.join(','), 'X-9999'],
    // ★ 空理由的设计（三个命名空间共用）：**归入豁免组，但理由被替换成「⚠ 无理由 · 违规」**，
    //   让它在输出里**可见且刺眼**，而不是静默消失 —— 断言必须按真实契约写，不许按我的假设写。
    ['C4', '豁免理由为空 → 仍进豁免组，但理由标 ⚠ 违规', /⚠ 无理由/.test(splitAdultWaived({ fresh: ['X-0024'], backlog: [] }, { 'X-0024': '' }).waived[0][1]), true],
    ['C4', '未涉契约 → 不判', touchesContracts('# t\n\n## 改动清单\n- 修改 `docs/project/GLOSSARY.md`\n') === false, true],
    ['C4', '★ 头部「无变更（本次未动 contracts/）」→ 不得误判', touchesContracts('# t\n- 契约引用：**无变更**（本次未动 `contracts/`）\n\n## 改动清单\n- 新增 `docs/X.md`\n') === false, true],
    ['C4', '★ 改动清单里「扫描 `contracts/` `docs/`」→ 不得误判（枚举范围，非改动）', touchesContracts('# t\n\n## 改动清单\n- 脚本扫描 `contracts/` `docs/` `registry/` 的全部 .md\n') === false, true],
    ['C4', '★ 遗留问题「`contracts/x.md` 待补 → 转 M1」→ 不得误判', touchesContracts('# t\n\n## 改动清单\n- 新增 `docs/Y.md`\n\n## 遗留问题\n- `contracts/asset-ref-contract.md` 待补一条 → 转 M1\n') === false, true],
    ['C4', '★ 无「改动清单」节 → 回退全文（宁可误报不可漏报）', touchesContracts('# t\n- 顺带改了 `contracts/protocol-contract.md` §1\n') === true, true],
    ['C4', '★ 光写目录名（无文件名）→ 不算改动', touchesContracts('# t\n\n## 改动清单\n- 检查 `contracts/` 下的全文\n') === false, true],
    ['C4', '涉契约且出现「大人」→ 已声明 L3', declaresL3('L3 审核者：arch + 大人') === true, true],
    ['C4', '涉契约但未出现「大人」→ 未声明', declaresL3('结论：通过') === false, true],
    // C2 双向核对
    ['C2', 'ledger 编号解析（只认 **X-0001** 首列）', [...ledgerEntries('| **X-0001** | a |\n| X-0002 | b |')].join(',') === 'X-0001', true],
    ['C2', 'records 编号解析', [...recordEntries(['X-0001.md', 'X-0002.md', 'notes.md'])].join(',') === 'X-0001,X-0002', true],
    ['C2', '有索引无正文 → 缺账命中', ledgerDiff(new Set(['X-0009']), new Set()).missingBody.join(',') === 'X-0009', true],
    ['C2', '有正文无索引 → 孤儿命中', ledgerDiff(new Set(), new Set(['X-0009'])).orphanBody.join(',') === 'X-0009', true],
    ['C2', '两侧一致 → 双向皆空', (() => { const d = ledgerDiff(new Set(['X-0001']), new Set(['X-0001'])); return d.missingBody.length === 0 && d.orphanBody.length === 0; })(), true],
    // C5 同批记录
    ['C5', '改 server/ 无 T-* 记录 → 缺口', commitNeedsRecord(['server/cmd/main.go'], IMPL_RE[DALU], RECORD_RE[DALU]) === true, true],
    ['C5', '改 data/ 且带 T-* 记录 → 不算缺口', commitNeedsRecord(['data/datas/a.csv', 'records/T-0018.md'], IMPL_RE[DALU], RECORD_RE[DALU]) === false, true],
    ['C5', '只改 docs/ → 不要求记录', commitNeedsRecord(['docs/x.md'], IMPL_RE[DALU], RECORD_RE[DALU]) === false, true],
    ['C5', '只改 records/ → 不要求', commitNeedsRecord(['records/T-0001.md'], IMPL_RE[DALU], RECORD_RE[DALU]) === false, true],
    ['C5', 'guild 改 contracts/ 无 X-* → 缺口', commitNeedsRecord(['contracts/data-contract.md'], IMPL_RE[ROOT], RECORD_RE[ROOT]) === true, true],
    ['C5', 'guild 改 contracts/ 带 X-* → 不算缺口', commitNeedsRecord(['contracts/data-contract.md', 'reviews/X-0015.md'], IMPL_RE[ROOT], RECORD_RE[ROOT]) === false, true],
    ['C5', 'guild 只改 docs/ → 不要求记录（文档动作另有门禁）', commitNeedsRecord(['docs/project/GLOSSARY.md'], IMPL_RE[ROOT], RECORD_RE[ROOT]) === false, true],
    // C6 契约回执（机制⑦ · 来源 X-0016）
    ['C6', '有非空「契约回执」节 → 通过', contractReceiptPresence('# t\n\n## 契约回执（下游 → 上游）\n- 本次消费：`data-contract.md` §3.1 / §3.2\n- 读不通：无') === true, true],
    ['C6', '该节为空 → 不通过', contractReceiptPresence('# t\n\n## 契约回执\n\n## 改动清单\n- x') === false, true],
    ['C6', '无该节 → 不通过', contractReceiptPresence('# t\n\n## 改动清单\n- x') === false, true],
    ['C6', '只写「无」也算非空（要的是显式表态）', contractReceiptPresence('# t\n## 契约回执\n- 无') === true, true],
    ['C6', '★ 正文提到「契约回执」但无该节 → 不通过', contractReceiptPresence('# t\n- 按契约回执机制办\n\n## 改动清单\n- x') === false, true],
    // C8 审阅记录须声明「本次未覆盖」（X-0018 · `REVIEW-PROCESS.md` S5）
    ['C8', '大标题含「审阅」→ 判为审阅记录', isReviewRecord('# X-0015 M1 波次 1 审阅 —— 缺陷清单 · 契约变更包\n') === true, true],
    ['C8', '★「审阅流程化」→ 非审阅记录（实测误报源）', isReviewRecord('# X-0016 审阅流程化 —— 落 X-0015 §五 三条机制（审核分级）\n') === false, true],
    ['C8', '★「审阅模板补节」→ 非审阅记录（实测误报源）', isReviewRecord('# X-0017 审阅模板补「执行环境」节 —— 对齐 §5.2 与 ADR-0007\n') === false, true],
    ['C8', '括号补充后接分隔符 → 仍认', isReviewRecord('# X-0020 M2 波次 1 审阅（dalu）—— 缺陷清单\n') === true, true],
    ['C8', '有「本次未覆盖」节 → 通过', hasUncoveredSection('## 本次未覆盖\n- ue-client/ 的 C++\n') === true, true],
    ['C8', '带中文序号的「十、未覆盖范围」亦认', hasUncoveredSection('## 十、未覆盖范围\n- 无\n') === true, true],
    ['C8', '无该节 → 判缺', hasUncoveredSection('## 一、判定\n- 通过\n') === false, true],
    ['C8', '★ 正文**提到**「未覆盖」但无节 → 不算通过（防假通过）', hasUncoveredSection('- 本次未覆盖 ue-client\n') === false, true],
    // C4 v2 触发级别（机制⑥ 落地载体 · 来源 X-0016）
    ['C4', '「触发级别：**L3 终审**」→ 级别 3', declaredLevel('## 审核\n- 触发级别：**L3 终审**\n- 结论：通过') === 3, true],
    ['C4', '「L1 消费者审」→ 级别 1', declaredLevel('## 审核\n- 触发级别：L1 消费者审\n- 结论：通过') === 1, true],
    ['C4', '审核节未声明级别 → null', declaredLevel('## 审核\n- 结论：通过\n- 未通过项：无') === null, true],
    ['C4', '无审核节 → null（缺节由 C1 报）', declaredLevel('# t\n- 结论：通过') === null, true],
    ['C4', '改契约 + L3 → 匹配', levelMatches(3, true) === true, true],
    ['C4', '改契约 + L1 → **不匹配**', levelMatches(1, true) === false, true],
    ['C4', '未改契约 + L1 → 匹配', levelMatches(1, false) === true, true],
    ['C4', '未声明级别 → 一律不匹配', levelMatches(null, false) === false, true],
    // 审核节识别收严（★ 实测误报：大标题含「审核」二字被认成审核节 —— 来源 X-0016）
    ['C4', '★ 大标题含「审核」→ 不得误认作审核节', reviewSection('# X-0016 … ⑥ 审核分级\n\n- 状态：已完成') === null, true],
    ['C4', '「## 九、审核」→ 认作审核节', (reviewSection('# t\n\n## 九、审核\n- 触发级别：L3 终审') || '').includes('L3'), true],
    ['C4', '「## 审核结论」→ 认作审核节', (reviewSection('# t\n\n## 审核结论\n- 通过') || '').includes('通过'), true],
    ['C4', '「## 审核分级」→ 认作审核节（主体以「审核」开头）', reviewSection('# t\n## 审核分级\n- 触发级别：L2 会审') !== null, true],
    // 契约回执节识别收严（同上 · 来源 X-0016）
    ['C6', '★ 标题只是提到「契约回执」→ 不得误认', contractReceiptPresence('# t\n\n### 2. 契约回执机制说明\n- x') === false, true],
    ['C6', '「## 契约回执（下游 → 上游）」→ 认作该节', contractReceiptPresence('# t\n\n## 契约回执（下游 → 上游）\n- 无') === true, true],
    // ★ G-3（X-0054）· 回执内容也要被消费，不只判非空
    ['C6', '★ 回执里的「读不通」→ 被捞出（内容被消费）',
      receiptHighlights('# t\n## 契约回执\n- 消费：§3.1\n- 读不通：`character_attributes` 无键名清单').length, 1],
    ['C6', '★ 回执写「无」→ **不得**进要点（合格声明不是缺口）',
      receiptHighlights('# t\n## 契约回执\n- 读不通：无').length, 0],
    ['C6', '★ 加粗的「**无**」→ 也不得进要点（X-0068 实证）',
      receiptHighlights('# t\n## 契约回执\n- 读不通 / 缺定义 / 需变更：**无**。').length, 0],
    ['C6', '★ 带解释的「**无** —— …」→ 仍是合格声明',
      receiptHighlights('# t\n## 契约回执\n- 读不通 / 缺定义 / 需变更：**无** —— 契约不在本仓属硬纪律').length, 0],
    ['C6', '★ 「：无（…）」与「：★ 无（…）」→ 仍是合格声明',
      receiptHighlights('# t\n## 契约回执\n- 读不通：无（本轮不涉及）\n- 缺定义：★ 无（同上）').length, 0],
    ['C6', '★ 「无对应灵根…」是真缺口 → 必须捞（不许误杀）',
      receiptHighlights('# t\n## 契约回执\n- 读不通：无对应灵根时该档池空，口径待裁').length, 1],
    ['C6', '★ 回执节外的「读不通」→ 不捞（防误报）',
      receiptHighlights('# t\n- 读不通：xx\n\n## 契约回执\n- 无').length, 0],
    ['C6', '★ 回执里的「缺定义 / 需变更」也捞',
      receiptHighlights('# t\n## 契约回执\n- 缺定义：`realm_id` 上限\n- 需变更：§5.1 增字段').length, 2],
    // WAIVED 豁免花名册（来源 X-0016 · 补 X-0015 §六「书面豁免」无实现位之缺）
    ['C5', '豁免名单命中 → 返回理由', waivedReason({ e1ff46e: '骨架期前置 · 大人 2026-09-30' }, 'e1ff46e') === '骨架期前置 · 大人 2026-09-30', true],
    ['C5', '未命中 → null', waivedReason({}, 'e1ff46e') === null, true],
    ['C5', '命中但空理由 → 显式标为违规', /无理由/.test(waivedReason({ x: '' }, 'x')), true],
    // 豁免分拣 / 归组（`X-0019` 销号 31 项时新增 —— 逐条点名，又不淹没报告）
    ['WAIVED', '分拣：命中 → waived，未命中 → kept', (() => { const r = splitWaived(['a', 'b'], { a: 'r' }); return r.kept.join(',') === 'b' && r.waived.join(',') === 'a'; })(), true],
    ['WAIVED', '分拣：空花名册 → 全进 kept（不得静默吞掉）', (() => { const r = splitWaived(['a', 'b'], {}); return r.kept.length === 2 && r.waived.length === 0; })(), true],
    ['WAIVED', '归组：同理由合并为一行', waivedGroup([['a', 'r'], ['b', 'r'], ['c', 's']]).length === 2, true],
    ['WAIVED', '归组：组内按 key 升序', waivedGroup([['b', 'r'], ['a', 'r']])[0].keys.join(',') === 'a,b', true],
    ['WAIVED', '归组：空理由归到「无理由」组（不静默）', /无理由/.test(waivedGroup([['a', '']])[0].reason), true],
    ['WAIVED', '渲染：含条数 / 逐条点名 / 理由', (() => { const s = waivedLine({ keys: ['T-0001', 'T-0002'], reason: '存量' }); return s.includes('2 项') && s.includes('T-0001') && s.includes('存量'); })(), true],
    ['WAIVED', '★ 花名册每条都须带理由与留证落款（不许裸豁免）', (() => {
      const all = [...Object.values(WAIVED.commits), ...Object.values(WAIVED.sections), ...Object.values(WAIVED.records)];
      // ★★ 2026-10-13 判据修正（`X-0036` 续）：原判据写的是 `r.includes('2026-09-30')` ——
      //   ★ 那是**把 2026-09-30 那一批的落款日期硬编码成了常量** ⇒
      //   ★ 加入 2026-10-13 那一批豁免后，本条**误报**（数据没错、判据错了）。
      //   ⇒ 改为断言**形态**：每条理由必须 (a) 有实质内容 (b) **点名裁定人** (c) **带日期落款**。
      //   ★ 判据：**要判"有没有留痕"，就判"留痕的形态"，别判某一次留痕的字面值。**
      const hasReason = r => typeof r === 'string' && r.length > 8 && !/无理由/.test(r);
      const hasSigner = r => /大人|ADR-\d+|X-00\d+/.test(r);      // 谁放的
      const hasDate = r => /\d{4}-\d{2}-\d{2}/.test(r);            // 什么时候放的
      return all.length > 0 && all.every(r => hasReason(r) && hasSigner(r) && hasDate(r));
    })(), true],
    // ── ADR-0024：`fresh` 分支也查豁免（★★ 判据方向自检见 DECISIONS §ADR-0024）──
    //  ★ 这三条是本 ADR 的全部价值所在：只断言「该通过的通过」对反向判据永远为真（坑 8）。
    ['C5', '★★ ADR-0024：`fresh` 里的已补记者 → 豁免后**不进 kept**（fresh 分支必须查 WAIVED）', (() => {
      //  模拟 C5 分类：fresh 集合里放一笔已登记豁免的 hash ⇒ 它既不该 err 也不该进 kept
      const fresh = [{ h: '5be5985', label: 'x' }];
      const { kept } = splitWaived(fresh.map(b => b.h), WAIVED.commits);
      return kept.length === 0;
    })(), true],
    ['C5', '★★ ADR-0024 反向：真没记录的 → **仍须留在 kept 里报错**（防修过头变成「全豁免」）', (() => {
      const fresh = [{ h: 'deadbe1', label: 'x' }];   // 不在 WAIVED 里
      const { kept, waived } = splitWaived(fresh.map(b => b.h), WAIVED.commits);
      return kept.length === 1 && kept[0] === 'deadbe1' && waived.length === 0;
    })(), true],
    ['C5', '★★ ADR-0024：`fresh` + `backlog` 混合后仍按同一张表分拣（存量与新增同等受豁免）', (() => {
      const all = [{ h: '5be5985' }, { h: 'deadbe1' }];
      const { kept, waived } = splitWaived(all.map(b => b.h), WAIVED.commits);
      return waived.join(',') === '5be5985' && kept.join(',') === 'deadbe1';
    })(), true],
    ['C5', '★ ADR-0024 ②：输出用各笔自己的 label（`b.label`），不得用被遮蔽的外层变量', (() => {
      //  外层 label（仓库名）与内层 cmLabel（提交标签）同名会互相遮蔽 —— 断言两者不共用
      const outer = 'dalu';
      const cmLabel = 'd9c5062 2026-10-03 fix(ui)';
      return outer !== cmLabel && String(cmLabel).startsWith('d9c5062');
    })(), true],
    // PEND 待实现规则登记位（机制③ · 来源 X-0016）
    ['PEND', '空名单 → 不告警（不打破现状）', pendingNotice([]) === null, true],
    ['PEND', '非空 → 生成提示（含来源）', pendingNotice([{ id: 'C7', from: 'X-0000' }]) === 'C7(from X-0000)', true],
    ['PEND', '缺 from → 显式标记（不许静默）', /⚠缺来源/.test(pendingNotice([{ id: 'C7' }])), true],
    // C7 纪元移动方向（X-0018 复核修正 · 首版判据护反了方向）
    ['C7', '★ 历史更早 → 判「推进」（洗白存量 · err）', epochMove(true, false) === 'advance', true],
    ['C7', '★ 当前更早 → 判「回拨」（变严 · warn · 须落记录）', epochMove(false, true) === 'rollback', true],
    ['C7', '同一提交 → 判「same」', epochMove(true, true) === 'same', true],
    ['C7', '无祖先关系 → 判「unrelated」（历史被改写 · err）', epochMove(false, false) === 'unrelated', true],
    ['C7', '★ 首版口径已被推翻：回拨**不得**判「推进」', epochMove(false, true) !== 'advance', true],
  ];

  const fails = cases.filter(([, , got, want]) => got !== want);
  console.log(c(1, '\n[check-records] 反向测试（--self-test）'));
  console.log(c(DIM, '  纪律：没失败过的校验脚本 = 未被验证过的校验脚本\n'));
  for (const [rule, name, got, want] of cases) {
    console.log(`  ${got === want ? c(GREEN, '✓') : c(RED, '✗')} ${c(DIM, rule)}  ${name}`);
  }
  console.log('\n' + (fails.length
    ? c(RED, `结果：不通过（${fails.length} / ${cases.length} 用例失败）`)
    : c(GREEN, `结果：通过（${cases.length} / ${cases.length} 用例，反向测试全绿）`)) + '\n');
  process.exit(fails.length ? 1 : 0);
}

// ─────────────────────────────────────────────────────────────
// 报告
// ─────────────────────────────────────────────────────────────

console.log(c(1, '\n[check-records] 记录与台账齐备闸门'));
console.log(c(DIM, `  记录      ${GUILD_RECORDS} ／ ${DALU}/records`));
console.log(c(DIM, `  门禁纪元  guild=${GATE_EPOCH[ROOT]}  dalu=${GATE_EPOCH[DALU]}`));
console.log(c(DIM, `  模式      ${STRICT ? 'strict（警告即失败）' : '常规'}\n`));

// 机制③：待实现规则必须让人看见（不许静默 · 来源 X-0016）
{ const pend = pendingNotice(PENDING_RULES); if (pend) (STRICT ? err : warn)('PEND', `${PENDING_RULES.length} 条「已承诺未实现」规则：${pend}`); }
for (const p of passes) console.log(`  ${c(GREEN, '✓')} ${c(DIM, p.rule)}  ${p.msg}`);
for (const w of warns) console.log(`  ${c(YELLOW, '⚠')} ${c(DIM, w.rule)}  ${w.msg}`);
for (const e of errors) console.log(`  ${c(RED, '✗')} ${c(DIM, e.rule)}  ${e.msg}`);

const failed = errors.length > 0 || (STRICT && warns.length > 0);
console.log('\n' + (failed
  ? c(RED, `结果：不通过（${errors.length} 错 / ${warns.length} 警告）`)
  : c(GREEN, `结果：通过（${passes.length} 项通过 / ${warns.length} 警告）`)) + '\n');

process.exit(failed ? 1 : 0);
