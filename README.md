![zzlian · AI 应用开发、全栈工程与产品设计](./docs/cover.svg)

**华北电力大学 · 信息与计算科学**　｜　[English](./docs/README.en.md)　·　[zzlian1225@gmail.com](mailto:zzlian1225@gmail.com)　·　[参与共建](#参与共建)

我开发数理千知和 slanbook 的初衷，是为同学们的日常学习提供支持，促进课程资料与学习经验的共享。

我希望把同学们自愿分享的笔记、解题思路和讨论成果按课程整理，留给下一届同学参考。后续的学习者也能在此基础上补充解法、修正疏漏，共同完善课程资源。

## 学习资源与知识共享

<table>
<tr>
<td width="50%" valign="top">
<p><strong><a href="https://github.com/Zzlian1225/shuli-qianzhi">数理千知</a> · 数学学习与协作</strong></p>
<a href="./shuliqianzhi/engineering.md"><img src="./docs/construction.png" alt="数理千知平面几何编辑器，两圆交点确定菱形" width="430"></a>
<p><strong>产品设计与全栈开发</strong>　面向大学数学课程，提供资料检索、阅读批注、数学绘图和协作讨论。同学们可以围绕讲义中的具体内容交流，保留推导过程与不同解法。</p>
<a href="https://shuliqianzhi.cn/workspace.html?create=1&amp;tool=geometry">免登录试画</a> · <a href="./shuliqianzhi/engineering.md">工程设计</a> · <a href="https://github.com/Zzlian1225/shuli-qianzhi">完整源码</a>
</td>
<td width="50%" valign="top">
<p><strong><a href="./slanbook/">slanbook</a> · 阅读与知识编排</strong></p>
<a href="./slanbook/"><img src="./slanbook/reader.png" alt="slanbook 离线版示例，闭环系统题目、解析与批注" width="430"></a>
<p><strong>项目发起与产品架构</strong>　面向个人学习与教学备课，支持从课件中提取图文、编辑公式和整理习题。师生可以将同一份素材编排成专题讲义、自测卷和复习笔记。</p>
<a href="https://slanbook.shuliqianzhi.cn/">打开工作台</a> · <a href="./slanbook/">图文示例</a> · <a href="./slanbook/README.md#运行实验">运行设计实验</a>
</td>
</tr>
</table>

## 从数据到算法

**[电力负荷预测](./load/) · 先固定预测时距，再比较模型。** 在毕业设计的 31 天滚动回测中，同样提前 24 小时，岭回归修正让峰段平均绝对误差从 4,156.37 增至 5,904.39。我把全时段与峰段分开评价，并用测试检查预测起点之后的数据会不会影响特征。[对照结果](./load/README.md#回测结果) · [时间边界测试](./load/test_backtest.py#L10-L23)

**[多光谱遥感](./remote-sensing/) · 先识别缺测，再估计叶片状态。** 我带领四人团队研究烟草氮含量估测。对白纱遮挡的叶片补零会压低均值。公开的 16 波段工具同时给出平均光谱和有效覆盖率，让使用者知道一次测量覆盖了多少冠层。[四格反例](./remote-sensing/) · [质量控制代码](./remote-sensing/quality.py)

## 从软件工程到 AI 应用

| 容易出错的场景 | 我选择保留的信息 | 如何验证 |
| --- | --- | --- |
| 一句话原来出现两次，修订后只剩一次 | 保存旧选区和上下文。无法确定原文时交给人复核。 | [批注迁移实验](./shuliqianzhi/) · [43,524 组检查](./shuliqianzhi/test/anchors.test.mjs) |
| 画板保存途中又画了一笔 | 区分提交时的内容和当前草稿，旧回执只能确认已经发出的那一版。 | [版本校验](./shuliqianzhi/engineering.md#并发保存) · [并发测试](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/backend/test/workbench-projects.test.js#L286-L307) |
| 标签建议返回前，老师已经修订题目 | 把建议绑定到请求时的题目和版本，采纳前检查引用与版本。 | [AI 标签审核（模拟）](./slanbook/README.md#标签建议如何进入题库) · [9 项测试](./slanbook/model.test.mjs) |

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

## 参与共建

欢迎同学和老师分享原创讲义、补充解题方法、反馈使用体验，也欢迎开发者参与工具改进。公开提交的材料请注明来源，确认有权分享，并隐去个人信息。

[数理千知贡献指南](https://github.com/Zzlian1225/shuli-qianzhi/blob/main/CONTRIBUTING.md)　·　[slanbook 共建邀请](./slanbook/README.md#参与共建)　·　[提交问题](https://github.com/Zzlian1225/zzlian/issues/new)　·　[邮件联系](mailto:zzlian1225@gmail.com)
