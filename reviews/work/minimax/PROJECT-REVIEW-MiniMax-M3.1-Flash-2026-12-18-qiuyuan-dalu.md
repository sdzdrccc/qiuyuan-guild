# qiuyuan-dalu 全仓规范审查（MiniMax M3.1-Flash）—— 缺陷清单 · 门禁落地 · 证据链

- 来源：独立审查会话 · 模型 MiniMax M3.1-Flash · 2026-12-18 大人「严格按审阅流程审查项目」口令下产出

- 状态：**待复核**
- 发起方：**大人**（2026-12-18 指令「严格按审阅流程，审查项目出审查文档」；★ 2026-12-18 追加裁定「审阅正本落 `qiuyuan-guild/reviews/`，dalu 仓内只留指针」）
- 执行者：`review`
- 日期：2026-12-18
- 覆盖模块：qiuyuan-dalu 全仓（文档体例层 · 台账层 · 门禁套件 · 跨仓契约一致性 · 前作审阅条目复跑）
- 契约引用（只读消费）：`contracts/protocol-contract.md` · `contracts/data-contract.md`
- **审阅快照**：guild `2190bc2` ／ dalu `f968e44`（工作区干净）—— ★ 仅标识本次看到哪一刻（**≠ 门禁基线**；本轮未推进任何门禁基线）
- **与并行正本的关系**：★ **同日同口令 · 并行源材料 · 不合并**（上游流程第 5 节纪律 6）：另有 `reviews/work/workbuddy/PROJECT-REVIEW-WorkBuddy-Hunyuan-2026-12-18-qiuyuan-dalu.md`（WorkBuddy · 宝宝）与 `reviews/work/qwenwork/PROJECT-REVIEW-QwenWork-QwenWork-2026-12-18-qiuyuan-dalu.md`（QwenWork）—— 三份各自成立，**谁都不改对方的报告**，差异见第十节
- **本仓内留指针**：`qiuyuan-dalu/docs/snapshots/PROJECT-REVIEW-2026-12-18.md`（指针件 · 正文不在此处 —— 上游流程第 9 节「审阅文档只此一处」）

---

## 一、审阅对象与判定

### 1.1 结论先行


> ★ 本节是**摘录**：把本文已有的判断搬到这里，**不新增任何结论**；依据、数字与出处见后文。

- **判据来源**：上游流程真源 `qiuyuan-guild/docs/REVIEW-PROCESS.md`（**实际版本 v2.1**），被审仓规矩 `qiuyuan-dalu/AGENTS.md` / `qiuyuan-dalu/docs/project/conventions/` / `qiuyuan-dalu/docs/project/GATES.md`；**不自造任何判据**。★ **称谓口径**：本记录里「本仓」＝ **被审仓 `qiuyuan-dalu`**；「guild」＝ **本仓 `qiuyuan-guild`**（本报告所在仓）。
- **总判定**：**不通过** —— 门禁套件 24 条中 22 条通过、**2 条未覆盖**（T4 / T8 需 UE 编辑器），横幅 `NOT green - some gates SKIPPED`（退出码 2）；判定表 22 条「不通过」，归为 **17 条缺陷条目** ＋ 3 条门禁未覆盖/收尾 ＋ 前作 6 项未销号 ＋ 1 条索引断言。
- **最该先处理的三个**：① **契约与线上实际下发对不上**（服务端实发 72 键，契约只列 40 键；元素属性的传输形状契约写「数组」、双端做「16 个平铺键」，且契约自身两处矛盾）—— 本仓自洽，但上游按契约接就会错；② **上游提案编号 31 份里 29 份是自造占位号**，与 guild 已占号段主题冲突 —— 同号不同事，台账不可信；③ **门禁自己有过期豁免**（已建表仍留在「未建」花名册里），属「一直绿灯」的假绿风险。
- **守得住的部分**：文档体例三段结构（H1 / 开头三行 / 目录）全量通过；索引覆盖 100%（含门禁没扫的 `features/` 18 份，独立复算 0 缺口）；坑清单编号双向一致且无重复；20 条门禁的**反向测试全绿**（绿灯不是假的）；契约字段门禁经独立复算零差异；24 条门禁编号与脚本名逐条一致。
- **前作复跑**：`docs/snapshots/PROJECT-AUDIT-2026-10-04.md` 的 12 个未销号条目里 **6 个已销号、6 个仍未销号**（Hub 连接上限 / 优雅停机 / panic 恢复 / 迁移版本表 / PendingEvents 上限 / int64 精度）—— 属功能实现面，**不在本轮规范审查范围**，已登记去向。
- **并行正本**：同一口令在 guild 侧同日另有 `reviews/work/workbuddy/PROJECT-REVIEW-WorkBuddy-Hunyuan-2026-12-18-qiuyuan-dalu.md`（WorkBuddy · 宝宝）与 `reviews/work/qwenwork/PROJECT-REVIEW-QwenWork-QwenWork-2026-12-18-qiuyuan-dalu.md`（QwenWork）—— 按上游流程「并行源材料、不合并」，三份各自成立，差异列在第十节；其中 `X-0101` 定位到的那条缺陷，本轮**独立复跑后确认成立**并收录（N-18）。
- **本次未覆盖**：产品代码运行时行为、画稿像素还原、数据库落库实测、UE 编辑器相关的两条门禁（详见「本次未覆盖」）。

### 1.2 审阅对象与范围


| 项 | 值 |
|---|---|
| 被审对象 | `F:/zxc/Project/qiuyuan-dalu`（UE 客户端 ＋ 服务端 ＋ GM 后台 ＋ 设计流水线） |
| 审阅快照（本次看到的时点） | dalu `f968e44` ／ guild `2190bc2` |
| 工作区状态 | `git status --short` 输出为空（审查全程未改动任何已跟踪文件） |
| 审阅性质 | **规范审查**（规范层：文档体例 / 索引 / 门禁 / 台账 / 跨仓指针），非功能验收 |
| 与前作的关系 | **复审 ＋ 扩围**：前作 `docs/snapshots/PROJECT-AUDIT-2026-10-04.md`（快照 dalu `d2dda18`）是代码与文档全面体检；本轮**只复跑它未销号的条目**（第七节），并新增规范层审查（第一～四节） |
| 执行者 | 独立审查会话（主 agent 汇总判定）；三条并行分工：机械判据 / 文档体例 / 台账与跨仓契约 |
| 临时产物落点 | 仓根 `artifacts/logs/`（`.gitignore` 第 26 行 `artifacts/` 已挡，不入库、可清） |

> ★ **审阅快照只标识范围**，不参与门禁判定 —— 与上游流程第 3 步「两个纪元不是一回事」一致；本轮**没有**推进任何门禁基线。


### 1.3 覆盖方式（逐行声明 · 全量 / 抽查 / 未审）


| 对象 | 覆盖方式 | 说明 |
|---|---|---|
| 门禁套件 24 条 | **全量** | `check-gates.bat` 整跑，日志留档；另逐脚本跑 `--self-test` 反向测试 |
| `docs/` 文档层（索引 / H1 / 开头三行 / 目录 / 命名 / 归档 / 快照命名） | **全量** | 门禁 T9 / T14 / T15 / T1 / T10 / T12 ＋ 独立复算脚本 |
| `docs/game-design/features/` 18 份与主菜单 15 格的对应 | **抽查** | 只核「文件名 ＝ 菜单格控件 Id 后缀」与份数对应，不核内容 |
| `records/` 台账（287 个文件） | **抽查 ＋ 脚本化统计** | 必备节由上游 `check-records.js` 全量判（C1/C9）；其余为统计 ＋ 抽样 |
| `docs/project/PITFALLS.md` | **全量** | 编号集合双向核对 ＋ 独立复算重复 / 断号 |
| 跨仓契约与指针（guild `contracts/` · `ROADMAP` · `DECISIONS` · 提案编号） | **抽查 ＋ 独立复算** | 字段对照**复跑**门禁 ＋ **独立复算**（自写解析脚本比对契约 / 服务端 / 客户端 / 属性名单四层）；契约全文逐字段穷举未做 |
| 产品代码运行时行为（Go 服务端 / UE C++ / GM 前端） | **未审** | 只在前作复跑中按既有条目定点核对 |
| 数据库落库实测（`mysql` 真连库 / 注释 HEX / 编码） | **未审** | 本轮无 MySQL 实例、无落库判据 |
| 画稿像素还原（T8）/ 控件类型对照（T4） | **未审（门禁未覆盖）** | UE 编辑器未在 9903 端口监听 |


### 1.4 判定表（二值 · 通过 / 不通过）


> ★ 二值判定（通过 / 不通过），禁评分（上游流程第 4 步）。**抽查不得与全量同格写「通过」**（上游流程第 10.1 节）。

