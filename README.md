# 橙色大肥球 · Live2D 桌面宠物

一只住在 Windows 桌面上的软体小家伙：待机时慢慢呼吸，放起音乐就会跟着节拍摆动身体。

**[下载页 →](https://torvalds-liang.github.io/DarioHasOnlyGotOneBall/)**

---

## 两个版本

| 版本 | 说明 | 下载 |
| --- | --- | --- |
| **伴学版** | 与[超算学习软件](https://torvalds-liang.github.io/WildChickenSuperComputing/)联动。点一下弹出知识卡片，内置 38 个学习节点 / 142 个术语，并按学习进度挑重点复习。 | [DarioBall-Study-v1.0.2.zip](https://github.com/Torvalds-LIANG/DarioHasOnlyGotOneBall/releases/download/v1.0.2/DarioBall-Study-v1.0.2.zip) |
| **独立版** | 不做任何绑定。点击只有普通互动（扭一下、换表情），没有知识卡片。 | [DarioBall-Solo-v1.0.2.zip](https://github.com/Torvalds-LIANG/DarioHasOnlyGotOneBall/releases/download/v1.0.2/DarioBall-Solo-v1.0.2.zip) |

两个版本使用不同的配置目录（`%LOCALAPPDATA%\L2DPet` 与 `%LOCALAPPDATA%\L2DPet-Standalone`），可以同时安装、互不干扰。

## 下载页

`docs/` 是一个静态页：两只模型实时预览（呼吸 / 摆动），状态与版本分开呈现。

加载上做了几件事：

- 贴图从 PNG 转成 WebP q95（2044KB → 236KB，显示尺寸下 PSNR 54.6 dB，肉眼不可辨）
- 先渲染第一只模型，第二只在后台排队，首屏不用等两个都解析完
- 脚本 `defer`，页面结构先出来
- 移除了页面用不到的模型附属文件（VTS 元数据等）

## 使用

1. 下载对应的 zip，解压到任意目录（建议非系统盘）。
2. 双击 **启动桌宠.bat**。
3. 右键宠物打开菜单：缩放、总在最前、点击穿透、开机自启、蹦迪模式、跟随音乐节拍、音频来源（系统声音 / 麦克风）。

要求：Windows 10 / 11 64 位。免安装，不写注册表，删除文件夹即卸载。

## 功能

- **待机呼吸**：约 0.17 Hz 的缓慢起伏，带动缩放与轻微倾身，始终开启。
- **跟随音乐**：WASAPI 环回或麦克风采集，低频段检测节拍；每个鼓点随机换姿态（点头 / 小跳 / 侧摆 / 压扁 / 前后倾），由三组弹簧驱动，回弹自然。
- **点击互动**：扭一下身体；伴学版额外弹出知识卡片。
- **知识卡片**：按「当前节点 → 待复习 → 所属学习线」挑选，2 小时冷却、12 条历史去重，读取学习软件的 localStorage 进度。
- **屏幕熄灭/显卡重置自愈**：捕获看门狗与自动重连。

## 目录结构

```
docs/                  GitHub Pages 下载页（两只模型的实时预览）
  index.html           页面
  preview.js           预览逻辑：单画布 + 两只模型
  libs/                PIXI / pixi-live2d-display / Cubism Core
  model/橙色大肥球/     模型文件（纹理 WebP：2044KB → 236KB，整包 2.94MB → 0.70MB）
```

桌面端源码不在此仓库中，随发布包分发。

## 模型出处与授权

模型来自 GitHub 开源仓库 **[Xnmk029/L2D_library](https://github.com/Xnmk029/L2D_library/tree/main/%E5%88%9A%E7%9A%84%E9%97%A8)** 中的「刚的门」，本项目仅将其更名为「橙色大肥球」用于桌面宠物演示与分发。

**模型著作权归原作者所有**，本仓库不主张任何模型权利；如原作者有异议，请联系删除。

- 动作系统移植自 [Dario Music Masturbation Cup](https://iamzeneks.github.io/DarioMusicMasturbationCup.github.io/) 的软体弹簧实现。
- Live2D Cubism Core 版权归 Live2D Inc. 所有，随 Live2D Cubism SDK 的使用条款分发。
- 本仓库的页面与外壳代码可自由参考。
