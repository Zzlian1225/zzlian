# Zhizheng Lian

**AI applications · Full-stack engineering · Product design**  
Information and Computing Science, North China Electric Power University  
[中文作品集](../README.md) · [zzlian1225@gmail.com](mailto:zzlian1225@gmail.com)

I build tools for people learning and teaching mathematics. My research background shapes how I design them. When an intersection disappears, a signal goes missing, or a suggestion arrives late, what information should the software keep?

## Products

<table>
<tr>
<td width="50%" valign="top">
<p><strong><a href="https://github.com/Zzlian1225/shuli-qianzhi/blob/main/docs/README.en.md">Shuli Qianzhi</a></strong></p>
<a href="../shuliqianzhi/engineering.md"><img src="./construction.png" alt="Two circles and a dependent rhombus" width="430"></a>
<p><strong>Product design and full-stack development.</strong> A shared workspace for studying mathematics. Moving two circles apart hides their intersections. Bringing them back restores the construction because the editor stores dependencies separately from coordinates.</p>
<a href="https://shuliqianzhi.cn/workspace.html?create=1&amp;tool=geometry">Try geometry</a> · <a href="https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/src/workbench/geometry.mjs#L121-L139">Inspect the algorithm</a>
</td>
<td width="50%" valign="top">
<p><strong><a href="../slanbook/">slanbook</a></strong></p>
<a href="../slanbook/"><img src="../slanbook/reader.png" alt="A control systems exercise with notes in the local v0.10 reader" width="430"></a>
<p><strong>Project lead and product architect.</strong> A workspace for turning course materials into exercises. Topics reference a common question by ID. A correction reaches every live topic, while a printed handout preserves the earlier text.</p>
<a href="https://slanbook.shuliqianzhi.cn/">Open slanbook</a> · <a href="../slanbook/demo.mjs">Run the example</a>
</td>
</tr>
</table>

## Three engineering decisions

- **Detect stale writes.** When five editors submit the same base revision, the [integration test](https://github.com/Zzlian1225/shuli-qianzhi/blob/752144a1ac9926ed70d17904fab2fbdd05b73b0c/backend/test/workbench-projects.test.js#L286-L307) expects one success and four conflicts. Whole-board revision checks prevent silent overwrites. Editors may still need to reconcile independent changes.
- **Leave ambiguous annotations for review.** A surviving quote may belong to a different passage. The [standalone text experiment](../shuliqianzhi/anchors.mjs) checks both versions. Its [tests](../shuliqianzhi/test/anchors.test.mjs) enumerate 43,524 text and selection combinations to verify that every accepted range reproduces the exact quote. This check cannot establish semantic equivalence.
- **Separate a suggestion from an edit.** My [offline adapter example](../slanbook/model.mjs) uses a fixed response. It passes only the question stem to the adapter, checks the cited text, and requires explicit approval against the same revision. A valid quote can still support an irrelevant tag. [Review tests](../slanbook/model.test.mjs)

## Research

**Short-term electricity demand forecasting.** In a 31-day rolling evaluation, adding a ridge residual correction increased peak MAE from 4,156.37 to 5,904.39 at the same 24-hour horizon. I report this negative result to show what a replacement must improve. The raw data is private. [Results and experimental design](../load/) · [Feature availability tests](../load/test_backtest.py)

**Multispectral crop imaging.** I led a four-person undergraduate research team and worked on camera integration, spectral processing and CNN input adaptation. The [standalone quality-control tool](../remote-sensing/quality.py) reports the mean spectrum alongside valid canopy coverage. The [four-pixel test](../remote-sensing/test_quality.py) distinguishes occluded leaves, background and measured zeros.

## Reproduce the examples

Run these commands at the repository root with Node.js 22+ and Python 3.10+. The tests use synthetic data and need no model credentials.

```sh
node --test
node slanbook/demo.mjs
python -m pip install -r requirements.txt
python -m unittest discover -s load
python -m unittest discover -s remote-sensing
```

I welcome reproducible counterexamples and ideas from students, teachers and developers. [Open an issue](https://github.com/Zzlian1225/zzlian/issues/new) or [get in touch](mailto:zzlian1225@gmail.com).
