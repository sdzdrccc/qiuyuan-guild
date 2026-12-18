# 2026-12-18 三份审阅报告的落点统一 + 问题处理记录

- 来源：WorkBuddy（宝宝）· 模型 Tencent Hunyuan Hy
- 日期：2026-12-18
- 性质：大人「统一 work/ 目录 + 连上游契约一起改」裁定的执行留痕（按大人裁定本次**不留 X- 正本**，故作源材料存此）
- 关联的三份审阅报告：`reviews/work/workbuddy/PROJECT-REVIEW-WorkBuddy-Hunyuan-2026-12-18-qiuyuan-dalu.md` · `reviews/work/qwenwork/...` · `reviews/work/minimax/...`

---

## 一、放置位置规范统一（已完成）

- 三份同口令审阅报告从 `reviews/X-0101~0103.md` **移入** `reviews/work/<agent>/`，去 X- 号、按 `PROJECT-REVIEW-<agent>-<模型>-<日期>-<对象>.md` 改名、H1 去 X- 号、头部补「来源」自报。
- 台账 `registry/cross-repo-ledger.md` 的 X-0101/0102/0103 三行**删除**；`reviews/INDEX.md` 重生成（98 篇，回到审阅前基数）。
- 真源 `REVIEW-PROCESS.md` §9.2 补**纪律 4**：同口令多份报告可统一降为 work/ 源材料、不留正本、不占号（仅限大人点名的那次；单路审阅仍出 X- 正本）。skill 同步该条。
- dalu 侧 `docs/snapshots/PROJECT-REVIEW-2026-12-18.md` 指针件与 `docs/README.md` 登记行改指新路径、说明「不留正本」。
- 校验：`check-review-docs` V1/V2/V3 全绿 · `check-records` C2 98/98 双向一致 · `check-doc-anchors` D2 版本同步。

## 二、本仓可修问题（已修，逐条独立复跑确认）

| 缺陷 | 处理 | 校验 |
|---|---|---|
| N-01 份数声明过期（AGENTS.md 17/2/3 份） | 改成「现跑 `ls \| wc -l`，不手抄」 | — |
| N-07 README 行数断言过期（2930 vs 3507） | 改成「现跑，不手抄」 | — |
| N-04 版本指针 v1.4 漂移（SKILL-ROUTING ×2 / PITFALLS ×1） | 改成「版本以真源头部为准，不抄」 | D5 绿 |
| N-08 目录名 `docs/refs/UMG-Layout-Reference/` PascalCase | 改 `umg-layout-reference/`，活文档+UE 源码同笔改引用，历史留痕不动 | — |
| N-18 Luban 源↔生成物路径不同步（4 处源） | 改 CSV note 1 + XML comment 3 的路径为新路径 | 重跑 gen.sh `git status` 空 |
| N-02 子因 B 生成物 CRLF↔LF 全脏 | `data/gen.sh` 末尾加 for 循环 `sed -i 's/\r$//'` 归一（154 文件） | 重跑后 0 CRLF、status 空 |
| A136 新增坑条目 | 记入 `PITFALLS.md` 并按任务查索引 | T12 绿 |
| `check-contract-fields` 口径错位（面板数组名 vs wire 平铺键） | D3/D4 加显式映射 + 源码断言；服务端已发但面板未消费的 18 键列 D3+ 提示不掩盖 | 门禁全绿、self-test 通过 |

本仓门禁套件复跑：0 FAILED（T4/T8 无编辑器 SKIPPED，与审阅前一致）。

## 三、上游契约（已开 ADR，逐条独立复跑确认）

| 缺口 | 处理 | ADR / 版本 |
|---|---|---|
| N-12 `elemAtk`/`elemRes` 传输形状契约自相矛盾 | §3.3.1 订正为 16 平铺标量键（与 §5.3/data-contract/双端一致），16 键显式列全 | ADR-0054 · protocol v0.22 |
| N-14 `Role` 三列名未跟上改名 | `data-contract` 的 `dan_du`/`life_current`/`life_last_tick` → `dandu`/`life`/`life_last_tick_ms`（全契净） | 就地修正 |
| N-11/N-13 服务端 72 键 vs 契约 54 | §3.3.1 补登 18 服务端已发键，差集归零；无真源者标「M1 无来源·单位待确认」，不编造 | ADR-0055 · v0.23 |
| N-15 13 动作未入契约 | §2 按语义补入（成长/物品/功法三节），请求字段从服务端 struct 提取，`characterId` 按 ADR-0023 省略；服务端 44 ↔ 契约差集归零 | ADR-0056 · v0.24 |
| N-05 PLANNED 过期豁免 | 删 `check-identifiers.js` 的 `qydl_artifact_skill_config` 花名册行 | I1 警告 9→8，self-test 42/42 |

★ 契约纪律全程遵守：每版挂 ADR、版本族谱更新、只登记既有事实不编造口径；guild 六门禁全绿。

## 四、N-16 提案号段统一（2026-12-18 下午 · 大人「按建议继续处理」裁定后完成）

- 31 份提案（含 done/ 2 份）全部改名 `PEND-YYYYMMDD-NNNN`（日期 = 首提交日，序号 = 原占位号），**永久与 guild `X-00NN` 正式号分离**。
- 建 `docs/proposals/PEND-REGISTRY.md` 作 PEND ↔ 正式号映射的唯一真源（31 行）；已认领两份映射：`PEND-20261018-0029 → X-0050`、`PEND-20261030-0070 → X-0077`。
- 活文档引用同笔改（40 个文件：docs/、server/、ue-client/Source/、design/、data/、admin/、tools/）；**历史 records/ 与 docs/archive/ 按「历史不回填」不改**。提案自身正文里的占位号讨论（如 X0045 论证「自号风险」）保留。
- 命名约定写进 `AGENTS.md`（文档地图 + 契约缺口条）与 `docs/README.md`（proposals 类）。
- 顺带修正 4 处历史错误路径 `docs/GUILD-PROPOSAL-*` → `docs/proposals/PEND-*`。
- 回归自纠：改 `design/screens/main-hud.html` 触发 T6「画稿改了未重抽」→ 跑 `extract-ui-spec.py` 重抽，T6 转绿（`ui-spec.main-hud.json` 仅哈希一处变）。
- 验证：dalu 门禁 0 FAILED（T4/T8 仍 SKIPPED）、guild 六门禁全绿、活文档旧名零残留（仅 UE 二进制缓存未改，重编自然清）。

## 五、仍未处理项（登记去向，不就地扩审）

- **前作 6 项未销号**（H-3 / M-2 / M-8 / M-9 / M-15 / M-16）：属**服务端/UE 功能实现面**（连接数上限、优雅停机、panic 恢复、迁移版本表、事件队列上限、精度丢失），与本次文档/契约性质不同；X-0103 第七节已登记去向 = 另开一轮功能实现，不在本轮建议范围。
- **T4/T8**：本轮实际探测——UE 编辑器进程未运行、MCP 9903 未监听（确认 SKIPPED 是环境原因非判据失效）。启动编辑器属外部大副作用动作（引擎 `F:/zxc/Epic Games/UE_5.9`、无 Launcher、崩溃判定复杂），按 SOUL「外部动作先确认」不贸然启动；待大人指定时间再补跑。
- **DB 实测**：root 需密码，按大人偏好不在会话处理凭证，未连库；改用 T16 迁移静态核对替代。

## 六、审核

- 触发级别：L3 终审（本次改了 `contracts/` 三份 + 开 3 条 ADR）
- 审核者：`arch` + 大人
- 结论：**待复核**
