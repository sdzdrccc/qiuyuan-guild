# qiuyuan-dalu 全仓审阅（WorkBuddy · Hunyuan）—— 缺陷清单 · 变更包 · 门禁落地

- 来源：WorkBuddy（宝宝）· 模型 Tencent Hunyuan Hy · 2026-12-18 大人「严格按审阅流程审查项目」口令下产出

- 状态：**待复核**
- 发起方：**大人**（2026-12-18 指令「严格按照审阅流程，审查项目出审查文档」；范围经确认锁定为「dalu 全仓」）
- 执行者：`review`（WorkBuddy · 宝宝）
- 日期：2026-12-18
- 覆盖模块：qiuyuan-dalu 全仓（guild 六门禁 + 本仓 24 门禁 + go build/vet + Luban 生成幂等 + 数值独立复算）
- 契约引用（只读消费）：`contracts/protocol-contract.md` · `contracts/data-contract.md` · `contracts/asset-ref-contract.md`
- **审阅快照**：guild `2190bc2` ／ dalu `f968e44`（工作区干净）—— 仅标识本次看到哪一刻（≠ 门禁基线）

---

## 一、审阅对象与判定

对象 = `F:/zxc/Project/qiuyuan-dalu` 全仓当前 HEAD `f968e44`；机械判据覆盖 guild 六门禁、本仓 24 门禁、编译/静态检查、Luban 生成幂等、数值独立复算。

| 审阅项 | 判定 | 依据（命令 + 输出见 §七） |
|---|---|---|
| guild 六门禁常规模式 | **通过** | 6 脚本全 `exit=0`；存量 warn 逐条进 §六 |
| guild 六门禁反向自测 | **通过** | 91/14/42/111/50/13 用例全绿（铁律 5） |
| 本仓 T1~T24 门禁套件 | **通过（含 2 项 SKIPPED）** | 0 FAILED；`exit=2`（T4 无 MCP / T8 无编辑器）—— 判据本身未覆盖，进 §本次未覆盖 |
| go build ./... / go vet ./... | **通过** | `server/` 下均 `exit=0` |
| Luban 生成幂等 | **不通过**（发现 1 缺陷） | 两跑结果一致但生成物 ≠ HEAD：`qydl_artifact_seal_config.json`、`PhysiqueDefConfig.go` |
| 数值独立复算（灵根概率 / 黑暗根边界 / 品阶档位） | **通过** | 概率合计 1,000,000 ppm；无全零根数档；`qydl_grade_config` 1–700 铺满 |
| 契约↔实现一致性 | **通过** | T2 `check-contract-fields.js` exit=0；`check-contract-gate` G1 绿 |

**总判定：不通过（1 项）—— 生成物未与源同步；其余全部通过。** 缺陷为 L1、下游可自修，不开 ADR、不动契约。

## 二、缺陷清单

### 缺陷 1（L1）· `T-0273` docs 分类只改生成物、漏改 Luban 源

- **现象**：`data/gen.sh` 连跑两次，均产生同样 2 处 diff（生成幂等成立 ⇒ 不是随机问题，是生成物与源长期不一致）：
  - `data/gen/json/qydl_artifact_seal_config.json`：`note` 字段 HEAD 为 `docs/game-design/ARTIFACT-ATTRIBUTES.md`，重新生成回到 `docs/ARTIFACT-ATTRIBUTES.md`；
  - `server/internal/platform/config/gen/PhysiqueDefConfig.go`：`TagSuffix` 注释 HEAD 为 `docs/project/M1-IMPLEMENTATION.md`，重新生成回到 `docs/M1-IMPLEMENTATION.md`。
- **根因（可复现）**：
  - `git show 48e28a6 -- <两生成物>` 显示这两行正是 T-0273 把旧路径 `docs/` 改成新路径 `docs/game-design/`、`docs/project/` 的那一刀；
  - 同源的 `data/datas/qydl_artifact_seal_config.csv:2` 与 `data/defines/30_physique.xml:40` 至今仍是旧路径 `docs/ARTIFACT-ATTRIBUTES.md` / `docs/M1-IMPLEMENTATION.md`（`git show --stat 48e28a6 -- <两源>` 为空 ⇒ 源从未被改）；
  - `48e28a6` = `T-0273`，其记录 §「移动即改引用」自称「`docs/**` 中的旧路径在同批内**全量**改为新路径」—— 实际只改了生成物这一层，源被漏掉，自陈与事实不符。
