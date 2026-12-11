# @cendo91/media-player

基于浏览器原生 `<video>` 的 React 19 播放器。支持原生控件和自定义控件。默认使用原生控件，开启自定义控件后可调整进度颜色和中央按钮的毛玻璃效果。

## 安装

```sh
npm install @cendo91/media-player@0.1.1
```

在应用入口导入一次样式。Next.js App Router 项目可在 `app/layout.tsx` 中导入。

```tsx
import "@cendo91/media-player/styles.css";
```

```tsx
import { VideoPlayer } from "@cendo91/media-player";

export function Trailer() {
  return (
    <VideoPlayer
      src="/media/trailer.mp4"
      poster="/media/trailer.webp"
      label="游戏宣传片"
      muted
      controlsType="custom"
      progressColor="#13aa74"
      glassEffect
    />
  );
}
```

## 常用参数

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `src` | 必填 | 浏览器可播放的视频地址。 |
| `poster` | 由浏览器处理 | 视频封面。 |
| `label` | `"视频"` | 播放器的可访问名称。 |
| `controls` | `true` | 设为 `false` 时隐藏控件。 |
| `controlsType` | `"default"` | `"default"` 使用浏览器原生控件，`"custom"` 使用自定义控件。 |
| `progressColor` | `"#3dd58f"` | 自定义控件的已播放颜色，接受 CSS 颜色值或 CSS 变量。 |
| `glassEffect` | `false` | 开启自定义播放／暂停按钮的毛玻璃效果。 |
| `autoPlay` / `muted` | `false` | 自动播放和静音，实际自动播放受浏览器策略控制。 |
| `preload` | `"metadata"` | 原生视频预加载方式。 |
| `className` / `controlsClassName` | 未设置 | 播放器根元素和自定义控件栏的附加类名。 |
| `ref` | 未设置 | 原生 `HTMLVideoElement`，可读取进度和调用 `play()`、`pause()`。 |
| `onPlay` / `onPause` / `onEnded` / `onError` | 未设置 | 对应的原生媒体事件。 |
| `onUserPause` | 未设置 | 用户通过自定义控件暂停时触发，适合让外部轮播继续。 |

播放器默认宽高比为 16∶9，可在根元素或父容器上设置 `--video-aspect-ratio`。接入 Swiper 时可传 `controlsClassName="swiper-no-swiping"`，以便在拖动进度条时操作视频。在 Next.js 中使用 `ref` 或传事件回调时，从客户端组件传入。

## 构建与发布

构建需要 Node.js 20.19 或更高版本。解压到独立目录，在项目根目录执行下列命令。发布前把 `package.json` 中的包名和版本按实际情况确认，当前许可证为 MIT。

```sh
npm install
npm run typecheck
npm run build
npm pack --dry-run
```

源码托管在 GitHub 的公开仓库 [cendo91/media-player](https://github.com/cendo91/media-player)（MIT 许可证）。

```sh
git init -b main
git add .
git commit -m "Initial release of Media Player"
git remote add origin git@github.com:cendo91/media-player.git
git push -u origin main
```

使用对所配置 scope 有发布权限的 npm 账号。执行 `npm login` 后运行 `npm publish`。包已配置为公开发布，发布前的 `prepack` 会重新生成 ESM、类型声明和 CSS。发布流程见 [npm 官方说明](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/)。

## 许可证

[MIT](./LICENSE) © 2026 Cendo