| 编号 | 审查项 | 判定 | 依据（可复跑） |
|---|---|---|---|
| G-01 | 门禁 T1 表格结构 | 通过 | `node tools/check-tables.js` → `通过（0 错 / 6 警告 · 2117 张表）` |
| G-02 | 门禁 T9 索引覆盖率 | 通过 | `node tools/check-doc-index.js` → `分类目录 52 份 · 索引点名 70 个 · 覆盖 52 份（100%）` |
| G-03 | 门禁 T10 设计产物落点 | 通过 | `node tools/check-design-layout.js` → `design/ 顶层 10 个条目 · 白名单 10 项` · `RESULT: PASS` |
| G-04 | 门禁 T12 坑索引完整性 | 通过 | `node tools/check-pitfalls-index.js` → `正文 135 个编号 · 索引点到 135 个` |
| G-05 | 门禁 T14 开头三行 | 通过 | `node tools/check-doc-plain-header.js` → `PASS（71 份全合格 · 豁免 0）` |
| G-06 | 门禁 T15 目录与 H1 | 通过 | `node tools/gen-doc-toc.js` → `一致 67 · 不合规/过期 0 · 跳过 4` |
| G-07 | 门禁 T16 数据库命名 8 条 | 通过 | `node tools/check-db-naming.js` → `43 张表 359 列 ＋ 配置表 51 张 403 列合判据` |
| G-08 | 门禁 T17 能算的数不手抄 | 通过 | `node tools/check-doc-counts.js` → `spec：11 份 · 合计 1020 控件` |
| G-09 | 门禁 T18 属性命名词根 | 通过 | `node tools/check-attr-naming.js` → `属性名单 78 键` |
| G-10 | 门禁 T2 契约字段对照 | 通过 | `node tools/check-contract-fields.js` → `§5.1 契约字段 23 · 客户端 23` |
| G-11 | 门禁 T11 记录与台账（上游脚本） | 通过 | `node ../qiuyuan-guild/scripts/check-records.js` → `通过（50 项通过 / 3 警告）` |
| G-12 | 门禁 T19 / T20 跨仓数据与标识符 | 通过 | 分别 `通过（10 项通过 / 6 警告）` / `通过（1 项通过 / 9 警告）` |
| G-13 | 门禁 T23 / T24 / T22 / T21 / T7 / T13 / T5 / T6 | 通过 | 逐条见第四节实跑摘录 |
| G-14 | **门禁 T4（控件类型对照）** | **不通过（未覆盖）** | `RESULT: SKIPPED（★ 有 10 屏**未被覆盖** —— 不是「通过」）` |
| G-15 | **门禁 T8（投递意图 vs WBP 实际）** | **不通过（未覆盖）** | `-- T8 SKIPPED - editor not running, layout diff did not run` |
| G-16 | **收尾验收「门禁 all green」** | **不通过** | `check-gates.bat` 横幅 `RESULT: NOT green - some gates SKIPPED`，退出码 2（`AGENTS.md` §5.7：T4／T8 要实跑，SKIPPED 不算） |
| G-17 | 门禁反向测试（20 个脚本 `--self-test`） | 通过 | 逐脚本 `结果：通过（N / N 用例，反向测试全绿）`，日志留档 |
| D-01 | 索引点名覆盖（含门禁未扫的 `features/` 18 份） | 通过 | 独立复算：分类目录 ＋ `features/` 未点名数 = 0 |
| D-02 | 规范类 10 份住在 `project/conventions/` | 通过 | T9 判据 G 绿 ＋ `ls docs/project/*.md` 无规范类 |
| D-03 | 文档 H1 写法（`# <文件名>.md —— <标题>`） | 通过 | T15 覆盖的 71 份全绿 ＋ 独立复算 0 问题 |
| D-04 | **H1 判据的覆盖范围** | **不通过** | 判据写在 `AGENTS.md` §3.1，但 T14 / T15 只扫 71 份；`snapshots/` 6 份 ＋ `proposals/` 31 份不在扫描范围，独立复算 37/37 不符 ⇒ **未覆盖 → 静默** |
| D-05 | 归档区首行声明 ＋ 判据提炼 | 通过 | `docs/archive/` 9/9 首行有「已归档」声明；`superseded/` 有作废声明并指向正解 |
| D-06 | 快照命名 `<主题>-YYYY-MM-DD.md` | 通过 | 6 份全合 |
| D-07 | **`docs/README.md` 不抄会变的数字** | **不通过** | 索引里写着「18 份 · 约 2 930 行」，实测 features 合计 **3507 行** |
| D-08 | **索引逐份枚举提案且枚举完整** | **不通过** | README 逐份列出却**漏 8 份**（X0078~X0084 ＋ done/X0059） |
| D-09 | **`AGENTS.md` 目录状态表的份数** | **不通过** | 声明 17 / 2 / 3 份，实测 18 / 6 / 31 份 |
| D-10 | **目录名小写-kebab** | **不通过** | `docs/refs/UMG-Layout-Reference/` 为 PascalCase（`AGENTS.md` §3 ②） |
| D-11 | **门禁豁免理由里的数字** | **不通过** | `tools/gen-doc-toc.js` 的 SKIP 理由写「76 条坑 / 4 个二级 / 2 个二级」，实为 135 / 5 / 3 |
| D-12 | **`ARCHITECTURE.md` 的绑定控件数** | **不通过** | 文档写「现代码 **26 处**」，独立复算实测 **741 处**（门禁 T4 口径 732） |
| L-01 | 坑编号唯一 ＋ 连续 | 通过 | 独立复算：135 条、唯一 135、A1~A135 无断号 |
| L-02 | **索引里关于坑号重复的断言** | **不通过** | `docs/README.md` 写「A26／A27 各有两条同号」，实测各只有一条 |
| L-03 | 台账卡号空转是否已解释 | 通过 | `T-0037` / `T-0039` / `T-0040` 空转，`T-0038.md:117` 与 `T-0045.md:229-247` 已写明「无任何引用 ⇒ 留空」 |
| L-04 | 一卡一文件 | 通过（含说明） | 唯一重号来自 `T-0045-REVIEW.md`（同卡的复审件），非重复开卡 |
| X-01 | **`SKILL-ROUTING.md` / `PITFALLS.md` 指向的流程版本** | **不通过** | 两处写「`REVIEW-PROCESS.md`（v1.4）」，真源当前为 **v2.1**（升版 7 次） |
| X-02 | **上游标识符花名册的过期豁免** | **不通过** | `qydl_artifact_skill_config` 在 `PLANNED` 里仍标「未建」，而 dalu 侧该表已存在 |
| X-03 | **CI 实际覆盖门禁的说明** | **不通过** | `GATES.md:44` 只写「T4 跳过、T13~T18 不在 CI」，实际还漏 T8 与 T23 |
| X-04 | **契约 §3.3.1 的键集合 vs 服务端实际下发** | **不通过** | 契约硬口径「键集合就是上表」（40 键）；服务端实发 **72 键**，多发 32 键 |
| X-05 | **`elemAtk/elemRes` 传输形状** | **不通过** | 契约 §3.3.1 写「下标数组」，双端实现走 16 个平铺标量键；契约自身 §5.3 写法与 §3.3.1 相反 |
| X-06 | **属性名单 78 键 vs 契约 §7.2** | **不通过** | 16 键 dalu 有而契约无（其中 9 键在两份契约全文 0 命中）；`ATTRIBUTE-NAMING.md` §2 表只 53 项且含 8 个已废名 |
| X-07 | **契约 §3.1 `Role` 列名 vs dalu 实际库列** | **不通过** | `dan_du` / `life_current` / `life_last_tick` 三处契约未跟上 dalu 改名（同一张表另一半已同步 ⇒ 口径不一致） |
| X-08 | **13 个服务端动作未入契约** | **不通过** | 4 个零登记（`refine_artifact_seal` 全库零命中）；其余仅有占位号提案 |
| X-09 | **上游提案编号是否由 guild 指派** | **不通过** | 31 份提案中 29 份为自号/占位号，与 guild 已占号段主题冲突（`AGENTS.md:46` 明写「编号由 guild 给，不自己编」） |
| X-10 | 门禁编号与脚本名（GATES §4 vs `check-gates.bat`） | 通过 | 24/24 逐条一致 |
| X-11 | `GATES.md` §5 的 guild 11 项清单 | 通过 | 与 guild `run-all-checks.js` 的 STEPS 逐条一致 |
| X-12 | 里程碑范围 vs guild ROADMAP | 通过 | M1 六条出口判据逐条有证据；M2 / M5 自称「方案/待审」，无越界完成声明 |
| X-13 | 跨仓指针目标是否存在 | 通过 | 15 个 `qiuyuan-guild/…` 指针全部命中（3 处旧路径例外属「历史不回填」，见 N-17） |
| X-14 | **Luban 源 ↔ 生成物的路径是否同步** | **不通过** | 源层仍写旧路径、生成物已指新路径；重跑 `data/gen.sh` 会回退成死链（见 N-18） |
| P-01 | 功能详设 18 份 ↔ 主菜单 15 格 ＋ 上游 3 格 | 通过 | `MAIN-MENU-FEATURES.md:112-129` 逐格列出，文件清单 18 份一一对应 |
| P-02 | 前作未销号条目复跑 | **不通过（6 项仍未销号）** | 见第七节 |


## 二、缺陷清单


> ★ 每条给**期望 / 实际 / 证据 / 差距**。判据必须指回真源文件行号，不自造。

### N-01 · 索引与仓根纪律文件里手抄了会腐烂的数字（最集中的一类）

- **期望**：`docs/project/conventions/DOC-CONVENTIONS.md:153`「索引里**不抄会变的数字**（条数、份数、坑数）：要数就现跑命令，抄进文档即腐」；同条纪律在 `docs/project/PITFALLS.md` 的 A84 条被写死为「能派生的一律不手抄」。
- **实际**：三处真源文件里的数字已经和现实脱节。
- **证据**：

  ```bash
  # AGENTS.md 的声明 vs 实测
  $ sed -n '84p;86p;88p' AGENTS.md
  > | `docs/game-design/` | … | 游戏设计文档（17 份）；★ `features/` 在其下（18 份功能详设） |
  > | `docs/snapshots/`  | … | 已有 2 份；★ **判据 E 会把顶层带日期的 `.md` 判红** |
  > | `docs/proposals/`  | … | 已有 3 份 `GUILD-PROPOSAL-*`；★ 上游采纳后移进 `proposals/done/`，**不删** |

  $ ls docs/game-design/*.md | wc -l        # 18   （声明 17）
  $ ls docs/snapshots/*.md  | wc -l        # 6    （声明 2）
  $ ls docs/proposals/*.md  | wc -l        # 29   （声明 3）
  $ ls docs/proposals/done/*.md | wc -l     # 2    （合计 31）

  # 索引里的行数
  $ cat docs/game-design/features/*.md | wc -l   # 3507（README 写「约 2 930 行」）
  ```

- **差距**：三处份数、一处行数共 4 个数字过期或已失同步；`AGENTS.md` 是全仓第一入口，读者会照它判断目录规模。

### N-02 · 索引逐份枚举上游提案，枚举本身漏了 8 份

