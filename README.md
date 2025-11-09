<div align="center">
  <a href="https://www.luutuu.com/">
    <img src="https://avatars.githubusercontent.com/u/242883098?s=200&v=4" width="128px" />
  </a>
  <h1>开源的 ERP/CRM系统</h1>
</div>

一款免费开源且易于上手的 ERP/CRM 系统，基于现代前后端技术栈开发，面向中小企业的进销存、客户管理与财务核算等业务场景，方便进行二次开发，正在持续开发更多功能与优化。

⭐ 如果这个项目对你有帮助，请给一个 Star 支持一下！

🔔 点击 Watch 可以实时获取项目更新动态

🤝 欢迎 Fork 并一起参与项目建设！

## 主要特性

- 完整的 ERP/CRM 流程：客户管理（CRM）、销售、采购、库存、财务报表、权限与角色管理
- 可扩展的模块化架构，便于二次开发与定制
- RESTful API 与前端分离，支持自定义前端与第三方集成
- 支持容器化部署（Docker）

## 技术栈

- 后端：NestJS、TypeScript、MongoDB、Docker  
  主要入口/配置文件：[`backend/src/main.ts`](backend/src/main.ts)、[`backend/package.json`](backend/package.json)
- 前端：React、Vite、TypeScript、Antd
  主要配置：[`frontend/vite.config.ts`](frontend/vite.config.ts)、[`frontend/package.json`](frontend/package.json)
- 代码质量与工具：ESLint、Prettier、TypeScript 配置

工程目录（简要）

- 后端源码：[backend](backend) — Nest.js 服务与 API 实现（参见 [`backend/src/main.ts`](backend/src/main.ts)）
- 前端源码：[frontend](frontend) — React + Vite 前端项目（参见 [`frontend/vite.config.ts`](frontend/vite.config.ts)）
- 许可证：[`LICENSE`](LICENSE)

## 快速开始

1. 克隆项目代码
2. 确保您的 Nodejs 环境依赖(Node.js >= v22)
3. 进入后端文件夹并下载依赖（推荐使用 yarn）
4. 查看.env 文件，确定引用的 env file 为 .env.test 或指定环境
5. 查看并修改 .env.test 文件，在文件中应包含 Mongodb、Redis 等地址与配置信息
6. 尝试运行并 Debug `npm run start:debug`
7. 进入前端文件夹并下载依赖（推荐使用 yarn）
8. 尝试运行 `npm run dev`

## 声明

作者技术水平有限，部分代码可能实现有所缺陷，期待您能提出 issue，欢迎一起完善。

## License

本项目采用 MIT 许可证发布。这意味着您可以自由地使用、复制、修改和分发本软件，包括用于商业用途，只需要保留原版权和许可证声明。

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

详细信息请查看 [LICENSE](LICENSE) 文件。
