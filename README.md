# 林芝文旅项目 0.2

漫游林芝，藏韵巴宜 AR 互动导览网站。

视频参考模型细化版，包含十景模型更新、核桃雕塑及五处对应大厅地标。

## 网站功能

- 巴宜十景版画地图与 3D 景点导览。
- 景点介绍、实景视频及图集。
- 摄像头图像识别与纪念明信片。
- 五个 IP 角色与两分钟景区挑战。
- 手机横竖屏适配、双指缩放及双手操作。

## 本地运行

安装 Node.js 后，在本目录执行以下命令，或双击“启动网站.cmd”。

~~~shell
node server.js
~~~

浏览器访问 http://127.0.0.1:8765/ 。

## 视频资源

本仓库包含网页代码、Three.js 浏览器运行文件、景点图片及识别参考数据。node_modules 不随仓库上传，可按需执行 npm install 恢复。

视频资源位于外部目录，未包含在本仓库中。模型和地图可以独立浏览，视频播放需要配置以下文件。

- 景区视频默认目录为 D:\Users\Administrator\Downloads\林芝风景。
- 文件名包括卡定沟.mp4、措木及日.mp4、千年核桃王.mp4、尼洋阁.mp4、世界柏树王.mp4、嘎拉桃花村.mp4、雅尼湿地.mp4、色季拉·鲁朗林海.mp4、鲁朗小镇.mp4、南迦巴瓦.mp4。
- 总览视频默认位于 F:\林芝\林芝.mp4。在其他目录克隆运行时，请修改 server.js 中的 LINZHI_VIDEO 和 SCENIC_VIDEO_DIR。

天气查询、视频服务及识别样本接口由 Node.js 提供，需要运行服务端。

## 两个版本

- [林芝文旅项目 0.1](https://github.com/t42197283lyd-gif/linzhi-wenlv-xiangmu-0.1)
- [林芝文旅项目 0.2](https://github.com/t42197283lyd-gif/linzhi-wenlv-xiangmu-0.2)

默认启动端口不同，两个版本可同时运行对比。
## Cloudflare Workers 部署

连接 GitHub 仓库，根目录保持 /，部署命令使用 npx wrangler deploy。仓库内 wrangler.jsonc 会自动构建并上传 dist 中的网页资源，并启用 workers.dev 地址。

云端支持地图、模型、角色互动、内置识别基准和天气接口。视频仍需另配云端存储地址，当前不含本地 MP4。云端识别日志与新样本暂不持久保存，本地 server.js 功能不受影响。
