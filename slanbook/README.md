# slanbook · 阅读与题库

**从 PDF 和课件中摘题，整理一次，编进多份练习和讲义。**

[打开 slanbook ↗](https://slanbook.shuliqianzhi.cn/) · [看一道题的三种用法](#一道题的三种用法) · [参与共建](#参与共建) · [联系作者](mailto:zzlian1225@gmail.com)

复习时，同一道题可能出现在「期末错题」和「考前自测」里。后来补了一种更简洁的解法，最容易漏掉的就是另一本题册里的旧答案。

slanbook 让多个专题引用同一道题。**题干、解析和自己的笔记分开保存**，改好一处，引用它的专题就能用上新内容。自测时只看题干，讲解时带上推导，复习时再翻出当初写给自己的提醒。

![同一题目的题干、解析和笔记如何组合成自测卷、讲义与复习笔记](./reuse.svg)

## 一道题的三种用法

先看题干试着算一遍，再展开解析和易错提醒。这个例子可以直接在 GitHub 阅读。

> **题目**　求 $\displaystyle\lim_{x\to 0}\frac{1-\cos x}{x^2}$。

<details>
<summary><strong>讲义版</strong>　展开解析</summary>

利用半角公式 $1-\cos x=2\sin^2(x/2)$，得到

$$
\lim_{x\to 0}\frac{1-\cos x}{x^2}
=\frac12\lim_{x\to 0}\left(\frac{\sin(x/2)}{x/2}\right)^2
=\frac12.
$$

</details>

<details>
<summary><strong>复习版</strong>　展开易错提醒</summary>

直接把 $\cos x$ 换成 $1$ 会丢掉分子中决定极限的二阶项。下次遇到两个接近的数相减，先试试恒等变形，或者把泰勒展开写到首个非零项。

</details>

**自己试一试**　把这道题同时编入「极限专题」和「考前自测」，给解析补上一种泰勒展开的做法，再从另一个专题打开它。已经导出的 PDF 保留原来的内容，需要更新时再导出一次。

## 从讲义到题册

| 步骤 | 在 slanbook 里可以做什么 |
| --- | --- |
| 摘题 | 导入 PDF、课件或图片，框选需要的区域。遇到扫描件，可以用 OCR 提取文字，再对照原文校正公式。 |
| 编辑 | 用 Markdown 写步骤，用 LaTeX 排公式，用 Excalidraw 画出之后还能修改的示意图。 |
| 归类 | 用标签和双向引用把题目与知识点关联起来，再把同一道题编入不同专题。 |
| 输出 | 按用途选择题干、解析和笔记，导出 PDF，或保留 LaTeX 工程继续排版。 |

## 参与共建

邀请同学、老师和开发者一起改进 slanbook。哪怕只是一道很难排版的题，也可以成为下一次改进的起点。

- **使用反馈**　[反馈问题](https://github.com/Zzlian1225/zzlian/issues/new?title=%5Bslanbook%5D%20%E4%BD%BF%E7%94%A8%E5%8F%8D%E9%A6%88%20%EF%BD%9C%20&body=%23%23%23%20%E8%AE%BE%E5%A4%87%E4%B8%8E%E6%B5%8F%E8%A7%88%E5%99%A8%0A%0A%0A%23%23%23%20%E5%A4%8D%E7%8E%B0%E6%AD%A5%E9%AA%A4%0A1.%20%0A%0A%23%23%23%20%E9%A2%84%E6%9C%9F%E7%BB%93%E6%9E%9C%0A%0A%0A%23%23%23%20%E5%AE%9E%E9%99%85%E7%BB%93%E6%9E%9C%0A%0A%0A%E8%AF%B7%E9%9A%90%E5%8E%BB%E4%B8%AA%E4%BA%BA%E4%BF%A1%E6%81%AF%EF%BC%8C%E4%BD%BF%E7%94%A8%E8%87%AA%E5%88%B6%E6%88%96%E6%9C%89%E6%9D%83%E5%88%86%E4%BA%AB%E7%9A%84%E7%A4%BA%E4%BE%8B%E3%80%82)时，写下设备和浏览器、操作步骤、预期结果和实际情况。比如「导入两栏 PDF 后，左右两栏的文字串在了一起」。
- **教学与设计**　[分享一个使用场景](https://github.com/Zzlian1225/zzlian/issues/new?title=%5Bslanbook%5D%20%E5%85%B1%E5%BB%BA%E5%BB%BA%E8%AE%AE%20%EF%BD%9C%20&body=%23%23%23%20%E6%88%91%E6%83%B3%E5%9C%A8%E5%93%AA%E4%B8%AA%E5%AD%A6%E4%B9%A0%E6%88%96%E6%95%99%E5%AD%A6%E5%9C%BA%E6%99%AF%E4%BD%BF%E7%94%A8%20slanbook%0A%0A%0A%23%23%23%20%E7%9B%AE%E5%89%8D%E9%81%87%E5%88%B0%E7%9A%84%E5%9B%B0%E9%9A%BE%0A%0A%0A%23%23%23%20%E5%B8%8C%E6%9C%9B%E5%AE%9E%E7%8E%B0%E7%9A%84%E6%95%88%E6%9E%9C%0A%0A%0A%E8%AF%B7%E5%8F%AA%E9%99%84%E4%B8%8A%E8%87%AA%E5%88%B6%E6%88%96%E6%9C%89%E6%9D%83%E5%88%86%E4%BA%AB%E7%9A%84%E7%A4%BA%E4%BE%8B%E3%80%82)，比如你希望学生版与教师版讲义分别保留哪些内容，附上自己写的一道例题或一张排版草图。
- **技术共建**　欢迎一起改进公式识别、图形编辑、导出排版和跨设备同步。可以先[查看已有讨论](https://github.com/Zzlian1225/zzlian/issues?q=is%3Aissue%20slanbook)，或来信介绍想解决的问题。

公开反馈请使用自制或已获授权的示例，隐去个人信息。请勿上传整本教材、私人笔记、登录凭据或密钥。

**联系作者**　[Zzlian1225](https://github.com/Zzlian1225) · [zzlian1225@gmail.com](mailto:zzlian1225@gmail.com?subject=slanbook%20%E5%85%B1%E5%BB%BA%20%C2%B7%20)