- **期望**：`docs/README.md` 第 172 行自己写着「★ **份数别手抄** —— 现跑 `ls docs/proposals docs/proposals/done` 数」；`DOC-CONVENTIONS.md:152` 只要求「目录本身在索引里有行」，不要求逐份点名。
- **实际**：该行逐份列出了提案，读起来像完整清单，实际漏 8 份。
- **证据**：

  ```bash
  $ for f in $(find docs/proposals -name '*.md' | sort); do b=$(basename $f); \
      grep -q "$b" docs/README.md || echo "未被索引点名: $f"; done
  未被索引点名: docs/proposals/GUILD-PROPOSAL-X0078.md
  未被索引点名: docs/proposals/GUILD-PROPOSAL-X0079.md
  未被索引点名: docs/proposals/GUILD-PROPOSAL-X0080.md
  未被索引点名: docs/proposals/GUILD-PROPOSAL-X0081.md
  未被索引点名: docs/proposals/GUILD-PROPOSAL-X0082.md
  未被索引点名: docs/proposals/GUILD-PROPOSAL-X0083.md
  未被索引点名: docs/proposals/GUILD-PROPOSAL-X0084.md
  未被索引点名: docs/proposals/done/GUILD-PROPOSAL-X0059.md
  ```

- **差距**：不影响 T9 绿灯（提案目录不参与索引逐个判），但属「第二真源且已落后」型失真。

### N-03 · `ARCHITECTURE.md` 的绑定控件数停留在 26 处

- **期望**：文档写的数字必须能被现跑命令复现（`AGENTS.md` §6 自检清单：台账里不许有未核实的断言）。
- **实际**：`docs/project/ARCHITECTURE.md:303` 写「C++ 用 `BindWidgetOptional` 按名字把 WBP 控件注入指针 —— 现代码 **26 处**」。
- **证据**：

  ```bash
  $ grep -rcE "BindWidgetOptional" ue-client/Source --include=*.h | grep -v ":0"
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLAttributePanelScreen.h:137
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLBagScreen.h:67
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLCreateCharacterScreen.h:18
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLFriendScreen.h:47
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLLoginScreen.h:75
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLMainHUD.h:157
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLSelectCharacterScreen.h:15
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLSettingsScreen.h:109
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLSpellScreen.h:85
  ue-client/Source/QiuyuanDalu/Public/UI/QYDLSplashScreen.h:31
  # 合计 741 处（门禁 T4 自身口径报 732 个「生效」控件，见 check-gates.log:161）
  $ sed -n '303p' docs/project/ARCHITECTURE.md
  - C++ 用 **`BindWidgetOptional`** 按**名字**把 WBP 控件注入指针 —— 现代码 **26 处**
  ```

- **差距**：文档数字比实际少一个数量级（26 vs 741 / 732）。两个口径（声明处数 vs 生效控件数）虽有差异，但**没有一种口径是 26**。

### N-04 · 跨仓指针的版本号漂移（真源 v2.1，仓内两处仍写 v1.4）

- **期望**：`docs/project/SKILL-ROUTING.md:230` 的维护纪律第 3 条：「**真源版本号以真源文件为准**；本表只做指针。例：`REVIEW-PROCESS.md` 现 **v1.4**，它一升版本表就要跟」。
- **实际**：真源已升到 **v2.1**（2026-10-27 · `ADR-0040` / `X-0071`），仓内两处指针仍写 v1.4。
- **证据**：

  ```bash
  $ sed -n '8p' F:/zxc/Project/qiuyuan-guild/docs/REVIEW-PROCESS.md
  > **版本**：**v2.1**（2026-10-27 · `ADR-0040` / `X-0071`）—— ★ 并行同口令的**正本并列**写成规则；…
  $ grep -rn "REVIEW-PROCESS.md" docs/ | grep "v1.4"
  docs/project/SKILL-ROUTING.md:73:  … guild `docs/REVIEW-PROCESS.md`（v1.4） |
  docs/project/SKILL-ROUTING.md:230: … 例：`REVIEW-PROCESS.md` 现 **v1.4**，它一升版本表就要跟 …
  docs/project/PITFALLS.md:145:     - **真源**：`guild/docs/REVIEW-PROCESS.md`（**v1.4**）。…
  # 第四处（较轻）：章节号与版本对不上
  $ sed -n '406p' docs/project/ARCHITECTURE.md
  | ★ 审阅文档唯一目录 | `guild/reviews/` | `REVIEW-PROCESS` v1.5 §10 |
  # 真源 §10 是 v1.7 才新增的（REVIEW-PROCESS.md:597）
  ```

- **差距**：三处版本号指针漂移 ＋ 一处章节号过期。真源 v2.1 新增了「**通过必须附逐条复跑表**」「**数字必须带可复跑命令**」「全量审查必须逐行声明覆盖方式」「并行同口令各写正本」等**硬要求**，按 v1.4 的理解做审阅会漏掉这些要求 —— 本次审查按 v2.1 执行。★ 参照：guild 自己的门禁 `check-doc-anchors.js` 的 **D5** 明写「版本号只住文档头部（单一真源）；README 一个版本号都不许抄」—— 同一纪律在跨仓场景下本仓没套用。

### N-05 · 上游标识符花名册里的过期豁免（「过期豁免 = 谎言」）

- **期望**：`qiuyuan-guild/scripts/check-identifiers.js:414` 自述：「★ **过期花名册 = 谎言**：PLANNED 里的名一旦被建出来（进了受管集合），这条豁免就该消失」。
- **实际**：花名册仍把已建表当「未建」，门禁只报警告、不报红。
- **证据**：

  ```bash
  $ grep -n "qydl_artifact_skill_config" F:/zxc/Project/qiuyuan-guild/scripts/check-identifiers.js
  140:  qydl_artifact_skill_config: '法宝技能 · 同上 · 未建',
  $ grep -rn "qydl_artifact_skill_config" data/defines/40_item.xml
  40_item.xml:345: <table name="QydlArtifactSkillConfig" … input="qydl_artifact_skill_config.csv" output="qydl_artifact_skill_config" …/>
  $ ls data/datas/ | grep artifact_skill
  qydl_artifact_skill_config.csv
  # 门禁输出（check-gates.log:492）
  #   ⚠ I1  `qydl_artifact_skill_config` **已进受管集合（表已建）** —— 请从脚本的 `PLANNED` 花名册删掉这一行（过期豁免 = 谎言）
  ```

- **差距**：**去向在 guild（本仓只读）** —— 本仓不能代改上游脚本（上游三库与 guild 对本仓只读）。这是「假绿」型风险：门禁知道它过期，却只警告不拦。

### N-06 · CI 实际没跑的门禁，文档没写全

- **期望**：`docs/project/GATES.md` 第 4～5 节是门禁清单的真源（其 §1 自述「只把脚本里已经实现的判定如实抄成一张可查的表」）。
- **实际**：`.github/workflows/gates.yml` 的步骤名里**没有** T8 / T13 / T14 / T15 / T16 / T17 / T18 / T23，而 `GATES.md:44` 对 CI 覆盖的描述只写了「T4 显式跳过；T13／T14／T15／T16／T17／T18 不在 CI」—— **漏了 T8 与 T23**。
- **证据**：

  ```bash
  $ grep -nE "name: T" .github/workflows/gates.yml
  94:T1 markdown tables      101:T9 doc index coverage   109:T10 design artifact layout
  124:T12 PITFALLS …         137:T11 records & ledger    170:T2 contract field cross-check
  177:T3 memory capacity     191:T4 widget types — SKIPPED on CI
  196:T5 design prompts      199:T6 ui-spec geometry truth
  206:T7 ws ratelimit wiring 247:T19 config table content  250:T20 identifier consistency
  253:T21 smoke keys         257:T22 table grouping       261:T24 QYDL prefix boundary
  # 缺：T8 / T13 / T14 / T15 / T16 / T17 / T18 / T23
  $ sed -n '44p' docs/project/GATES.md
  | `.github/workflows/gates.yml` | 每步名字带 T 号 | 只覆盖 CI 子集：T4 显式跳过；T13／T14／T15／T16／T17／T18 不在 CI |
  ```

- **差距**：T23（配置表列规范）与 T8（投递意图 vs WBP）实际都不在 CI，但清单没写 —— 读的人会以为 T23 在 CI 里受保护。

### N-07 · H1 写法判据的覆盖缺口（未覆盖 → 静默）

- **期望**：`AGENTS.md` §3.1「★★ 一级标题写法固定：`# <本文件名>.md —— <中文标题>`」，未限定只对活文档生效；豁免只有「屏名/角色名派生」与「外部资料原文」两类。
- **实际**：门禁 T14 / T15 只扫 71 份（`docs/README.md` ＋ `project/` ＋ `conventions/` ＋ `game-design/` ＋ `features/`）；`docs/snapshots/` 6 份与 `docs/proposals/` 31 份**不在扫描范围**（`tools/check-doc-plain-header.js` 注释明写「不递归 snapshots/ 与 proposals/refs/archive」），而这 37 份的 H1 全部不符该写法。
- **证据**：

  ```bash
  # 例（同类 37 份全部不符）
  $ head -1 docs/snapshots/CONFIG-AUDIT-2026-11-14.md
  # 配置表设计体检（2026-11-14）
  $ head -1 docs/proposals/GUILD-PROPOSAL-X0074.md
  # GUILD-PROPOSAL-X0074 —— 符阵由「三阶九级」改判「三阶十级」
  ```

- **差距**：**未覆盖型风险** —— 判据写在纪律文件里，门禁只覆盖一部分，其余既不红也不绿。`docs/archive/`（`DOC-CONVENTIONS.md:157` 明确豁免）与 `docs/refs/`（原文保留）不算缺口。

### N-08 · 目录名不合小写-kebab

- **期望**：`AGENTS.md` §3 命名硬约束 ②：「**目录名一律小写-kebab ASCII** …… 不用中文目录名」。
- **实际**：`docs/refs/UMG-Layout-Reference/` 为 PascalCase，是仓内唯一的例外（其余目录全为小写-kebab）。
- **证据**：

  ```bash
  $ find docs -type d
  docs/refs/UMG-Layout-Reference      ← PascalCase
  ```

- **差距**：1 处目录名；**文件名本身不算违规**（外部资料原文按 §3.1 ① 保留原名）。修目录名要同笔改引用（`AGENTS.md` §4.4）。

### N-09 · 门禁豁免理由里的数字过期

