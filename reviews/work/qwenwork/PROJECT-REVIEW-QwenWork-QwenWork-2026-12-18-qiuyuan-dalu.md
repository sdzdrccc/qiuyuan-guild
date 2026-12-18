# qiuyuan-dalu 全仓审阅（QwenWork）—— 缺陷清单 · 变更包 · 门禁落地

- 来源：QwenWork（横向审阅职能）· 模型 QwenWork · 2026-12-18 大人「严格按审阅流程审查项目」口令下产出

- 状态：**待复核**
- 发起方：**大人**（2026-12-18 指令「严格按照审阅流程，审查项目出审查文档」；范围经确认锁定为「dalu 全仓」）
- 执行者：`QwenWork`（横向审阅职能）
- 日期：2026-12-18
- 覆盖模块：qiuyuan-dalu 全仓（本仓 24 门禁 + go build/vet + Luban 生成幂等 + 数值独立复算 + 门禁反向自测）
- 契约引用（只读消费）：`contracts/protocol-contract.md` · `contracts/data-contract.md` · `contracts/asset-ref-contract.md`
- **审阅快照**：guild `2190bc2` ／ dalu `f968e44`（工作区干净）—— 仅标识本次看到哪一刻（≠ 门禁基线）

---

## 一、审阅对象与判定

对象 = `F:/zxc/Project/qiuyuan-dalu` 全仓当前 HEAD `f968e44`；机械判据覆盖本仓 24 门禁、go build/vet、Luban 生成幂等、数值独立复算、门禁反向自测。

| 审阅项 | 判定 | 依据（命令 + 输出见 §七） |
|---|---|---|
| 本仓 T1~T24 门禁套件（常规模式） | **通过（含 2 项 SKIPPED）** | 0 FAILED；退出码 2 —— T4 无 MCP、T8 无 Python，判据本身未覆盖，进「本次未覆盖」 |
| 门禁反向自测（抽查 5 支） | **通过** | T9 30/30 · T16 45/45 · T24 15/15 · T1 9/9 · T18 全绿 —— 绿灯不是假绿 |
| `go build ./...` / `go vet ./...` | **通过** | 本机跑，两笔均 `exit=0` |
| Luban 生成幂等（生成物 ↔ 源可互相复现） | **不通过**（发现 1 缺陷） | 跑 `data/gen.sh` 后：忽略换行符仍有 **2 个生成物内容回退旧值**；且**全部生成物 CRLF↔LF 不一致** |
| 数值独立复算（灵根 `prob_ppm` 合计） | **通过** | 本会话自算 8 行相加 = **1,000,000 ppm**，与门禁读数一致 |
| 契约 ↔ 实现一致性（T2 客户端侧） | **通过** | §5.1 契约 23 字段 = 客户端 23；§3.3.1 契约 40 键 ≥ 面板 39 字段 |

**总判定：不通过（1 项）—— 生成物未与源同步。** 该缺陷为 L1、下游可自修，不动契约、不开 ADR。

## 二、缺陷清单

### 缺陷 1（L1）· Luban 生成物与源不同步（两条独立子因）

跑 `bash data/gen.sh` 后，`git status` 把**所有**生成物标成已改。逐条拆开后是**两件不同的事**：

**子因 A — 真内容漂移（2 个文件）**
忽略换行符再比，只剩 2 个文件是真的内容变了：
- `data/gen/json/qydl_artifact_seal_config.json`
- `server/internal/platform/config/gen/PhysiqueDefConfig.go`

现象：这两处生成物里写的是**旧路径**，而 HEAD 已改成**新路径**。即——有人当年做「docs 分类迁移」（T-0273）时，只改了生成物这一层，**没回写 Luban 的源**（`data/datas/*.csv` 的 note 列、`data/defines/*.xml` 的 comment）。结果任何人重跑 `gen.sh`，这两处路径就被悄悄还原成旧值（旧路径文件在迁移后已不存在 ⇒ 生成物注释指向死链）。

**子因 B — 全量换行符不一致（约 150 个文件）**
本机 `git checkout` 把已提交的生成物铺成 **LF**，而 Luban 在 Windows 上吐 **CRLF**。于是 `gen.sh` 一跑，**每个**生成物都因行尾不同被判「已改」（git 提示 `CRLF will be replaced by LF the next time Git touches it`）。这不是内容错，是**落库行尾与生成器输出行尾没对齐**——换机器 / CI 复现时，生成链路看起来「全脏」。

- **判据**：源为唯一真源；生成物必须能由源复现、且复现结果与入库字节一致（本仓 `AGENTS.md` §5 生成链路 + 上游流程 §6 坑 1「跑完没报错 ≠ 对了」）。
- **判定**：**不通过**（L1 · 下游可修）。判据修正 / 豁免均不适用——这是真缺陷，不是误报。
- **处置（建议，本审查只读未改）**：
  1. 子因 A：把 `data/datas/qydl_artifact_seal_config.csv` 的 note、`data/defines/30_physique.xml` 的 comment 两处路径，从旧路径改成新路径，与生成物对齐 → 重跑 `data/gen.sh` → 生成物与源一致。
  2. 子因 B：给生成物路径加 `.gitattributes`（如 `data/gen/** text eol=lf` 且让 Luban 输出对齐，或统一 `text working-tree-encoding`），使「重跑生成」不再产生纯行尾噪声。
  3. 增设「生成幂等」门禁：`bash data/gen.sh` 后 `git diff --ignore-cr-at-eol --quiet data/gen server/internal/platform/config/gen` 应无差异（见 §五提案 1）。
