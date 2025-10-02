# 皇帝妃子翻牌游戏

一个基于 Webpack 构建的皇帝妃子主题翻牌记忆游戏。

## 功能特色

- 🎮 有趣的翻牌记忆游戏玩法
- 👸 妃子系统，不同等级妃子提供不同加成
- ⏱️ 时间管理和策略要素
- 💡 提示系统帮助玩家
- 🎨 精美的动画和视觉效果
- 📱 响应式设计，支持移动设备
- 🔧 基于 Webpack 的现代化构建流程

项目结构
imperial-card-game/
├── src/                          # 源代码目录
│   ├── index.html                # HTML 模板文件
│   ├── styles/                   # 样式文件目录
│   │   └── main.scss             # 主样式文件（SCSS）
│   └── scripts/                  # JavaScript 文件目录
│       └── index.js              # 主入口文件
├── dist/                         # 构建输出目录（自动生成）
│   ├── index.html                # 构建后的 HTML
│   ├── css/                      # 构建后的 CSS 文件
│   │   └── main.[hash].css       # 压缩后的样式文件
│   └── js/                       # 构建后的 JS 文件
│       └── main.[hash].js        # 压缩后的 JavaScript 文件
├── node_modules/                 # Node.js 依赖包（自动生成）
├── package.json                  # 项目配置和依赖管理
├── package-lock.json             # 依赖版本锁定文件（自动生成）
├── webpack.config.js             # Webpack 构建配置
└── .gitignore                    # Git 忽略文件配置

详细文件说明
1. 源代码文件 (src/)

    index.html: HTML 模板，包含基本的 DOM 结构

    styles/main.scss: 所有游戏样式，包括：

        基础样式和布局

        卡片动画效果 

        3D皇冠动画

        舞台灯光效果

        响应式设计

    scripts/index.js: 完整的游戏逻辑，包含：

        游戏初始化

        卡片匹配逻辑

        妃子系统

        关卡管理

        事件处理

        动画效果

2. 配置文件

    package.json: 定义项目依赖和脚本命令

    webpack.config.js: Webpack 构建配置

    .gitignore: 指定不需要版本控制的文件

3. 构建输出文件 (dist/) - 自动生成

    经过压缩和优化的生产版本文件

    包含哈希值用于缓存控制

开发工作流程
开发阶段
bash

# 进入项目目录
cd imperial-card-game

# 安装依赖（首次运行）
npm install

# 启动开发服务器
npm run dev
# 访问 http://localhost:3000

构建阶段
# 构建生产版本
npm run build
# 生成 dist/ 目录

部署阶段
# 部署到 GitHub Pages
npm run deploy
# 自动构建并发布到 gh-pages 分支

页面访问：https://smartvxworks.github.io/imperial-card-game2/
<img width="1211" height="988" alt="image" src="https://github.com/user-attachments/assets/86785872-4e22-4df5-91e7-4e8d8f6fdc6a" />

技术栈说明

    构建工具: Webpack 5

    样式预处理器: Sass/SCSS

    JavaScript: ES6+ 模块化

    开发服务器: Webpack Dev Server

    部署工具: gh-pages

关键特性

    模块化架构: 代码按功能分离，易于维护

    自动构建: Webpack 自动处理资源优化

    热重载: 开发时实时预览修改效果

    生产优化: 代码压缩、资源哈希、Tree Shaking

    跨平台: 支持 Windows、macOS、Linux

这个结构确保了项目的可维护性和可扩展性，同时提供了优秀的开发体验。
