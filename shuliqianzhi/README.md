# 讲义修订后的批注迁移

[返回作品集](../README.md)　·　[数理千知工程设计](./engineering.md)　·　[核心算法](./anchors.mjs)　·　[命令行入口](./migrate.mjs)　·　[测试用例](./test/anchors.test.mjs)

**新版只剩一个匹配，为什么还要人工复核？** 旧讲义的例题和答案里都有 `x > 0`，学生在例题旁问“为什么严格大于？”修订时删掉了例题。若只看新版，那条笔记就会被挂到答案上。

我把这个问题拆成一个独立的纯文本实验。输入同一章节的两个版本和旧选区，输出按原顺序排列的迁移报告。程序只为有依据的位置给出目标选区，其余交给使用者复核。[数理千知阅读器](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/reader/reading-location.mjs#L50-L72)在段落层面处理原文定位。本实验研究段落内的选区，不连接线上笔记数据库。

## 复现两个相反的结果

需要 Node.js 22 或更高版本，无第三方依赖。从 `zzlian` 仓库根目录执行以下命令。

```sh
cd shuliqianzhi
node migrate.mjs examples/before.md examples/after.md examples/notes.json
node --test
```

**可以迁移**　[示例讲义](./examples)在中值定理一章插入了小标题。“开区间可导”在两版中各出现一次，选区从 `[18, 23)` 移到 `[26, 31)`。报告给出 `matched` 和 `unique`，原批注内容保持不变。

**需要复核**　在同一目录运行下面的命令，复现开头的反例。

```sh
node --input-type=module -e "import { migrate } from './anchors.mjs'; console.log(migrate('例题：x > 0。答案：x > 0。', '答案：x > 0。', [{ start: 3, end: 8 }])[0])"
```

结果是 `status = review`、`reason = ambiguous`、`count = 1`，没有 `target`。候选数量只说明相同文字出现了几次，不能证明剩下的那一处就是原来的选区。

## 决策顺序

| 先满足的条件 | 返回结果 | 处理方式 |
| --- | --- | --- |
| 文本没有变化，只调整字号或分页 | `unchanged` | 沿用旧选区，重复短语也能原位保留 |
| 新版找不到所选文字 | `review / not-found` | 保留原记录，不改写公式或折叠空格 |
| 新旧文本各命中一次 | `matched / unique` | 使用新版中的精确位置 |
| 出现重复，且上下文能唯一定位 | `matched / context` | 对照左右各最多 32 个 UTF-16 编码单元，检查两版的唯一性 |
| 其余情况 | `review / ambiguous` | 返回候选总数和最多 8 个候选偏移，交给使用者判断 |

同一批笔记中，重复短语共享扫描结果。最后一条引用该短语的批注处理完就释放缓存。搜索按一个编码单元逐步推进，以便在 `aaa` 中找到两处重叠的 `aa`。

## 接口与数据边界

调用方先按稳定的章节或内容块 ID 配对，再调用 `migrate(previous, next, notes)`。文件使用 UTF-8，选区采用 JavaScript `String.slice(start, end)` 的左闭右开区间。换行计入偏移，边界不能切断表情符号的 UTF-16 代理对。Markdown 源码和网页渲染后的可见文本要分别计数。

每条结果保留 `source` 和 `quote`，仅 `unchanged` 和 `matched` 提供 `target`。命令行把 JSON 报告写到标准输出，不修改输入文件。退出码 `0` 表示全部定位成功，`1` 表示输入或读取错误，`2` 表示报告已生成且有待复核条目。

## 15 项测试验证了什么

[测试集](./test/anchors.test.mjs)覆盖重复公式、段落换序、重叠匹配、混合换行、中文和表情符号、越界输入及命令行退出码。穷举测试遍历长度 1 至 5 的二元字符串，共检查 **43,524 组新旧文本和选区组合**。

验证的约束是 **每个接受迁移的选区都能逐字还原原文，待复核记录都没有目标选区**。逐字相同仍不能保证语义相同。批量处理时应保留旧版本和迁移报告。扫描版 PDF 需要先取得文本，本工具不解析图像。