- **未就地修**：审阅只读——验证时已 `git checkout --` 还原全部生成物，工作区恢复干净（`git status` 空）。

## 三、契约变更包

无。本次审阅未发现需改 `contracts/` 的缺陷；契约字段、语义、版本史一字未动。

> 观察（非缺陷、非判定项）：T2 只核对**客户端**结构体 ↔ 契约 §3.3.1（40 键），对**服务端下行多发键**是否已登记进契约，本仓无门禁覆盖。这是一处「判据没扫到」的空白（上游流程 §6 坑 9「未覆盖 → 静默」），登记进「遗留问题」给去向，不在本轮下判。

## 四、门禁落地

未新增/修改门禁脚本。缺陷 1 属「路径漏改 + 行尾未对齐」，其中子因 B（生成幂等）值得固化为门禁，已写进 §五提案，未擅自落地。

## 五、流程完善提案（未改真源，待裁）

1. **增设「生成幂等」门禁**：`data/gen.sh` 跑完后，`git diff --ignore-cr-at-eol --quiet data/gen server/internal/platform/config/gen` 必须为空。本轮缺陷正是靠这一步抓出；当前 T1~T24 未覆盖「生成物 ↔ 源可互相复现」这一环。落点建议 `check-gates.bat` 新增一步（Luban 不在场时 SKIPPED，不算绿），真源写入 `docs/project/GATES.md`。
2. **生成物行尾统一**：给 `data/gen/**` 与 `server/internal/platform/config/gen/**` 在 `.gitattributes` 钉死行尾，消除「重跑即全脏」的噪声。
3. **docs 批量改路径的必查清单**：把 Luban 源（`data/datas/*.csv` 的 note、`data/defines/*.xml` 的 comment）列进路径改名的必查清单（进 `docs/project/conventions/DOC-CONVENTIONS.md` 或 `DATA-LAYOUT.md`），避免「只改生成物、漏改源」。

## 六、存量清单（warn 逐条不掩盖）

| 来源 | 警告 | 性质 |
|---|---|---|
| T1 表格（dalu） | 6 处行尾空单元格：`TECHNIQUE-SPELL-SYSTEM.md` 3 处 + `GUILD-PROPOSAL-X0083.md` 3 处 | 存量表格瑕疵 |
| T3 记忆 | 项目级记忆 5592/3000（186%）超平台提示值 | 建议精简，不阻断 |
| T13 编码 | `gm-log.bat`/`gm-start.bat`/`gm-stop.bat` 含非 ASCII（GBK） | 换英文 Windows 会翻车，长治建议改 ASCII-only |
| T21 | 2 条警告（Attributes 34 键、Character 7 键冒烟未断言） | 覆盖不足非错误 |
| check-data R4 | 2 处「向后回填」引用未落成取值表 | 契约已写明去向，存量 |
| check-data R5 | 18 处待裁项（里程碑级） | 存量 |
| check-data R8 | `protocol-contract.md` 4 处行尾空单元格 | 存量表格瑕疵 |
| check-identifiers I1 | 9 处退役名未标 + `qydl_artifact_skill_config` 已建仍在 PLANNED | 存量，跨仓文档/花名册 |
| check-records C1 | 3 篇缺「改动清单」· 5 篇缺「验证证据/审核」 | 存量记录 |

## 七、可复现验证证据（命令 + 输出）

```bash
# 快照
git -C F:/zxc/Project/qiuyuan-guild rev-parse --short HEAD   # 2190bc2
git -C F:/zxc/Project/qiuyuan-dalu  rev-parse --short HEAD   # f968e44
git -C F:/zxc/Project/qiuyuan-dalu  status --porcelain       # (空 = 干净)

# 本仓 24 门禁套件
cd F:/zxc/Project/qiuyuan-dalu && CI=1 cmd.exe //c check-gates.bat
# 0 FAILED; exit=2 (T4 无 MCP / T8 无编辑器 SKIPPED)

# 门禁反向自测（证明绿灯不是假绿）
node tools/check-doc-index.js --self-test    # 30/30 全绿
node tools/check-db-naming.js --self-test    # 45/45 全绿
node tools/check-qydl-prefix.js --self-test  # 15/15 全绿
node tools/check-tables.js --self-test       # 9/9 全绿
node tools/check-attr-naming.js --self-test  # 全绿

# 编译与静态检查
cd server && go build ./...   # exit=0
cd server && go vet ./...     # exit=0

# Luban 生成幂等 —— 缺陷 1 证据
bash data/gen.sh
git status --short data/gen server/internal/platform/config/gen | wc -l
#   ↑ 原始「全脏」≈ 150+（含 CRLF 噪声）
git diff --ignore-cr-at-eol --name-only data/gen server/internal/platform/config/gen
#   ↑ 忽略换行后只剩 2 个真内容漂移：
#       data/gen/json/qydl_artifact_seal_config.json
#       server/internal/platform/config/gen/PhysiqueDefConfig.go
git diff --ignore-cr-at-eol -- data/gen/json/qydl_artifact_seal_config.json
#  "note": "炼气门槛 出处 docs/game-design/ARTIFACT-ATTRIBUTES.md"
# -"note": "炼气门槛 出处 docs/ARTIFACT-ATTRIBUTES.md"
git diff --ignore-cr-at-eol -- server/internal/platform/config/gen/PhysiqueDefConfig.go
#  TagSuffix 注释 docs/project/M1-IMPLEMENTATION.md → docs/M1-IMPLEMENTATION.md
git checkout -- data/gen server/internal/platform/config/gen   # 还原，status 归 0

# 数值独立复算（不看门禁输出，自己加）
# qydl_spirit_root_grade_config.csv prob_ppm 列：
# 4000 + 250000 + 390000 + 220000 + 50000 + 70000 + 15000 + 1000 = 1,000,000 ✓
```

