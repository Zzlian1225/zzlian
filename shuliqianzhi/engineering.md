# 数理千知 · 可编辑图形、协作与批注定位

[返回作品集](../README.md)　·　[打开数理千知](https://shuliqianzhi.cn/)　·　[免登录试画](https://shuliqianzhi.cn/workspace.html?create=1&tool=geometry)　·　[完整项目](https://github.com/Zzlian1225/shuli-qianzhi)　·　[系统架构](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/architecture.md)

**两圆暂时没有交点，依赖交点的图形要删掉吗？** 这个选择决定了学生能不能把参数调回去，接着刚才的思路推演。

我负责数理千知的产品设计和全栈开发。阅读器、数学绘图和协作画板都遇到过类似的问题。用户下一次打开内容时，哪些关系必须保留，哪些结果可以重算，哪些变化需要本人确认？

## 几何构造

[![数理千知平面几何编辑器。圆心 A、B 与两圆交点 C、D 构成菱形](../docs/construction.png)](https://shuliqianzhi.cn/workspace.html?create=1&tool=geometry)

[这张图](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/docs/images/construction.png)中，点 A、B 确定两个圆，两圆确定交点 C、D，四个点又组成菱形。只记住四个顶点的坐标，拖动 A 后，程序就无从得知 C、D 还要同时落在两个圆上。

我给每个几何对象分配 `id`，用 `type` 描述构造方式，用 `refs` 引用已经创建的对象。导入时校验引用顺序，拖动后按顺序重算。这条限制让依赖不会成环，代价是外部数据必须先把父对象排在前面。

- **参数变了**　在半径可以独立调整的两圆构造中，若两圆不再相交，交点和依赖它的图形就暂时无解。保留构造记录，条件恢复后就能重新求值。
- **用户主动删除了圆**　同时移除依赖该圆的对象，避免留下无效引用。

画板用 PNG 展示结果，把带版本的构造参数保存在元素的 `customData.shuli.source` 中。要把图交给同学继续编辑，需要分享完整的 `.excalidraw` 文件。

[构造校验](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/workbench/geometry.mjs#L35-L58) · [重算与删除](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/workbench/geometry.mjs#L121-L139) · [失去交点后恢复的测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/scripts/workbench-construction.test.mjs#L44-L69) · [图形写入画板](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/workbench/main.mjs#L326-L348) · [导出再编辑测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/tests/workbench-construction.spec.js#L32-L76)

## 并发保存

**同一版画板被五个人同时保存，会留下哪一份？**

我把一次提交的单位定为整张画板。每次保存都带上编辑开始时的版本号 `baseRevision`。服务端在同一个数据库事务里复核权限和版本，只有基础版本仍然有效时才写入。

| 时刻 | 服务器上的工程 | 编辑者手里的内容 |
| --- | --- | --- |
| 五人打开同一工程 | 第 1 版 | 各自在第 1 版上修改 |
| 第一份提交写入成功 | 第 2 版 | 保存回执到达前新画的笔迹仍保留在本机 |
| 其余四份提交到达 | 保持第 2 版，返回 HTTP 409 和当前工程 | 保留各自未同步的草稿，由编辑者决定如何整合 |

这里需要防两种覆盖。服务端的版本检查防止旧稿覆盖新稿。客户端还要比较发出请求时和收到回执时的画板内容，防止成功回执抹掉刚画的一笔。

**取舍**　整版同步能明确判断哪次写入生效。即使两个人改的是不同区域，后提交的人也可能需要手动整合。目前没有逐笔自动合并。

[服务端事务](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/backend/lib/workbench-projects.js#L287-L301) · [客户端状态与回执](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/workbench/shared-projects.mjs#L36-L75) · [五人并发测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/backend/test/workbench-projects.test.js#L286-L307) · [保存途中继续绘制的测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/scripts/workbench-shared.test.mjs#L8-L33)

## 批注定位

**同一句话只剩下一处，批注就该跟过去吗？**

假设讲义的例题和答案里各有一句“开区间可导”。修订时删掉了例题。现在直接搜索只会命中答案，可学生原来问的是例题里的条件。

| 场景 | 定位依据 | 判断不了时 |
| --- | --- | --- |
| 数理千知阅读器的原文定位 | 同版核对段落标识与指纹，跨版要求段落指纹在新旧两版中都唯一 | 重复时返回 `ambiguous`，找不到时返回 `missing` |
| 作品集中的独立选区实验 | 在同一章节里查找选中文字，遇到重复短语再核对两侧上下文 | 返回 `review`，保留原记录，不指定新位置 |

两者都要避免把学生的笔记挂到错误的论证上。独立实验进一步研究了段落内部的文字位置，没有接入线上笔记数据库。

[阅读器段落定位](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/reader/reading-location.mjs#L50-L72) · [重复段落与公式修订测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/scripts/reading-location.test.mjs#L18-L28) · [自己运行选区迁移实验](./README.md)