- **期望**：`docs/project/conventions/DOC-CONVENTIONS.md:91`「豁免清单写在 `tools/gen-doc-toc.js` 的 `SKIP` 里（每条带理由）」；理由里的数字同样应现算。
- **实际**：`tools/gen-doc-toc.js` 三条 SKIP 理由的数字全过期。
- **证据**：

  ```bash
  $ grep -cE '^### A[0-9]+' docs/project/PITFALLS.md        # 135（理由写「76 条坑」）
  $ grep -cE '^## ' docs/project/MEMORY-ARCHIVE-INDEX.md     # 5   （理由写「4 个二级」）
  $ wc -l < docs/project/MEMORY-ARCHIVE-INDEX.md             # 91  （理由写「全文 77 行」）
  $ grep -cE '^## ' docs/project/MEMORY-SPLIT-STATE.md       # 3   （理由写「2 个二级」）
  $ wc -l < docs/project/MEMORY-SPLIT-STATE.md               # 56  （理由写「全文 42 行」）
  # 每次跑 T15 都会把过期理由打印出来
  $ node tools/gen-doc-toc.js | grep PITFALLS
    [--] docs/project/PITFALLS.md  跳过：G4 自带导航（§0「按任务查」表就是它的导航（76 条坑，目录只会更长））
  ```

- **差距**：`MEMORY-ARCHIVE-INDEX.md` 现落在「`##` 5～24 ⇒ 必须有目录」区间内，「G2 也不够」的理由已不成立（豁免本身仍成立，理由需改写）。

### N-10 · 索引里关于坑号重复的断言已过期

- **期望**：索引里的事实断言必须能被现跑命令复现。
- **实际**：`docs/README.md:84` 写「★ **A26／A27 各有两条同号**为历史遗留」，但 `docs/project/PITFALLS.md` 里 A26、A27 **各只有一条**。
- **证据**：

  ```bash
  $ grep -nE '^### A[0-9]+' docs/project/PITFALLS.md | sed 's/.*### A//' | sort -n | uniq -c | awk '$1>1'
  # （无输出 ⇒ 无重复编号）
  $ grep -nE '^### A2[67]' docs/project/PITFALLS.md
  304:### A26. ★★★ **写「属性名」≠ 调「setter」** —— 前者可能改了值却不触发同步
  318:### A27. ★★ **颜色接口收「线性」值** —— 而第三方实现里**普遍写错**
  $ grep -cE '^### A[0-9]+' docs/project/PITFALLS.md   # 135
  ```

- **差距**：1 条过期断言。**这类断言的伤害是「让人以为坑清单本身不可信」** —— 实际编号集合是干净的（135 唯一、无断号）。

### N-11 · 服务端实际下发的键，比契约 §3.3.1 多 32 个（契约硬口径被破）

- **期望**：`qiuyuan-guild/contracts/protocol-contract.md:241` 三条硬口径第 1 条 —— 「**分期只改"值从哪来"，不改"有哪些键"** —— **键集合就是上表**」。
- **实际**：服务端 `Attributes` 结构体下发 **72 个 JSON 键**，契约 §3.3.1 只列 **40 个**；多出 32 个：`xinmo` `kuangzao` `dandu` `dmgReduce` `controlPower` `controlResist` `critDef` `attackRange` `schoolBonus` `schoolResist` `bossBonus` `bossResist` `skillBonus` `skillReduce` `totalBonus` `totalReduce` `advanced` `daotu` ＋ `elemAtk0~7` / `elemRes0~7`。
- **证据**：

  ```bash
  # 独立复算脚本（artifacts/verify-wire-keys.js，只读脚本，跑完即弃）
  服务端 Attributes struct json 键数 = 72
  契约 §3.3.1 键数 = 40
  --- 服务端有、契约 §3.3.1 无（服务端多发）---
  xinmo, kuangzao, dandu, dmgReduce, controlPower, controlResist, critDef, attackRange,
  schoolBonus, schoolResist, bossBonus, bossResist, skillBonus, skillReduce,
  totalBonus, totalReduce, advanced, daotu, elemAtk0..elemAtk7, elemRes0..elemRes7
  --- 契约有、服务端 Attributes 无 ---
  elemAtk, elemRes
  # 其中 10 个键在 guild 两份契约全文命中 0 次
  grep -c "schoolBonus\|totalBonus\|critDef\|attackRange" \
    F:/zxc/Project/qiuyuan-guild/contracts/*.md
  ```

- **差距**：**门禁抓不到这一类** —— `tools/check-contract-fields.js` 的 D 系列只做「契约 ↔ 客户端结构体」对照，**不碰服务端** ⇒ 属「未覆盖 → 静默」型失效（本轮由独立复算补上，不是脚本的错）。这 32 键里，16 个是「八系拆键」的实施结果（见 N-12），另 16 个**既不在契约、也没有任何提案登记**。

### N-12 · `elemAtk/elemRes` 的传输形状：契约写「数组」，双端做「16 个平铺键」

- **期望**：`contracts/protocol-contract.md:234`：「`elemAtk` / `elemRes`（**下标数组，各 8 项**）…… ★ 但**传输形状是下标数组**」。
- **实际**：服务端与客户端都走 16 个独立标量键；而**同一份契约的 §5.3**（`protocol-contract.md:438`）却写「元素攻/抗用 `elemAtk0~7` / `elemRes0~7`」—— 契约自身两处口径相反。
- **证据**：

  ```bash
  $ grep -n "elemAtk" F:/zxc/Project/qiuyuan-guild/contracts/protocol-contract.md
  234: … elemAtk / elemRes（下标数组，各 8 项）… ★ 但传输形状是下标数组
  438: … 元素攻/抗用 elemAtk0~7 / elemRes0~7 …
  $ grep -n "elemAtk" server/internal/game/attribute.go
  127: ElemAtk0 *float64 `json:"elemAtk0"`   （…至 ElemAtk7 / ElemRes0~7）
  $ grep -n "elemAtk0" ue-client/Source/QiuyuanDalu/Private/Net/QYDLMessage.cpp
  446: TEXT("elemAtk0"), TEXT("elemAtk1"), …   （逐键读 16 个标量）
  ```

- **差距**：数据契约 `data-contract.md:739` 已写「`elemAtk0~7` / `elemRes0~7`」，与实现一致 ⇒ **只有协议契约落后**。dalu 侧 `docs/game-design/ATTRIBUTE-SYSTEM.md:68` 已写明「原 `elemAtk[8]` 数组键已删」，但**未登记为契约缺口**（`docs/proposals/` 与 `CONTRACT-PROPOSALS.md` 零命中；guild `registry/` 与 `reviews/X-*.md` 亦零命中）。★ 去向：**上游 guild**（契约变更须走提案 → ADR，本仓不代写）。

### N-13 · 属性名单 78 键 vs 契约 §7.2 词条键；`ATTRIBUTE-NAMING.md` §2 表只 53 项且含 8 个已废名

- **期望**：`contracts/data-contract.md:719` §7.2「词条键名（**必须与属性面板键名一致**）」，自述是「跨配置表 / 协议 / 面板三方共用的标识符」；`docs/project/ATTRIBUTE-NAMING.md` 是本仓的「完整键位表」。
- **实际**：本仓名单 78 键，契约 §7.2（八系展开）64 键；**16 键本仓有而契约无**。另：`ATTRIBUTE-NAMING.md` §2 的「完整键位表（**53 项**）」与实数 78 不符，且表内含 **8 个已被契约废止的名字**。
- **证据**：

  ```bash
  # 独立复算（artifacts/verify-attr-keys-final.js / verify-attrib-doc.js）
  契约 §7.2 键数（八系展开）= 64 ；dalu 名单键数 = 78
  --- dalu 有、契约 §7.2 无 ---
    hp / mp / allAtk / allDef / dmgReduce / karma / yinguo / mingge / daoji / daoxin
    / xinmo / kuangzao / dandu / divineSoul / controlPower / controlResist
  # 其中 9 键在两份契约全文 0 命中（真缺口候选）：
  allAtk allDef dmgReduce controlPower controlResist karma mingge daoji daoxin
  # §2 表实有 53 行，且含已废名：
  defBreak（→physPen）· shenshiAtk（→psiAtk）· shenshiIntensity（→spiritFocus）
  · shenshiCultivation（→spiritFocusCultivation）· elemAtk / elemRes（→elemAtk0~7）· regen
  ```

- **差距**：**门禁 T18 抓不到** —— 它判的是词根白名单 ＋ camel↔snake 互推 ＋ 落库列存在性，判据本身正确，但**不判「键是否在契约里」** ⇒ 属判据范围外，不是脚本错。★ 9 个「契约外键」该不该有属上游裁定，本轮只判「不在契约且无登记」这一事实。

### N-14 · 契约 §3.1 `Role` 的三处列名没跟上本仓改名（同一张表里口径混着两套）

- **期望**：`contracts/data-contract.md` §3.1 `Role` 表是落库字段真源；本仓已改的库列，契约应同步。
- **实际**：三处仍是旧名，而同表 `spirit_focus` / `sp` / `divine_soul` 等**已被契约同步成本仓的新列名** ⇒ 同一张表一半已同步、一半没同步，读者无法判别哪些是逻辑名、哪些是物理名。

  | 契约 `data-contract.md` | 本仓实际库列 | 改名迁移 |
  |---|---|---|
  | `:186` `dan_du` | `dandu` | `db/migrations/0011_role_attr_align.sql:17` |
  | `:194` `life_current` | `life` | `db/migrations/0015_role_life_rename.sql:24` |
  | `:195` `life_last_tick` | `life_last_tick_ms` | `db/migrations/0009_naming_roots.sql:63` |

- **证据**：

  ```bash
  $ grep -n "dan_du\|life_current\|life_last_tick" F:/zxc/Project/qiuyuan-guild/contracts/data-contract.md
  186:| `dan_du` | DOUBLE | 丹毒值（炼艺反噬堆积） | `0~100` |
  194:| `life_current` | DOUBLE | 剩余寿元（年） | 上限见 §4 寿元表 |
  195:| `life_last_tick` | BIGINT | 上次寿元结算时间戳 | epoch ms，…
  $ grep -rn "CHANGE COLUMN \`dan_du\`" db/migrations/*.sql
  db/migrations/0011_role_attr_align.sql:17:  CHANGE COLUMN `dan_du` `dandu` DOUBLE NOT NULL DEFAULT 0 …
  ```

