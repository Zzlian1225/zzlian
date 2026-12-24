![数理千知 · 数学学习与知识协作平台](../docs/shuli.svg)

数理千知将课程资料、阅读批注、数学绘图与习题研讨整合到同一个开源平台。同学们可以在原文旁提问，协作验证推导，并把解法留在相应章节。

**我的工作**　产品设计与全栈开发，重点是阅读批注、交互式数学绘图和多人画板的版本管理。

[打开数理千知](https://shuliqianzhi.cn/)　·　[免登录试画](https://shuliqianzhi.cn/workspace.html?create=1&tool=geometry)　·　[图文指南](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/guide.md)　·　[完整源码](https://github.com/Zzlian1225/shuli-qianzhi)　·　[问题反馈](https://github.com/Zzlian1225/shuli-qianzhi/issues/new)　·　[参与共建](#参与共建)　·　[返回作品集](../README.md)

[![数理千知资料库，按学科与资料类型查找课程内容](../docs/overview.png)](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/guide.md#资料管理)

*开源版资料库。工作台可以免登录试画，正式站的课程与社区使用邀请注册。也可以在本机直接体验[示例讲义和练习](#本地部署)。*

## 为什么做数理千知

和同学讨论数学题时，一张截图往往要配上书名、章节和前面几步推导，大家才能看出问题出在哪里。等到期末复习，想找回当时那种巧妙的解法，还得翻一遍聊天记录。

我希望为同学们做一个可以一起维护的课程资料库。每个人都能保留自己的草稿，愿意分享时，再把一道题的另一种解法、一处勘误或一幅能继续修改的图留在对应的课程里。下一届同学也能沿着原文接着推演。

## 从一段讲义到一次讨论

用开源版的《割线如何变成切线》试一遍。**抛物线上两点的横向间距减半，割线斜率也会减半吗？**

| 学习步骤 | 在平台里做什么 |
| --- | --- |
| [找到原文](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/guide.md#学科导航) | 在「学习宇宙」搜“割线”，打开讲义和同一知识点的练习。 |
| [记下猜想](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/guide.md#阅读与批注) | 选中有疑问的句子，先保存私人批注。要请同学一起讨论，再单独发布问题。 |
| [画图验证](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/guide.md#画一条可修改的割线) | 在[绘图工作台](https://shuliqianzhi.cn/workspace.html?create=1)输入 `x^2`。固定第一点的横坐标为 1，把第二点从 2 拖到 1.5。 |
| [分享解法](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/guide.md#两个人接力完成同一份推导) | 将图形插入画板，邀请同学接着修改。回到原段落讨论，或给习题补充一种解法。 |

割线斜率从 **3** 变为 **2.5**，切线斜率为 **2**。减半的是二者的差。把第二点移到 1 的左侧，还能继续检验从另一侧逼近时会发生什么。

## 技术架构

我用资料 ID 把目录、阅读器和学习记录关联起来，再按谁能读写、哪些内容需要跨设备保留，划分存储和同步方式。

| 模块 | 实现与职责 |
| --- | --- |
| 课程与阅读 | Vite 组织多页应用。Three.js 展示学科星图，阅读器把讲义解析成标题、正文、公式等内容块，再用 MathJax 排版。 |
| 绘图与本机数据 | 通过 React 嵌入 Excalidraw。私人画板和阅读裁片保存在 IndexedDB，阅读位置与批注草稿保存在当前浏览器的 localStorage。 |
| 账号与协作 | Node.js 校验身份和访问范围。账号、投稿和作答进度写入 JSON 文件，个人阅读记录、讨论、共建成员和画板版本存入 SQLite。服务端用 SSE 通知成员有新版本。 |

[系统结构图](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/images/system.svg) · [数据流与协作时序](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/architecture.md) · [讲义内容块解析](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/reader/document-model.mjs#L81-L119)

## 技术难点

### 批注定位

**讲义修订后，怎样避免历史批注指向另一段论证？**

假设讲义的例题和答案下各有一个内容完全相同的段落“开区间可导”。同学给例题里的这句话留了笔记。修订时删掉了例题，只在新版里搜索这句话，就会把笔记挂到答案上。为此，我让阅读器在保存时同时记下旧版中相同段落的数量。

**先确定段落，再恢复选区。** 一条批注关联资料 ID、版本、段落标识、内容指纹和旧版出现次数。指纹同时考虑正文和段落类型等结构信息。选中具体词句时，另存起止位置、选中文字及两侧上下文。

| 重新打开时发生的变化 | 阅读器的决定 |
| --- | --- |
| 仅改字号、换行或分页 | 版本一致时核对段落标识和指纹，按原段落定位，返回 `exact`。 |
| 前面插入一节，原段落未改 | 在两版中都只有一次匹配时，定位到新的段落位置，返回 `relocated`。 |
| 旧版有两段相同文字，新版只剩一段 | 原来的归属无法确认，返回 `ambiguous`，不把幸存段落当作默认目标。 |
| 原段落在旧版唯一，后来被改写或删除 | 新版找不到原指纹，返回 `missing`。无法回到段落时，界面展示保存的原文摘录。 |

**段落找到了，选区仍要复核。** 公式排版会生成额外节点。我把行内公式按一个整体计数，跳过辅助朗读节点。恢复高亮前再核对原位置的文字和两侧上下文。若校验失败，只回到段落，不强行高亮。跨段或跨公式的内容可以分别批注，公式本身使用段落批注。

私人批注与共享讨论分开保存。切换到讨论面板不会自动发布私人草稿，共享讨论按资料版本区分，只有能阅读该资料的成员可以查看。

[段落指纹](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/reader/reading-location.mjs#L21-L31) · [锚点解析](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/reader/reading-location.mjs#L50-L72) · [选区与高亮校验](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/reader/text-selection.mjs#L39-L71) · [找不到原文时的界面](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/material-reader.js#L751-L761) · [重复段落与公式修订测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/scripts/reading-location.test.mjs#L18-L28)

> **延伸实验 · 段落内部发生改写**
>
> 我把纯文本选区迁移单独做成一个 [Node.js 实验](./README.md)。它在同一章节内查找原句，重复时核对上下文，无法唯一确定就交给人复核。[测试](./test/anchors.test.mjs)穷举 43,524 组短文本与选区组合，验证接受迁移的选区可以逐字还原原文。这个检查不判断语义，实验也没有接入线上笔记数据库。

### 几何构造

[![数理千知平面几何编辑器。圆心 A、B 与两圆交点 C、D 构成菱形](../docs/construction.png)](https://shuliqianzhi.cn/workspace.html?create=1&tool=geometry)

[双圆示例](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/docs/images/construction.png)中，A、B 确定两个圆，两圆交于 C、D，四点组成菱形。拖动 A，C 和 D 应当继续落在两条圆周上。为此，我给每个对象保存标识、构造方式和引用的对象，只允许引用先创建的对象，移动时按依赖顺序重算。

暂时无解和主动删除需要分别处理。在半径可独立调整的构造里，两圆分离时保留交点的构造记录，重新相交后就能恢复。用户主动删除圆时，才一并移除依赖它的构造。

画板以 PNG 展示图形，将构造参数另存到元素的 `customData.shuli.source`。分享完整的 `.excalidraw` 文件，同学就能接着调整参数。

[构造校验](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/workbench/geometry.mjs#L35-L58) · [重算与删除](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/workbench/geometry.mjs#L121-L139) · [失去交点后恢复的测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/scripts/workbench-construction.test.mjs#L44-L69) · [图形写入画板](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/workbench/main.mjs#L326-L348) · [导出再编辑测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/tests/workbench-construction.spec.js#L32-L76)

### 并发保存

**五个人在同一版画板上作图，先提交的人写入新版本，其他人的修改留在各自的草稿里。**

每次提交带上起始版本 `baseRevision`。服务端在同一事务内复核权限与版本。并发测试要求五人都基于第 1 版提交时，只有一次写入成功，工程更新至第 2 版，其余四次返回 HTTP 409 和当前工程。

客户端还要防止一次成功的保存覆盖刚画的新笔迹。收到回执时，如果画板和发出请求时已经不同，就只更新已保存的版本，保留后续改动。当前采用整张画板同步，即便两人改的是不同区域，也可能需要手动整合。

[服务端事务](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/backend/lib/workbench-projects.js#L287-L301) · [客户端状态与回执](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/workbench/shared-projects.mjs#L36-L75) · [五人并发测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/backend/test/workbench-projects.test.js#L286-L307) · [保存途中继续绘制的测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/scripts/workbench-shared.test.mjs#L8-L33)

## 本地部署

准备 Git、Node.js 24 和 npm，在独立目录中克隆完整项目。默认演示使用本机身份，无需邀请码。

```sh
git clone https://github.com/Zzlian1225/shuli-qianzhi.git
cd shuli-qianzhi
npm ci
npm run dev
```

- **单人体验**　打开[本地资料库](http://127.0.0.1:5173/#materials)或[示例讲义](http://127.0.0.1:5173/material-reader.html?id=postgrad-secant)，体验阅读、绘图和练习。
- **双账号协作**　运行 `npm run dev:full`，用终端给出的临时站长账号进入[本地登录页](http://127.0.0.1:5174/#login)，通过邀请链接注册测试账号，体验讨论和画板共建。
- **验证修改**　运行 `npm test`。涉及界面时，先执行 `npx playwright install chromium`，再执行 `npm run test:e2e`。

本地开发服务仅供本机使用。开源版包含独立示例，正式站的课程原文、成员记录及部署配置不随仓库提供。[运行与构建说明](https://github.com/Zzlian1225/shuli-qianzhi#本地运行) · [公开部署注意事项](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/SECURITY.md)

## Roadmap · 当前进展与共建方向

| 方向 | 已有能力 | 欢迎一起验证 |
| --- | --- | --- |
| 课程资料 | 讲义、习题与讨论按课程关联 | 用一小节原创讲义和配套习题，验证同学能否从关键词找到原文与练习。 |
| 批注归属 | 支持段落重定位，单独提供选区迁移实验 | 补充同一句话出现在不同论证中的反例，标出哪些情况应当停下来复核。 |
| 协作画板 | 支持整版同步和本地草稿保护 | 用两名同学修改不同图形的案例，讨论如何让版本差异更容易辨认。 |

## 参与共建

欢迎同学和老师分享原创讲义、补充另一种解法，也欢迎开发者提交复现步骤、测试或修复。公开示例请注明来源，确认有权分享，并隐去同学的姓名、账号和私人笔记。

[贡献指南](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/CONTRIBUTING.md)　·　[提交 Issue](https://github.com/Zzlian1225/shuli-qianzhi/issues/new)　·　[浏览讨论](https://github.com/Zzlian1225/shuli-qianzhi/issues)　·　[zzlian1225@gmail.com](mailto:zzlian1225@gmail.com)　·　[返回作品集](../README.md)
