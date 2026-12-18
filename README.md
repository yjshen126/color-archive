# 色觉档案 · Color Archive

滑动明信片选择十个色彩主题之一，点击「开始游戏」进入四章十题的色彩挑战。支持左右方向键切换主题（先聚焦明信片），也可以点击箭头和圆点。

<img src="previews/00-cover.png" width="320" alt="落日海岸封面">

直接打开 index.html 即可离线游玩。个人最佳、各章累计最佳星数与收藏保存在浏览器本地。结算与海报的超越百分比来自预设分数曲线，未接入玩家统计，公开发布前应替换或移除。

## 开发

在 src 目录执行以下命令。构建会生成根目录的单文件网页，测试会更新 previews 中的截图。

```sh
npm install
npx playwright install chromium
npm run build
npm test
```

封面组件位于 src/Cover.tsx，插画由 src/scene.js 绘制。