- **差距**：★ `ADR-0001`（`DECISIONS.md:85`）规定「契约只定义逻辑模型，物理映射归下游」，严格说这**不构成硬违规**；但 §3.1 的表头写的是「**字段**」不是「列」，且同表已有同步先例 ⇒ 判「口径不一致」，**处置权在大人**。

### N-15 · 13 个服务端动作没进契约，其中 4 个零登记

- **期望**：`contracts/protocol-contract.md` 的动作表覆盖服务端在发的动作；上游要求的动作按 `AGENTS.md` §5.5 走提案 ＋ ADR。
- **实际**：服务端注册 44 个动作，契约动作表 41 个，**13 个只在服务端有**；其中 3 个本仓无提案文件，1 个**全库零命中**。

  | 动作 | 本仓提案 | guild 台账 |
  |---|---|---|
  | `cultivate` · `get_spells` | X0069 · X0060（占位号） | — |
  | `equip_artifact` / `unequip_artifact` / `use_artifact_skill` · `pickup_drop` | X0077 · X0076（占位号） | U-0007 |
  | `equip_technique` / `learn_technique` / `unequip_technique` / `learn_spell` / `breakthrough_technique` / `get_technique_detail` | X0079~X0081（占位号） | X-0092 / X-0094 |
  | **`refine_artifact_seal`** | **无** | **0 命中** |