- **影响**：任何人重跑 `data/gen.sh`（改表、GM 保存走临时目录生成、CI 复现）都会把这两处路径悄悄改回旧值；生成物与源不可互相复现，违反「源为唯一真源」。旧路径 `docs/ARTIFACT-ATTRIBUTES.md`、`docs/M1-IMPLEMENTATION.md` 在分类后**已不存在**（现分别在 `docs/game-design/`、`docs/project/`），即生成物里的注释会指向死链。
- **判定**：**不通过**（L1 · 下游可修）；**判据修正 / 豁免均不适用** —— 这是真缺陷不是误报。
- **处置**：下游 dalu 直接修（两源各改一行路径 → 重跑 `data/gen.sh` → 生成物与源一致）；《PITFALLS》加一条「docs 分类 / 批量改路径时，Luban 源（CSV note、XML comment）与生成物须同批改，否则 `gen.sh` 会还原」；归属 T-0273 的姐妹卡。
- **未就地修**：审阅只读——验证时已 `git checkout --` 还原两处生成物，工作区恢复干净（`git status` 空）。

## 三、契约变更包

无。本次审阅未发现需改 `contracts/` 的缺陷；契约字段、语义、版本史一字未动。

## 四、门禁落地

未新增/修改门禁脚本。缺陷 1 属「一次性路径漏改」，不是可机械复现的判据缺口——但**生成幂等门禁缺位**值得登记为流程提案（见 §五）。

## 五、流程完善提案（未改真源，待裁）

1. **增设「生成幂等」门禁**：`bash data/gen.sh` 后 `git status --short data/gen server/internal/platform/config/gen` 应为空。本次缺陷正是靠这一步抓出；当前门禁套件（T1~T24）未覆盖「生成物与源可互相复现」这一环。落点建议 `check-gates.bat` 新增一步（依赖 Luban 工具在场，`LUBAN` 缺失时 SKIPPED 不算绿），真源写入 `docs/project/GATES.md`。
2. **docs 批量改路径的覆盖清单**：T-0273 的「移动即改引用」漏了 Luban 源。建议把 `data/datas/*.csv` 的 note 列与 `data/defines/*.xml` 的 comment 列入路径改名的必查清单（进 `docs/project/conventions/DOC-CONVENTIONS.md` 或 DATA-LAYOUT.md）。

## 六、存量清单（warn 逐条不掩盖）

| 来源 | 警告 | 性质 |
|---|---|---|
| check-data R4 | 2 处「向后回填」引用（unknown / body_name）未落成取值表 | 契约已写明去向，存量 |
| check-data R5 | 18 处待裁项（里程碑级） | 存量，ADR 台账无 proposed |
| check-data R8 | `protocol-contract.md` 4 处行尾空单元格（214/215/225/226） | 存量表格瑕疵 |
| check-identifiers I1 | 9 处退役名未标（`shenshi_pool_regen_ppm` ×6、`qydl_equip_attr_pool_config` ×2、`qydl_artifact_affix_pool_config` ×1）＋ 1 处 `qydl_artifact_skill_config` 应从 PLANNED 删 | 存量，跨仓文档/花名册 |
| check-records C1 | 3 篇缺「改动清单」（X-0075/76/77）· 5 篇缺「验证证据」（X-0076/77/81/82/83）· 5 篇缺「审核」（同） | 存量记录，纪元前 |
| T1 表格（dalu） | 6 处行尾空单元格：`TECHNIQUE-SPELL-SYSTEM.md` 3 处（note 列，存量）＋ `GUILD-PROPOSAL-X0083.md` 3 处（X0083 提案，存量） | 存量表格瑕疵；★ 注意 guild R8 只扫 guild 仓，dalu 侧靠 T1 抓（坑 9 未覆盖盲区） |
| T3 记忆 | 3 个日志超 2 万字符（10-02 / 10-13 / 11-15） | 存量，待提炼成索引后删 |
| T21 | 2 条警告（「结构体有、冒烟没断言」） | 存量，覆盖不足非错误 |

