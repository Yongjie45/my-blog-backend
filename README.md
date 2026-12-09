# ⚙️ 个人博客系统 - 后端 API (Backend)

这是一个基于 Node.js 和 Express 构建的博客后端服务。它提供了一套标准的 RESTful API，配合 MongoDB 数据库实现数据的持久化存储，并使用 JWT 进行安全的接口鉴权。

## 🚀 技术栈
- **运行环境**：Node.js
- **Web 框架**：Express
- **数据库**：MongoDB (配合 Mongoose 进行数据建模)
- **安全与鉴权**：JWT (JSON Web Token) / bcryptjs (密码加盐哈希)
- **中间件**：CORS (跨域处理), Express.json (解析 JSON)

## ✨ 核心功能
- 用户注册与登录（密码经过 bcrypt 加密后入库，登录成功后下发 JWT Token）。
- 基于 JWT 的接口权限验证（发文章接口受严格保护）。
- 文章的创建与获取（包含标题、内容、作者、创建时间等字段）。
- 基于时间倒序的文章列表查询。

## 🔌 API 接口文档

| 方法 | 路径 | 是否需要 Token | 描述 |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | ❌ | 用户注册 |
| `POST` | `/api/auth/login` | ❌ | 用户登录，返回 Token |
| `GET` | `/api/posts` | ❌ | 获取所有文章列表（按时间倒序） |
| `POST` | `/api/posts` | ✅ (Bearer Token) | 发布新文章 |

## 🛠️ 本地运行指南

1. **克隆仓库并安装依赖**：
   ```bash
   git clone <git@github.com:Yongjie45/my-blog-backend.git>
   cd my-blog-backend
   npm install