- **证据**：

  ```bash
  $ grep -rh --exclude='*_test.go' -o 'Register("[a-z_]*"' server/internal/ \
      | sed 's/Register("//;s/"//' | sort -u > artifacts/server-actions.txt
  $ sed -n '54,142p' F:/zxc/Project/qiuyuan-guild/contracts/protocol-contract.md \
      | grep -oE '^\| `[a-z_]+`' | sed 's/| `//;s/`//' | sort -u > artifacts/contract-actions.txt
  $ comm -23 artifacts/server-actions.txt artifacts/contract-actions.txt
  breakthrough_technique cultivate equip_artifact equip_technique get_spells
  get_technique_detail learn_spell learn_technique pickup_drop refine_artifact_seal
  unequip_artifact unequip_technique use_artifact_skill
  # refine_artifact_seal 在 guild 与本仓全部文档中的命中数：0
  ```

- **差距**：★ `refine_artifact_seal` 全库零登记（唯一提到它的是一份**外部审阅源材料** `guild/reviews/work/awsquick/PROJECT-REVIEW-AWSQuick-Smart-2026-12-17-qiuyuan-dalu.md:135`，按上游流程第 9.4 节**不是审阅报告，不构成台账**）。契约 §8 待办只登记了「储物法宝佩戴/卸下 → deferred」，未覆盖这 13 个。

### N-16 · 上游提案编号：31 份里 29 份是自造占位号，且与 guild 已占号段主题冲突

- **期望**：`AGENTS.md:46`「`GUILD-PROPOSAL-X00nn.md`（★ **编号由 guild 给，不自己编**）」；`AGENTS.md:118`「卡号与提案号**全局唯一、只递增**，不复用、不回收、**不自己臆造号**」。
- **实际**：guild 侧 `reviews/X-*.md` 实占 X-0001~X-0101（无 X-0029 / X-0035）；本仓 `docs/proposals/` 31 份里，**X0058~X0084 共 27 份**是自号/顺延/占位号，与 guild 同号记录**主题完全不同**（例：X0061~X0068 在本仓写「顺延预留」，在 guild 是审阅流程 v2.0 / 契约 v0.12 / 契约回执分流）。
- **证据**：

  ```bash
  $ ls docs/proposals/GUILD-PROPOSAL-X*.md | wc -l            # 31
  $ ls F:/zxc/Project/qiuyuan-guild/reviews/X-*.md | wc -l     # 101
  # 逐份主题对照脚本（artifacts/verify-prop-collision.js）输出：27 份主题冲突
  # 机制本身可行的先例（唯一被 guild 正式认领的一例）
  $ sed -n '7p' F:/zxc/Project/qiuyuan-guild/reviews/X-0077.md
    上游来源：`qiuyuan-dalu/docs/proposals/GUILD-PROPOSAL-X0070.md`（★ 该提案占位号 `X0070`，**正式号即本卡 `X-0077`**）
  ```

- **差距**：本仓**每份文件都自报了**「占位号 / 顺延预留 · 正式号以入台账为准」⇒ **没有隐瞒**，但按 `AGENTS.md:118` 的硬条文仍是**编号空间冲突**。★ 已入 `done/` 的两份合规（X0029 → 正式号 X-0050，guild 台账 `registry/cross-repo-ledger.md:78` 有明写）。★ `X-0077.md:51` 原文：「**dalu 的提案文件仍写占位号**……是否回填由大人定」—— 回填与否是待裁项。

### N-17 · 附记：三处指向旧路径的指针（**不判不通过**）

`qiuyuan-guild/records/X-0015.md` / `X-0021.md` / `X-0023.md` 三处指针在 guild 侧已不存在（该目录 2026-10-01 迁到 `reviews/`）。命中位置全在本仓**历史台账**（只追加不改写）与 `docs/proposals/GUILD-PROPOSAL-X0015.md`（活文档）。按上游流程第 9.2 节「**历史不回填**」，历史引用**合规**；但 `GUILD-PROPOSAL-X0015.md` 是活文档，其指针对读者已失效 —— **建议更新，不判不通过**。


### N-18 · Luban 源（CSV note / XML comment）与生成物的路径没同步（重跑生成器会回退成死链）

- **期望**：仓内「移动即改引用」要**同批改完源与生成物**（`AGENTS.md` §4.4）；生成物由 `data/gen.sh` 从 `data/datas/*.csv` ＋ `data/defines/*.xml` 生成 ⇒ **源是唯一真源**。
- **实际**：三条**源**记录仍指向旧路径 `docs/ARTIFACT-ATTRIBUTES.md` / `docs/M1-IMPLEMENTATION.md`，而这两条旧路径**已不存在**（现分别在 `docs/game-design/`、`docs/project/`）；**生成物**却已经写的是新路径 ⇒ 源与生成物两个版本并存。
- **证据**：

  ```bash
  # 源层：仍指旧路径（旧文件已不存在 ⇒ 死链）
  $ grep -rn "docs/ARTIFACT-ATTRIBUTES.md\|docs/M1-IMPLEMENTATION.md" data/
  data/datas/qydl_artifact_seal_config.csv:2: … 炼气门槛 出处 docs/ARTIFACT-ATTRIBUTES.md
  data/defines/30_physique.xml:40: … 见 docs/M1-IMPLEMENTATION.md §657/§716 …
  data/defines/90_global.xml:6: … 取值真源：docs/M1-IMPLEMENTATION.md §3.2 ⑥ …
  # 生成物层：已经是新路径
  $ grep -rln "docs/game-design/ARTIFACT-ATTRIBUTES.md\|docs/project/M1-IMPLEMENTATION.md" data/ server/
  data/gen/json/qydl_artifact_seal_config.json
  server/internal/game/awaken.go · server/internal/game/service.go
  server/internal/platform/config/config.go · …/config/gen/PhysiqueDefConfig.go
  # 旧路径确实已不存在
  $ ls docs/ARTIFACT-ATTRIBUTES.md docs/M1-IMPLEMENTATION.md
  ls: cannot access … : No such file or directory   （两个都无）
  ```

- **差距**：任何人重跑 `data/gen.sh`（改表 / GM 保存走临时目录生成 / CI 复现）都会把这两处路径悄悄改回旧值 ⇒ **生成物与源不可互相复现**，违反「源为唯一真源」；生成的注释会指向**死链**。
- **★ 来源说明**：本条由**并行正本**（见「遗留问题」「对照」）提出，**本轮已独立复跑确认**（不盲信上游审阅 —— 上游说的每一条自己跑一遍再采信），证据如上。★ 本轮**未实跑 `data/gen.sh`**（Luban 只在本机），结论按「源 / 生成物文本比对」判定。


## 三、契约变更包

> ★ 本节列**待落 ADR 的契约侧缺口** —— 按上游流程第 3 节第 5 步，**契约层改动一律不代写**（铁律一）；本轮**只登记，不改**。

| # | 契约侧缺口 | 依据（本报告条目） | 去向 |
|---|---|---|---|
| 1 | 协议契约 §3.3.1 的键集合与线上实际下发不一致（服务端实发 72 键，契约列 40 键） | 二 · N-11 | **上游 guild**（契约补键或明确豁免口径）＋ 本仓（把缺口登记成提案） |
| 2 | `elemAtk/elemRes` 传输形状：契约 §3.3.1 写「下标数组」，§5.3 写 `elemAtk0~7`，双端实现为 16 个平铺标量键（**契约自身两处矛盾**） | 二 · N-12 | **上游 guild**（统一口径后再定是否落数组） |
| 3 | 契约 §7.2 词条键缺本仓在用的 16 键（其中 9 键在两份契约全文 0 命中） | 二 · N-13 | **上游 guild**（§7.2 补键）＋ 本仓（`ATTRIBUTE-NAMING.md` §2 表对齐） |
| 4 | 契约 §3.1 `Role` 的 `dan_du` / `life_current` / `life_last_tick` 三处未跟上本仓改名（同表其余列已同步 ⇒ 口径不一致） | 二 · N-14 | **上游 guild**（同步列名；★ 是否属 `ADR-0001`「契约只定义逻辑模型」的例外**待大人裁**） |
| 5 | 13 个服务端动作未入契约（`refine_artifact_seal` 全库零登记） | 二 · N-15 | 本仓（先登记成提案）＋ **上游 guild**（入契约或明确 deferred） |
| 6 | 上游提案编号 31 份中 29 份为自造占位号，与 guild 已占号段主题冲突 | 二 · N-16 | 本仓（回填正式号）＋ **上游 guild**（指派号段） |

★ **本轮 `contracts/` 一字未改** —— 字段、语义、版本史均保持原样。

## 四、门禁落地

### 4.1 实跑结果（`cmd //c check-gates.bat`，日志留档）

| 门禁 | 结果 | 关键输出 |
|---|---|---|
| T1 | 通过（6 警告） | `0 错 / 6 警告 · 2117 张表` · 扫 405 个 .md |
| T23 | 通过 | `51 张表 · 存量豁免 0 条` |
| T9 | 通过 | `分类目录 52 份 · 覆盖 52 份（100%）` |
| T10 | 通过 | `design/ 顶层 10 个条目 · 白名单 10 项` |
| T11 | 通过（3 警告） | `通过（50 项通过 / 3 警告）` |
| T12 | 通过 | `双向一致（135/135）` |
| T2 | 通过 | `§5.1 契约字段 23 · 客户端 23` |
| T3 | 通过 | 项目级记忆 `5592 / 3000 (186%)` 只提示不阻断 |
| **T4** | **未覆盖** | `RESULT: SKIPPED（★ 有 10 屏未被覆盖 —— 不是「通过」）` |
| T5 | 通过 | `画稿 12 个 · 提示词通过 12 个` |
| T6 | 通过 | `画稿 12 个 · ui-spec 通过 11 个`（design-system 不落地跳过） |
| T7 | 通过 | `结果：通过（12 条）` |
| **T8** | **未覆盖** | `-- T8 SKIPPED - editor not running, layout diff did not run` |
| T13 | 通过 | `6 个 .bat 全过 · 其中 3 个带 W1 提醒` |
| T14 | 通过 | `71 份全合格 · 豁免 0` |
| T15 | 通过 | `一致 67 · 不合规/过期 0 · 暂无目录 0 · 已写 0 · 跳过 4` |
| T16 | 通过 | `43 张表 359 列 ＋ 配置表 51 张 403 列` |
| T17 | 通过 | `spec：11 份 · 合计 1020 控件` |
| T18 | 通过 | `属性名单 78 键` |
| T19 | 通过（6 警告） | `通过（10 项通过 / 6 警告）` |
| T20 | 通过（9 警告） | `通过（1 项通过 / 9 警告）` |
| T21 | 通过（2 警告） | `0 错 / 2 警告` · 34+7 个键冒烟未断言 |
| T22 | 通过 | `通过（36 条 · 真跑）` |
| T24 | 通过 | `UE 源码 44 个文件 · 违规 0` · `环境变量/配置键 82 个文件 · 违规 0` |
| **收尾** | **NOT green** | `RESULT: NOT green - some gates SKIPPED (skipped is NOT a pass)` · 退出码 2 |

### 4.2 反向测试（门禁本身会不会「一直绿灯」）

> ★ 上游流程第 5 节纪律 4 与第 6 节坑 8：一直绿灯的错判据没人看得出来，必须用反向用例证明「不该通过的确实不通过」。本轮逐脚本跑 `--self-test`。

```bash
$ for s in check-doc-index check-tables gen-doc-toc check-pitfalls-index \
           check-doc-plain-header check-ui-spec check-config-columns \
           check-ratelimit-wiring check-db-naming check-doc-counts check-attr-naming \
           check-design-layout check-design-prompts check-smoke-keys check-qydl-prefix \
           check-bat-hygiene check-table-groups check-memory-capacity; do \
      node "tools/$s.js" --self-test; done
  # 逐条结果（摘）
  check-doc-index      → 结果：通过（30 / 30 用例，反向测试全绿）
  gen-doc-toc          → 结果：通过（45 / 45）
  check-pitfalls-index → 结果：通过（10 / 10 用例）
  check-doc-plain-header → 结果：通过（11 / 11）
  check-db-naming      → 结果：通过（45 / 45 用例，反向测试全绿）
  check-design-layout  → 结果：通过（17 / 17 用例，反向测试全绿）
  check-ratelimit-wiring → 结果：全部通过（6/6 条判据被证明会拦）
  check-tables         → 结果：全部通过（9 条）
  check-doc-counts     → 结果：通过（7 / 7）
  check-config-columns → 自测通过（5 例）
  check-smoke-keys     → 结果：通过（6/6）
  check-qydl-prefix    → self-test：15/15 通过
$ node tools/check-widget-types.mjs --self-test   → 结果：通过（8 / 8）
$ node tools/check-table-groups.mjs --self-test    → 结果：通过（15 条 · self-test）
```

> ★ **结论**：这 20 条的绿灯**不是**「没扫」的假绿 —— 每条都有「不该通过时确实红」的反向用例。


★ **本轮未新增 / 未修改任何门禁脚本** —— 缺陷均为「文档与登记的同步滞后」，不属可机械复现的判据缺口；可机械化的部分（生成幂等、行尾对齐、跨仓键集对照）已登记为流程提案（第五节）。

## 五、流程完善提案（**未改真源** · 待大人裁）


1. ★ **已裁定（2026-12-18 · 大人）**：审阅正本落 `qiuyuan-guild/reviews/`（上游流程第 9 节的唯一目录），**dalu 仓内只留一条指针**（`docs/snapshots/PROJECT-REVIEW-2026-12-18.md`）。★ **冲突原貌留档**：上游流程第 9 节写「审阅文档只此一处 —— `qiuyuan-guild/reviews/`」，被审仓**最多留一条指针**；而本仓既有做法是 `docs/snapshots/` **存正文**（`PROJECT-AUDIT-2026-10-04.md` 等 6 份），只有 `M1-REVIEW-2026-10-01.md` 是指针件 ⇒ ★ **本仓那 6 份正文型快照是否也按此迁正本，留作后续一轮**（本次只迁本轮这一份，**不动历史快照**）。
2. **H1 判据要不要扩到 `snapshots/` 与 `proposals/`** —— 现状是「判据写着、门禁没扫」＝静默；扩则要同步处理「外部原文保留原名」的例外。
3. **T4 / T8 需要 UE 编辑器 ⇒ 常态不可跑** —— 是否接受「本地常态未覆盖」，或把「未覆盖」也纳入收尾清单（当前 `check-gates.bat` 已用退出码 2 表达，方向是对的）。
4. **CI 覆盖表要不要与工作流自动对账** —— 现状是 `GATES.md` 里的 CI 描述靠人手维护，已经漏了 T8 与 T23（N-06）。


## 六、存量清单（warn 逐条不掩盖）


| 来源 | 条数 | 逐条 |
|---|---|---|
| T1 表格结构 | 6 | `docs/game-design/TECHNIQUE-SPELL-SYSTEM.md:853 / :1083 / :1096` · `docs/proposals/GUILD-PROPOSAL-X0083.md:19 / :20 / :21`（行尾空单元格） |
| T11 上游记录闸 | 3 | 缺「改动清单」节：`X-0075` / `X-0076` / `X-0077`；缺「验证证据（或门禁）」节：`X-0076` / `X-0077` / `X-0081` / `X-0082` / `X-0083`；缺「审核」节：`X-0076` / `X-0077` / `X-0081` / `X-0082` / `X-0083`（**均在 guild 仓**，本仓只读） |
| T19 数据契约 | 6 | `R4` 2 处「向后回填」引用未落取值表；`R5` 18 处待裁项（里程碑级，ADR 台账无 `proposed`）；`R8` `contracts/protocol-contract.md:214 / :215 / :225 / :226` 行尾空单元格 |
| T20 标识符 | 9 | 退役名未标退役：`docs/game-design/ATTRIBUTE-SYSTEM.md:90`（`qydl_equip_attr_pool_config`）· `docs/game-design/SHENSHI-SYSTEM.md:658 / :934`（`shenshi_pool_regen_ppm`）· guild `docs/DECISIONS.md:2377 / :2768 / :2900` · guild `registry/agent-log.md:54`（两处）；外加 `qydl_artifact_skill_config` 花名册过期（**已单列为 N-05**） |
| T21 冒烟键 | 2 | 34 个 Attributes 键 ＋ 7 个 Character 键「冒烟没断言」（漏覆盖，不是错） |
| T3 记忆容量 | 2 | 项目级记忆 `5592 / 3000 (186%)`；3 份每日日志超 2 万字符（`2026-10-02.md` / `2026-10-13.md` / `2026-11-15.md`） |
| T13 bat 卫生 | 3 | `gm-log.bat` / `gm-start.bat` / `gm-stop.bat` 非 ASCII 行提醒（W1，本机可读） |


## 七、可复现验证证据（命令 + 输出）

### 7.1 前作审阅条目的复跑与销号


> ★ 销号只复跑**原记录的未通过项**，不重抄旧结论。前作：`docs/snapshots/PROJECT-AUDIT-2026-10-04.md`（快照 dalu `d2dda18`），其自身声明「修复后条目**就地销号**」。

| 前作条目 | 本轮复跑结果 | 证据 |
|---|---|---|
| H-1 GM 后台端口错配 | **已销号** | 现端口统一在 `docs/project/PORTS.md` 记为 9900 段，`gm-start.bat` 走 `QYD_API_TARGET` |
| M-1 token 签发后无校验 | **已销号** | `server/internal/login/service.go:207` 与 `server/internal/world/world.go:216` 均调用 `s.tokens.Verify(token)` |
| M-10 UI-LAYOUTS 布局真源失真 | **已销号** | `ue-client/UI-LAYOUTS/` 现 10 份 `.layout.json`（含建角屏），`WBP_LoginScreen.layout.json` 已含 `ModeSwitchButton` |
| M-14 GM REST 无鉴权 | **已销号** | `server/internal/admin/admin.go` 引入 `gmauth`，接口走 `d.perm(gmauth.PermConfigRead, …)` 等权限校验 |
| 根 README 现状陈旧 | **已销号** | `README.md:24` 已写「M0 契约层地基与 M1『建号』已完成」· `:33` 标 M1 已收口（2026-10-18 · `ADR-0031`） |
| M-1-IMPLEMENTATION 自标「待审核」 | **已销号** | `docs/project/M1-IMPLEMENTATION.md:248` 已标「本表已被第六轮取代」，并留 v0.5 口径的历史结论 |
| H-3 Hub 连接数上限 | **未销号** | 全仓搜不到连接数上限常量（`grep -rn "MaxConn / maxConn / MaxClients / ConnLimit" server/internal/gateway/` 无输出） |
| M-2 优雅停机 / HTTP 超时 | **未销号** | `grep -rn "ReadTimeout / WriteTimeout / Shutdown(" server/cmd/ server/internal/` 无输出 |
| M-8 handler 无 panic 恢复 | **未销号** | `grep -rn "recover()" server/internal/` 只命中 `gateway_test.go:92`（测试代码） |
| M-9 DB 迁移无版本表 | **未销号** | `db/migrations/` 42 份迁移里无版本表文件（按 `version` 关键字列目录，无输出） |
| M-15 PendingEvents 无上限 | **未销号** | `ue-client/Source/QiuyuanDalu/Private/Net/QYDLNetClient.cpp:173` 只有 `PendingEvents.Add(...)`，无裁剪 |
| M-16 GetInt64 经 double 中转 | **未销号** | `ue-client/Source/QiuyuanDalu/Private/Net/QYDLMessage.cpp:102-106` 仍以 `double` 取值 |

> ★ **6 项仍未销号** —— 按上游流程第 6 步，这些是「遗留项」，不因本轮新审阅而关闭；去向见「遗留问题」。★ 前作里「records 缺号无说明」一条**已销号**（`T-0038.md:117` 与 `T-0045.md:229-247` 写明「无任何引用 ⇒ 建议留空」）。


### 7.2 本轮全部证据命令


```bash
# ── 0. 前置：本轮所有临时产物只写仓根 artifacts/（不入库、可清）
cd F:/zxc/Project/qiuyuan-dalu
git status --short            # 全程为空 ⇒ 未改动任何已跟踪文件
git rev-parse --short HEAD    # f968e44（dalu） / 2190bc2（guild）

# ── 1. 门禁整跑（退出码 2 = 有跳过，不是绿）
cmd //c check-gates.bat > artifacts/logs/review-2026-12-18-check-gates.log 2>&1
tail -5 artifacts/logs/review-2026-12-18-check-gates.log
#   RESULT: NOT green - some gates SKIPPED  (skipped is NOT a pass)

# ── 2. 门禁反向测试（证明绿灯不是假绿）
for s in check-doc-index check-tables gen-doc-toc check-pitfalls-index \
         check-doc-plain-header check-ui-spec check-config-columns \
         check-ratelimit-wiring check-db-naming check-doc-counts check-attr-naming \
         check-design-layout check-design-prompts check-smoke-keys check-qydl-prefix \
         check-bat-hygiene check-table-groups check-memory-capacity; do
  node "tools/$s.js" --self-test
done
node tools/check-widget-types.mjs --self-test
node tools/check-table-groups.mjs  --self-test

# ── 3. 独立复算（不看门禁输出，自己重算）
# 3.1 坑编号：唯一性与断号
grep -oE '^### A[0-9]+' docs/project/PITFALLS.md | sed 's/### A//' \
  | sort -n | uniq -c | awk '$1>1{print "重复 " $2}'
grep -cE '^### A[0-9]+' docs/project/PITFALLS.md        # 135
# 3.2 卡号：空转与重号
ls records/*.md | sed -E 's#records/T-0*([0-9]+).*#\1#' | sort -n -u \
  | awk 'NR==1{p=$1;next}{while(p+1<$1){p++;print "缺卡 T-"p}p=$1}END{print "最大卡号 T-"p}'
# 3.3 目录份数（对照 AGENTS.md 与 docs/README.md 的声明）
ls docs/game-design/*.md | wc -l        # 18（AGENTS.md 写 17）
ls docs/snapshots/*.md  | wc -l        # 6 （AGENTS.md 写 2）
ls docs/proposals/*.md  | wc -l        # 29（AGENTS.md 写 3）
ls docs/project/conventions/*.md | wc -l  # 10 ✔
cat docs/game-design/features/*.md | wc -l  # 3507（README 写「约 2 930 行」）
# 3.4 索引点名覆盖（含门禁未扫的 features/）
for f in docs/project/*.md docs/project/conventions/*.md docs/game-design/*.md \
         docs/game-design/features/*.md; do
  d=$(dirname "$f" | sed 's#docs/##'); b=$(basename "$f")
  grep -q "$d/$b" docs/README.md || echo "未点名: $d/$b"
done
# 3.5 绑定控件数（对照 ARCHITECTURE.md:303）
grep -rcE "BindWidgetOptional" ue-client/Source --include=*.h | grep -v ":0"
sed -n '303p' docs/project/ARCHITECTURE.md

# ── 4. 前作复跑（第七节前作复跑表里的每一条证据都可按此复现）
grep -rn "\.Verify(" server/ --include=*.go | grep -v _test
grep -rn "recover()" server/internal/
ls db/migrations/ | grep -i version
grep -n "PendingEvents" ue-client/Source/QiuyuanDalu/Public/Net/QYDLNetClient.h
sed -n '102,106p' ue-client/Source/QiuyuanDalu/Private/Net/QYDLMessage.cpp

# ── 5. 跨仓指针漂移
sed -n '8p' F:/zxc/Project/qiuyuan-guild/docs/REVIEW-PROCESS.md
grep -rn "REVIEW-PROCESS.md" docs/ | grep "v1.4"

# ── 5b. 跨仓契约的独立复算（脚本在 artifacts/，不入库、可清）
node artifacts/verify-wire-keys.js         # 服务端 72 键 vs 契约 §3.3.1 的 40 键（N-11）
node artifacts/verify-attr-keys-final.js   # 本仓属性名单 78 键 vs 契约 §7.2（N-13）
node artifacts/verify-attrib-doc.js        # ATTRIBUTE-NAMING §2 表 53 项 + 8 个已废名（N-13）
node artifacts/verify-prop-collision.js    # 提案号 vs guild 同号记录（N-16）
grep -rh --exclude='*_test.go' -o 'Register("[a-z_]*"' server/internal/ \
  | sed 's/Register("//;s/"//' | sort -u > artifacts/server-actions.txt   # 44 个动作
grep -n "elemAtk" F:/zxc/Project/qiuyuan-guild/contracts/protocol-contract.md     # §3.3.1 数组 vs §5.3 平铺（N-12）
grep -n "dan_du\|life_current\|life_last_tick" F:/zxc/Project/qiuyuan-guild/contracts/data-contract.md  # N-14
# ── 6. 收尾自检：确认未改动已跟踪文件
git status --short
```

> ★ **命令的读法**：第 3 组是**独立复算**（不看门禁输出，按真源自己重算一遍）—— 只有独立复算才抓得到「对方的脚本本身错」；第 2 组证明门禁不是假绿；第 1 组是「跑完零报错 ≠ 对了」的反面教材（T4 / T8 跳过但退出码是 2）。


## 八、改动清单

| 文件 | 动作 | 要点 |
|---|---|---|
| `qiuyuan-guild/reviews/work/minimax/PROJECT-REVIEW-MiniMax-M3.1-Flash-2026-12-18-qiuyuan-dalu.md` | 新建 | 本审阅记录（审阅报告） |
| `qiuyuan-guild/registry/cross-repo-ledger.md` | 追加一行 | 登记 reviews/work/minimax/PROJECT-REVIEW-MiniMax-M3.1-Flash-2026-12-18-qiuyuan-dalu.md（状态：待验收 · 待大人复核） |
| `qiuyuan-guild/reviews/INDEX.md` | 脚本重生成 | 由 `scripts/gen-review-index.js --write` 从目录派生（★ 视图，非第二真源） |
| `qiuyuan-dalu/docs/snapshots/PROJECT-REVIEW-2026-12-18.md` | 由正文改为**指针件** | 正文迁至本报告；仓内只留指针 ＋ 审阅快照 |
| `qiuyuan-dalu/docs/README.md` | 追加一行 | 快照清单登记指针件（同笔索引登记 · `AGENTS.md` §4.5） |

**未改真源**：三份契约、guild 门禁脚本、dalu 源码与配置表、dalu 台账卡、dalu 的判据与规范文件 —— 本次审阅**一律只读**；本轮安置只新增上述 5 处文件／行。

★ **2026-12-18 大人追裁**：三份同口令报告（含本报告）统一降为 `reviews/work/<agent>/` 源材料，不再占 X- 正本号、不进台账；原 `X-0101/0102/0103` 台账行已删除。

★ **本仓那一侧的文件本轮未入库（未提交）** —— 因此 dalu 侧「只追加、就地销号」的纪律**未被触犯**：改写的是**本会话自产的未入库草稿**，不是已发表的历史（已发布件按上游流程第 9.4 节，任何人不得改写）。

## 九、审核

- **触发级别**：**L2（会审）** —— 本轮只产出审阅判定，**未改契约、未改判据、未改产品代码**；改动面跨「本仓文档层 ＋ 台账层 ＋ 门禁口径 ＋ 跨仓契约一致性」四个面，故定为会审。
- 依据：方案 §5.3 —— L0 自检 / L1 消费者审 / L2 会审 / L3 终审；本次由独立审查会话执行、按上游流程六步推进，并需 `arch` 与大人复核。
- ★ **C4 的已知误报源（上游流程第 4 节）**：`C4` 的「涉契约」判据是**文本命中**（正文出现 `contracts/`）—— 本记录**只读消费**契约，**未改契约**，故按**实际改动面**定为 L2，不为过门禁而填 L3。
- 审核者：`arch` + **大人**
- 结论：**不通过**
- 未通过项（逐条，与第二节一一对应）：
  1. 索引与仓根纪律文件里手抄的会腐烂数字（N-01 · N-02 · N-09 · N-10）
  2. 文档与实现的数量失真（N-03）
  3. 跨仓流程指针版本漂移（N-04）
  4. 上游标识符花名册的过期豁免（N-05）
  5. CI 实际覆盖门禁的说明不全（N-06）
  6. H1 写法判据的覆盖缺口（N-07）
  7. 目录名不合小写-kebab（N-08）
  8. 契约键集合与线上实际下发不一致（N-11 · N-12 · N-13 · N-14 · N-15）
  9. 上游提案编号冲突（N-16）
  10. Luban 源与生成物路径不同步（N-18）
  11. 门禁 T4 / T8 未覆盖 ⇒ 收尾「all green」不成立（G-14 · G-15 · G-16）
  12. 前作审阅条目 6 项仍未销号（P-02）

## 十、对照：与并行正本的差异（★ 并行源材料 · 不合并 · 谁都不改谁的）


> ★ **同一口令在 guild 侧同日共三份正本**：本报告 `reviews/work/minimax/PROJECT-REVIEW-MiniMax-M3.1-Flash-2026-12-18-qiuyuan-dalu.md`（本轮）· `reviews/work/workbuddy/PROJECT-REVIEW-WorkBuddy-Hunyuan-2026-12-18-qiuyuan-dalu.md`（WorkBuddy · 宝宝）· `reviews/work/qwenwork/PROJECT-REVIEW-QwenWork-QwenWork-2026-12-18-qiuyuan-dalu.md`（QwenWork），三份均按大人 2026-12-18 裁定降为 `work/` 源材料、不占 X- 正本号、不进台账。按上游流程第 5 节纪律 6：**各自成立、谁都不改对方的报告、差异在各自正本列出**。本轮**未合并**。

| 项 | 本报告（guild `reviews/work/minimax/PROJECT-REVIEW-MiniMax-M3.1-Flash-2026-12-18-qiuyuan-dalu.md`） | 并行正本 `X-0101`（guild 仓） |
|---|---|---|
| 落点 | `qiuyuan-guild/reviews/work/minimax/PROJECT-REVIEW-MiniMax-M3.1-Flash-2026-12-18-qiuyuan-dalu.md`（上游流程第 9 节的「唯一目录」· 大人 2026-12-18 裁定） | `guild/reviews/work/workbuddy/PROJECT-REVIEW-WorkBuddy-Hunyuan-2026-12-18-qiuyuan-dalu.md`（同一目录） |
| 总判定 | **不通过** | **不通过**（方向一致，不冲突） |
| 缺陷条数 | 18 条（规范层 12 ＋ 契约一致性 5 ＋ 生成物同步 1） | 1 条（L1）；`X-0102` 另 1 条（行尾对齐） |
| 侧重 | 文档体例 / 索引 / 门禁与反向测试 / 台账 / **跨仓契约一致性** | 六门禁 ＋ 24 条本仓门禁 ＋ `go build/vet` ＋ **数值独立复算** |
| 门禁 T4 / T8 未覆盖 | 判「未覆盖（不算绿）」 | 同样判未覆盖 |
| 重合项 | 双方都判「收尾非全绿」；★ 双方都验了门禁反向测试（我 20 条脚本全绿） | 同（双方各自验过） |
| 差异 1 | ★ 本轮独查：**契约 §3.3.1 只列 40 键，服务端实发 72 键**；`elemAtk` 传输形状契约与双端相反 | 未涉及 |
| 差异 2 | ★ 本轮独查：**提案编号 31 份中 29 份是自造占位号**，与 guild 已占号段主题冲突 | 未涉及 |
| 差异 3 | ★ 本轮独查：真源文件里手抄的份数 / 行数 / 清单已腐烂（AGENTS.md、docs/README.md、ARCHITECTURE.md） | 未涉及 |
| 差异 4 | ★ 本轮独查：前作 12 个未销号条目复跑 ⇒ **6 已销 / 6 未销** | 未涉及 |
| 差异 5 | **Luban 源与生成物路径未同批改** —— ★ 本条由 `X-0101` 提出，**本轮已独立复跑并确认成立**，收录为 N-18（不盲信：自己跑了一遍再采信） | ★ `X-0101` 唯一定位到这条 |
| 差异 6 | ★ **同日另有第三份正本** `reviews/work/qwenwork/PROJECT-REVIEW-QwenWork-QwenWork-2026-12-18-qiuyuan-dalu.md`（QwenWork）：定位到同一条 Luban 路径漂移（独立复现确认），并**另报「生成物行尾 CRLF↔LF 不一致（约 150 文件）」** —— ★ 本轮**未复现该条**：实测生成物 154 个文件**全为 LF**，源侧 20 CRLF / 46 LF ⇒ **本报告不采信该条**，留作待查（去向见「遗留问题」） | — |

> ★ **三者的不通过原因不同、可以叠加**：本报告说的是「规范层与契约层没守住」，`X-0101` 说的是「生成物与源不同步」，`X-0102` 另报行尾对齐。★ **谁都不改对方的报告** —— 需要合并或取其一，由大人裁。

## 本次未覆盖


> ★ 必填节 —— 防止「审了一部分」被读成「全审了」。逐条说明为什么没审。

1. **UE 编辑器依赖的两条门禁（T4 控件类型对照 · T8 投递意图 vs WBP 实际）** —— 本机 UE 编辑器未带 MCP 启动，`http://127.0.0.1:9903/mcp` 连不上；T4 明确打印「有 10 屏**未被覆盖** —— 不是『通过』」，T8 打印「editor not running, layout diff did not run」。
2. **产品代码运行时行为** —— 本轮是规范审查，未做 Go 单测 / `-race` / UE 编译 / PIE 实跑；第七节只按前作条目做了定点源码核对。
3. **数据库落库实测** —— 无 MySQL 实例；列名 / 索引 / 注释只核到 `db/migrations/` 的**文本层**，未核真库结构。
4. **画稿像素与几何还原** —— 依赖 T8，同第 1 条。
5. **`docs/refs/` 外部原文的正文** —— 按 `AGENTS.md` §3.1 ①「保留原名、一字未改」，只核命名与落点，未逐字比对原文。
6. **`docs/archive/` 正文质量** —— 只核首行「为什么在这儿」声明与判据提炼是否存在。
7. **死链 / 旧路径引用扫描** —— 未做全仓引用计数（`AGENTS.md` §4.4「移动即改引用」只做了抽样）。
8. **guild 仓自身的门禁与台账** —— guild 对本仓只读；本轮只读消费其契约、ADR 台账与脚本，未审 guild 内部合规性。
9. **台账「验证证据」节的逐条可复跑性** —— 只抽查了近 30 张卡 ＋ 全量关键词扫描，**未对 287 张卡逐条重跑其命令**（那需要逐卡还原环境，超出本轮范围）。


## 遗留问题


| # | 遗留项 | 去向 |
|---|---|---|
| 1 | N-01 / N-02 / N-09 / N-10：真源文件里手抄的份数 / 行数 / 清单过期 | 本仓（开卡改 ＋ 同笔改引用） |
| 2 | N-03：`ARCHITECTURE.md` 的绑定控件数 | 本仓（改成现跑命令） |
| 3 | N-04：跨仓流程版本指针（v1.4 → v2.1） | 本仓（`SKILL-ROUTING.md` ×2 ＋ `PITFALLS.md` ×1） |
| 4 | N-05：上游 `PLANNED` 花名册过期豁免 | **上游 guild**（被审仓只读，不代改） |
| 5 | N-06：CI 覆盖说明漏 T8 / T23 | 本仓（`GATES.md` 第 1 节） |
| 6 | N-07：H1 判据覆盖缺口 | 本仓（扩 `check-doc-plain-header.js` 扫描范围） |
| 7 | N-08：`docs/refs/UMG-Layout-Reference/` 目录名 | 本仓（改名 ＋ 同笔改引用） |
| 8 | N-11：服务端多发 32 键（其中 16 键契约全文 0 命中，且无登记） | **上游 guild**（契约补齐）＋ 本仓（把缺口登记成提案） |
| 9 | N-12：`elemAtk/elemRes` 传输形状（契约 §3.3.1 与 §5.3 自相矛盾） | **上游 guild**（契约统一口径） |
| 10 | N-13：属性名单 16 键不在契约 §7.2；`ATTRIBUTE-NAMING.md` §2 表只 53 项且含 8 个已废名 | 本仓（更新 §2 表 ＋ 对齐契约）+ **上游 guild**（§7.2 补键） |
| 11 | N-14：契约 §3.1 `Role` 三处列名未跟上本仓改名 | **上游 guild**（契约同步；是否属 ADR-0001「逻辑模型」的例外由大人裁） |
| 12 | N-15：13 个服务端动作未入契约；`refine_artifact_seal` 全库零登记 | 本仓（先登记成提案）＋ **上游 guild**（入契约或明确 deferred） |
| 13 | N-16：提案编号 29/31 为自造占位号，与 guild 已占号段冲突 | 本仓（回填正式号 ＋ 或改用「占位号不落文件名」的命名）+ **上游 guild**（指派号段） |
| 14 | N-18：Luban 源（CSV note / XML comment）与生成物路径未同批改 | 本仓（改三条源 ＋ 重跑 `data/gen.sh` ＋ `PITFALLS` 加一条「docs 分类 / 批量改路径须同批改源」）|
| 15 | 第七节 6 项未销号（H-3 / M-2 / M-8 / M-9 / M-15 / M-16） | 本仓（属功能实现面，**不在本轮规范审查范围**，另开一轮） |
| 16 | 第六节存量清单中的 guild 侧记录缺节（`X-0076`~`X-0083`） | **上游 guild** |
| 17 | 10.1 的四条流程提案 | **待大人裁** |


## 执行环境（可选 · 仅供回溯）


> ★ 放尾部、可选、不参与判定、不作质量评据（上游流程第 4 节）。**禁据此排序或评级**。

| 项 | 值 |
|---|---|
| 工具 / 版本 | Node.js v22.23.2 · 门禁脚本 20 条（逐条 `--self-test`）· `cmd //c check-gates.bat` |
| 分工 | 主 agent 汇总判定（机械判据 ＋ 独立复算 ＋ 前作复跑 ＋ 成文）＋ 两条并行分工：文档体例层、跨仓契约层；台账层由主 agent 直查 |
| 模型 | MiniMax M3.1-Flash（独立审查会话） |
| 日期 | 2026-12-18 |
| 平台 | Windows 10.0.26300 x64 · 本机 Python 指向 WindowsApps 存根（T8 因此不可用） |

> ★ **本轮安置的改动面**：guild 侧新增 1 份正本 ＋ 台账 1 行 ＋ 索引重生成；dalu 侧把上一轮的仓内草稿改为**指针件**（★ 该文件为本会话自产的**未入库草稿**，故改写它**不违反**「只追加、就地销号」—— 已发表件按上游流程第 9.4 节任何人不得改写）。★ 未改任何真源：三份契约、门禁脚本、产品代码、台账卡内容一字未动。