## 八、改动清单

| 文件 | 动作 | 要点 |
|---|---|---|
| `reviews/work/qwenwork/PROJECT-REVIEW-QwenWork-QwenWork-2026-12-18-qiuyuan-dalu.md` | 新建 | 本审阅记录 |
| `registry/cross-repo-ledger.md` | 追加一行 | 登记 reviews/work/qwenwork/PROJECT-REVIEW-QwenWork-QwenWork-2026-12-18-qiuyuan-dalu.md（状态：待验收） |

**未改真源**：契约（三份）、guild 门禁脚本、dalu 源码与配置表、dalu 记录卡 —— 本次审阅**一律只读**，未改动任何被审对象文件。验证生成物时产生的 diff 已 `git checkout --` 还原。

## 九、审核

- **触发级别**：L1（缺陷 1 为下游 dalu 内部的生成链路同步，未动契约、未动游戏数值、未动协议结构）
- 依据：第八节的分流规则 —— 本仓/下游内部能修的（配置表源 + 生成物 + .gitattributes）下游直接修；无 ADR、无契约变更包
- 审核者：**大人**
- 结论：**待复核**（大人复核后填 通过 / 不通过）
- 未通过项：缺陷 1（Luban 源↔生成物不同步）—— 交给下游开卡修，复跑 `data/gen.sh` 无 diff 后销号

## 本次未覆盖

- **T4**（WBP 类型交叉校验）：本机无 MCP / UE 编辑器未运行 → SKIPPED，**不算通过**；10 屏 BindWidget↔WBP 未被覆盖。
- **T8**（UI diff：交付意图 vs 实际 WBP）：无可用 Python 解释器 → SKIPPED，**不算通过**。
- **DB 实测**（`qydl` 库表结构 / 注释 HEX 复核）：未连库；改用迁移静态核对（T16 全绿）替代。**未验证真实库状态**。
- **服务端下行键 ↔ 契约 §3.3.1 全量覆盖**：本仓无门禁扫这一环（见 §三观察），本轮仅登记为遗留，未下判。
- 世界观库（虬渊大陆）/ `gbe-studio` / `gbe-assets`：本次范围仅 dalu 全仓，未审。
- 服务端逻辑正确性 / 端到端玩法：本次只跑编译与静态检查，未做运行时行为测试。

## 遗留问题

| # | 问题 | 去向 |
|---|---|---|
| 1 | 缺陷 1 子因 A：两处 Luban 源路径未回写 | **本仓 dalu**（改 CSV note + XML comment → 重跑 gen.sh → 对齐） |
| 2 | 缺陷 1 子因 B：生成物 CRLF↔LF 未对齐 | **本仓 dalu**（`.gitattributes` 钉行尾） |
| 3 | §五提案 1「生成幂等」门禁缺位 | **本仓 dalu**（`check-gates.bat` 加一步 · 真源进 `GATES.md`） |
| 4 | §五提案 3「批量改路径必查 Luban 源」未入约定 | **本仓 dalu**（进 `DOC-CONVENTIONS.md` / `DATA-LAYOUT.md`） |
| 5 | 服务端下行多发键 ↔ 契约 §3.3.1 无门禁覆盖 | **本仓 dalu**（自建覆盖判据）+ 视缺口大小**上游 guild**（补契约） |
| 6 | `qydl_artifact_skill_config` 已建仍在 PLANNED 花名册 | **上游 guild** |
| 7 | §五三条流程提案 | **待大人裁** |

## 执行环境（可选 · 仅供回溯）

- 工具 / 版本：QwenWork · Node.js（门禁 24 支逐条跑，含 5 支 `--self-test`）· Go（本机 server 编译）· Luban.exe（`/f/zxc/Luban/Luban.exe`）
- 模型：QwenWork
- 日期：2026-12-18
- 平台：Windows 10.0.26300 x64
