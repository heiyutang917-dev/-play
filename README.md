# 上岗一天

输入一个想体验的职业，进像素场景领活，和同事交接，再看看自己的选择带来了什么。

## 在 Windows 上试玩

1. 解压项目，打开 career-play 文件夹。
2. 双击 PLAY.cmd。等浏览器打开 [本机试玩](http://127.0.0.1:4318/)。
3. 右侧已经有一个内容运营示例。点击阿栗领任务，再点工位改稿、找小獭交接、回工位看结果。也可以用方向键移动，走到人或工位旁按 E。
4. 左侧输入职业，从兔子、狐狸、水獭、灰猫、熊猫和猫头鹰中选一个，点「生成职业关卡」。展开「行动风格」可选先沟通、先调查、先动手或先规划，也可以答情境题、填写 MBTI 后再改选。使用这些风格时，领完任务后去找熊猫团团处理临场变化，选择会留在关卡复盘里。

应用使用 Node.js 22 或更新版本，无需安装项目依赖。也可以在解压后的项目文件夹运行 **node server.mjs**，然后打开同一个本机地址。关闭启动窗口可停止网站。[下载 Node.js](https://nodejs.org/en/download)

## 开启实时知乎取材

1. 登录知乎数据开放平台，在个人中心新建 Access Secret。[知乎数据开放平台](https://developer.zhihu.com/)
2. 双击项目文件夹里的 SETUP-ZHIHU.cmd，用记事本打开本机 .env。把完整的 Access Secret 填在 ZHIHU_ACCESS_SECRET= 后面，按 Ctrl+S 保存。
3. 回到已打开的试玩页，输入职业并点「生成职业关卡」。本机服务会在生成时读取设置。当前端显示「知乎取材」或「全网补充」时，可以在复盘里查看实际用到的原文。

密钥只保存在本机 .env 或部署平台的环境变量中。GitHub 上只需要保留空白的 .env.example。支持的能力和实际额度取决于你的知乎账号。[知乎搜索文档](https://developer.zhihu.com/docs?key=zhihu_search) · [知乎直答文档](https://developer.zhihu.com/docs?key=zhida)

应用先搜知乎站内分享，素材不足时调用全网搜索，再让知乎直答生成关卡。只有实际关联到搜索结果的内容才会列到来源卡。关卡人物、对白和结果属于模拟。暂未配置密钥或服务暂不可用时，系统会提供本地关卡。内容运营、展会执行、电商运营和品牌策划有独立本地示例，其他输入可体验通用协作练习。

## 上传 GitHub 并发布试玩链接

1. 在 GitHub 新建一个空仓库。用网页上传时，从一个干净的解压副本里，把 career-play **里面**的文件和文件夹上传到仓库根目录。根目录应能直接看到 api、lib、public、package.json 和 vercel.json。
2. 登录 Vercel，选择 **Add New → Project**，导入这个 GitHub 仓库。仓库已附带部署配置。
3. 在项目的 **Settings → Environment Variables** 添加 ZHIHU_ACCESS_SECRET，值填你的 Access Secret，然后部署或重新部署。如果只分享本地示例玩法，部署时可以先跳过密钥设置。
4. 在 Vercel 打开正式试玩地址，用手机和未登录窗口各试一遍。分享网页地址给试玩者，分享 GitHub 仓库地址供查看源码。

[GitHub 上传文件说明](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [Vercel 导入 GitHub 仓库](https://vercel.com/docs/git) · [Vercel 环境变量](https://vercel.com/docs/environment-variables)

## 继续改游戏

- public/game/demo.js 放本地示例、任务和复盘内容。
- public/game/scene.js 画像素工作场所和角色。
- public/game/main.js 处理走动、互动、任务流程和来源展示。
- lib/zhihu.js 负责知乎搜索、全网补充和直答生成。
- api/scenario.js 是部署后的关卡入口。
