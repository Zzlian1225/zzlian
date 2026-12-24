![Hi, I'm zzlian 👋 · AI Application Developer · Product Builder](./docs/cover.svg)

**华北电力大学 · 信息与计算科学**　　[English](./docs/README.en.md)

我关注数学、人工智能与软件工程在教育中的应用。围绕课程资源共享与个人知识整理，我设计并开发了 **数理千知** 和 **slanbook**，负责从需求调研、交互设计到全栈开发与独立部署的全过程。

开发这两款产品的初衷，是让同学们更方便地查阅资料、交流解法，也让每一届同学整理的笔记和习题都能留给下一届继续使用和完善。

[Email](mailto:zzlian1225@gmail.com)　·　[GitHub](https://github.com/Zzlian1225)　·　[数理千知](https://shuliqianzhi.cn/)　·　[slanbook](https://slanbook.shuliqianzhi.cn/)

## Featured Products · 代表作品

### 01　数理千知 / Shuli Qianzhi

**面向高校学生的数学学习与知识协作平台**

同学们可以按课程查找讲义和习题，在原文旁提问、补充解法，用可编辑的数学图形演示推导过程。讨论记录与讲义段落关联，方便后来阅读的同学追溯解题思路。

`JavaScript`　`Node.js`　`Excalidraw`　`PDF.js`　`Docker`

**[在线体验 ↗](https://shuliqianzhi.cn/)　[项目源码](https://github.com/Zzlian1225/shuli-qianzhi)　[系统架构](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/architecture.md)　[工程设计](./shuliqianzhi/engineering.md)**

[![数理千知开源版阅读器，查看割线与切线的推导，在原文旁展开讨论](./docs/reading.png)](./shuliqianzhi/engineering.md)

[讲义修订后如何定位历史批注](./shuliqianzhi/engineering.md#批注定位)　·　[几何图形的依赖关系](./shuliqianzhi/engineering.md#几何构造)　·　[多人画板的版本冲突](./shuliqianzhi/engineering.md#并发保存)

### 02　slanbook

**多模态学习资料处理与知识编排工作台**

从 PDF、课件和图片中摘录题目，校对公式、编辑图形，并按知识点关联题目。同一道题可以收入多个专题，更新一次解析，就能在各专题中使用新版内容。导出时可选择自测卷、解析讲义或个人复习笔记。

`React`　`Python`　`OCR`　`LaTeX`　`Excalidraw`

**[在线体验 ↗](https://slanbook.shuliqianzhi.cn/)　[项目介绍](./slanbook/)　[使用指南](./slanbook/README.md#使用指南)　[参与共建](./slanbook/README.md#参与共建)**

[![slanbook 离线版实录，从 PDF 框选例题，人工校对公式，补充解析并生成自测卷与解析版](./slanbook/workflow.gif)](./slanbook/README.md#使用指南)

[一道题如何在多个专题复用](./slanbook/README.md#题目复用)　·　[大文件上传与跨设备同步](./slanbook/README.md#跨设备同步)　·　[AI 标签审核实验](./slanbook/README.md#标签建议如何进入题库)

## Research · 科研与算法

| 项目 | 研究问题 | 技术与进展 |
| --- | --- | --- |
| [短期电力负荷预测](./load/) | 整体误差下降时，如何判断高峰时段的预测是否改善？ | 已完成滚动回测与峰值分析，计划验证 DWT 分解与 Attention、CNN-GRU 双分支模型 |
| [无人机多光谱遥感估测](./remote-sensing/) | 如何识别遮挡造成的缺测，评估用于烟草氮含量估测的光谱质量？ | 16 波段数据质量控制、CNN 分类原型 |

<details>
<summary><strong>工程与研究方法</strong>　查看四个项目的设计取舍与验证依据</summary>

| 项目 | 关键决策 | 验证依据 |
| --- | --- | --- |
| [数理千知](./shuliqianzhi/engineering.md) | 分离几何构造与坐标，按版本处理协作写入，按原文指纹恢复批注 | [几何重算](./shuliqianzhi/engineering.md#几何构造) · [并发测试](./shuliqianzhi/engineering.md#并发保存) · [迁移实验](./shuliqianzhi/) |
| [slanbook](./slanbook/) | 分离题目、专题引用与版式，采纳 AI 建议前复核题目版本 | [输出样例](./slanbook/solutions.pdf) · [建议审核模拟测试](./slanbook/model.test.mjs) |
| [电力负荷预测](./load/) | 限定预测时能看到的数据，在同一提前量下分析负面结果 | [特征时间边界](./load/test_backtest.py) · [峰段回测](./load/README.md#回测结果) |
| [多光谱遥感](./remote-sensing/) | 区分真实零值和缺测，同时报告平均光谱和有效覆盖率 | [遮挡反例](./remote-sensing/coverage.svg) · [质量控制测试](./remote-sensing/test_quality.py) |

</details>

<details>
<summary><strong>本地验证</strong>　运行 33 项测试和两个示例</summary>

准备 Node.js 22+ 和 Python 3.10+，在仓库根目录运行。测试使用合成数据和固定返回值，无需账号、模型密钥或原始研究数据。

```sh
git clone https://github.com/Zzlian1225/zzlian.git
cd zzlian
node --test
node slanbook/demo.mjs
node shuliqianzhi/migrate.mjs shuliqianzhi/examples/before.md shuliqianzhi/examples/after.md shuliqianzhi/examples/notes.json
python -m pip install -r requirements.txt
python -m unittest discover -s load
python -m unittest discover -s remote-sensing
```

本仓库包含批注迁移 15 项、题册与建议审核 9 项、负荷回测 5 项、光谱质量控制 4 项。数理千知的全栈测试在[独立项目仓库](https://github.com/Zzlian1225/shuli-qianzhi#验证)中维护。

</details>

## Let's Build Together · 一起共建

欢迎对 AI 应用、教育科技、知识管理和开源软件感兴趣的朋友交流合作。同学和老师可以分享原创讲义、补充解法，开发者可以参与改进阅读批注、公式识别与题册排版。

[数理千知贡献指南](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/CONTRIBUTING.md)　·　[slanbook 共建邀请](./slanbook/README.md#参与共建)　·　[提交建议](https://github.com/Zzlian1225/zzlian/issues/new)

📮 [**zzlian1225@gmail.com**](mailto:zzlian1225@gmail.com)