## 七、可复现验证证据（命令 + 输出）

```
# 快照
git -C F:/zxc/Project/qiuyuan-guild log --oneline -1        # 2190bc2 ...
git -C F:/zxc/Project/qiuyuan-dalu  log --oneline -1        # f968e44 ...
git -C F:/zxc/Project/qiuyuan-dalu status --short           # (空 = 干净)

# guild 六门禁（常规）—— 全 exit=0
node scripts/check-data.js                  # 结果：通过（10 项通过 / 6 警告）
node scripts/check-contract-gate.js         # 结果：通过（1 项通过 / 0 警告）
node scripts/check-identifiers.js           # 结果：通过（1 项通过 / 9 警告）
node scripts/check-records.js               # 结果：通过（50 项通过 / 3 警告）
node scripts/check-doc-anchors.js           # 结果：通过（25 项通过 / 0 警告）
node scripts/check-asset-ref.js             # 结果：通过（5 项通过 / 0 警告）

# 反向自测（铁律 5）—— 全绿
node scripts/check-data.js --self-test       # 91/91
node scripts/check-contract-gate.js --self-test  # 14/14
node scripts/check-identifiers.js --self-test    # 42/42
node scripts/check-records.js --self-test        # 111/111
node scripts/check-doc-anchors.js --self-test    # 50/50
node scripts/check-asset-ref.js --self-test      # 13/13

# 本仓 24 门禁套件
cd F:/zxc/Project/qiuyuan-dalu && CI=1 cmd //c check-gates.bat < /dev/null
# RESULT: NOT green - some gates SKIPPED  (T4 无 MCP / T8 无编辑器)；0 FAILED，exit=2
# T7 通过（12 条）· T16 通过（43 表 359 列 + 51 配置表 403 列）· T24 通过（UE 44 文件 + 配置 82 文件，0 违规）

# 编译与静态检查
cd server && go build ./...   # exit=0
cd server && go vet ./...     # exit=0

# Luban 生成幂等 —— 缺陷 1 证据
bash data/gen.sh    # run1 → git status: M qydl_artifact_seal_config.json, M PhysiqueDefConfig.go
bash data/gen.sh    # run2 → 同上两处 M（生成幂等，但 ≠ HEAD）
git diff -- data/gen/json/qydl_artifact_seal_config.json
#  "note": "炼气门槛 出处 docs/game-design/ARTIFACT-ATTRIBUTES.md"
# -"note": "炼气门槛 出处 docs/ARTIFACT-ATTRIBUTES.md"
git diff -- server/internal/platform/config/gen/PhysiqueDefConfig.go
#  TagSuffix 注释 docs/project/M1-IMPLEMENTATION.md → docs/M1-IMPLEMENTATION.md
git show 48e28a6 -- <两生成物> | grep -E '^[-+].*(ARTIFACT-ATTRIBUTES|M1-IMPLEMENTATION)'  # 确为 T-0273 改路径
git show --stat 48e28a6 -- data/datas/qydl_artifact_seal_config.csv data/defines/30_physique.xml  # 空 = 源未改
grep -n 'ARTIFACT-ATTRIBUTES.md' data/datas/qydl_artifact_seal_config.csv   # 仍是 docs/ARTIFACT-ATTRIBUTES.md
grep -n 'M1-IMPLEMENTATION.md' data/defines/30_physique.xml                 # 仍是 docs/M1-IMPLEMENTATION.md
git checkout -- <两生成物>   # 审阅只读：还原，工作区恢复干净

# 数值独立复算（另写 python 脚本，不复用门禁）
python - <<'PY'
import csv
rows=[r for r in csv.DictReader(open('data/datas/qydl_spirit_root_grade_config.csv',encoding='utf-8')) if not r['quality'].startswith('#')]
print('prob_sum=',sum(int(r['prob_ppm']) for r in rows))   # 1000000 → PASS
print('zero_root_rows=',[r['name'] for r in rows if all(int(r[k+'_min'])==0 for k in ('variant','wuxing','dark'))])  # [] → PASS
g=[r for r in csv.DictReader(open('data/datas/qydl_grade_config.csv',encoding='utf-8')) if not r['category_id'].startswith('#')]
print('grade_rows=',len(g),'range=',min(int(r['quality_min']) for r in g),max(int(r['quality_max']) for r in g))  # 349 / 1~700
PY
```

## 八、改动清单

| 文件 | 动作 | 要点 |
|---|---|---|
| `reviews/work/workbuddy/PROJECT-REVIEW-WorkBuddy-Hunyuan-2026-12-18-qiuyuan-dalu.md` | 新建 | 本审阅记录 |
| `registry/cross-repo-ledger.md` | 追加一行 | 登记 reviews/work/workbuddy/PROJECT-REVIEW-WorkBuddy-Hunyuan-2026-12-18-qiuyuan-dalu.md（状态：待验收） |

**未改真源**：契约（三份）、guild 门禁脚本、dalu 源码与配置表、dalu 记录卡 —— 本次审阅**一律只读**，未改动任何被审对象文件。验证生成物时产生的 2 处 diff 已 `git checkout --` 还原。

## 九、审核

- **触发级别**：L1（缺陷 1 为下游 dalu 内部的路径同步，未动契约、未动游戏数值、未动协议结构）
- 依据：第八节的分流规则 —— 本仓/下游内部能修的（配置表源 + 生成物 + 文档）下游直接修；无 ADR、无契约变更包
- 审核者：`arch` + **大人**
- 结论：**待复核**（大人复核后填 通过 / 不通过）
- 未通过项：缺陷 1（Luban 源↔生成物路径不同步）—— 交给下游开卡修，复跑 `data/gen.sh` 无 diff 后销号

## 本次未覆盖

- **T4**（WBP 类型交叉校验）：本机无 MCP / UE 编辑器未运行 → SKIPPED，**不算通过**；10 屏 BindWidget↔WBP 未被覆盖。
- **T8**（UI diff：交付意图 vs 实际 WBP）：编辑器未运行 → SKIPPED，**不算通过**；8 屏布局还原差异未验。
- **DB 实测**（`qydl` 库表结构 / 注释 HEX 复核）：本机 `mysql root` 需密码，按大人偏好不在会话中处理凭证 → 未连库；改用迁移静态核对（T16 全绿）替代。**未验证真实库状态**。
- 世界观库（`F:/zxc/db/虬渊大陆`）/ `gbe-studio` / `gbe-assets`：本次范围仅 dalu 全仓，未审（属项目群全量审查范围，另开）。
- 服务端逻辑正确性 / 端到端玩法（战斗、建角、天道等）：本次只跑编译与静态检查，未做运行时行为测试。

## 遗留问题

| # | 问题 | 去向 |
|---|---|---|
| 1 | 缺陷 1（生成物↔源路径不同步） | 下游 dalu 开卡修（两源改路径 + 重跑 gen.sh + 补 PITFALLS），复跑无 diff 后销号 |
| 2 | 增设生成幂等门禁（§五提案 1） | 待大人裁定是否落 `check-gates.bat`；同意则开 T 卡 |
| 3 | docs 路径改名必查清单补 Luban 源（§五提案 2） | 待大人裁定，落入 `DOC-CONVENTIONS.md` 或 `DATA-LAYOUT.md` |
| 4 | T4/T8 未覆盖（无编辑器） | 待本机起 UE 编辑器 + MCP 后补跑，另开复审 |
| 5 | DB 实测未连库 | 待大人在本地环境自行验收，或授权凭证后补跑（反事实复验：gbk 重建校 HEX） |

## 执行环境（可选 · 仅供回溯）

- 工具 / 版本：WorkBuddy · Node.js（guild 门禁）· Go（server 编译）· Python 3.13（独立复算）· Luban.exe（2026-09-10）· MySQL 8.0.46（未连库）
- 模型：Tencent Hunyuan Hy
- 日期：2026-12-18
