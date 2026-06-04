# 案例电子书全库 - 设计文档

## 产品定位

一个结构化的案例知识库管理应用，支持案例的录入、分类管理和关键词检索。

## 核心功能

### 1. 案例管理
- **新增案例**：录入标题、分类、内容摘要、详细正文、标签
- **编辑案例**：修改已有案例内容
- **删除案例**：移除不需要的案例
- **案例详情**：查看完整案例内容

### 2. 分类体系
- 支持多级分类（如：法律类 > 合同纠纷 > 劳动争议）
- 分类管理：增删改分类

### 3. 关键词搜索
- 全文检索（标题、内容、标签）
- 支持按分类筛选
- 搜索历史记录

### 4. 案例浏览
- 首页展示案例列表
- 支持按分类筛选
- 支持标签筛选

## 数据库设计

### 案例表 (cases)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| title | VARCHAR(255) | 案例标题 |
| summary | TEXT | 案例摘要 |
| content | TEXT | 详细正文 |
| category_id | INTEGER | 关联分类 |
| tags | TEXT[] | 标签数组 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### 分类表 (categories)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| name | VARCHAR(100) | 分类名称 |
| parent_id | INTEGER | 父分类ID |
| created_at | TIMESTAMP | 创建时间 |

## API 设计

### 案例接口
- `GET /api/v1/cases` - 获取案例列表（支持分页、分类筛选、搜索）
- `GET /api/v1/cases/:id` - 获取案例详情
- `POST /api/v1/cases` - 新增案例
- `PUT /api/v1/cases/:id` - 更新案例
- `DELETE /api/v1/cases/:id` - 删除案例

### 分类接口
- `GET /api/v1/categories` - 获取分类列表
- `POST /api/v1/categories` - 新增分类
- `DELETE /api/v1/categories/:id` - 删除分类

## 前端页面

| 页面 | 路由 | 功能 |
|------|------|------|
| 首页/案例列表 | `/` | 案例列表展示、搜索入口、分类筛选 |
| 案例详情 | `/case/:id` | 案例完整内容展示 |
| 新增案例 | `/add` | 录入新案例表单 |
| 编辑案例 | `/edit/:id` | 编辑案例表单 |
| 分类管理 | `/categories` | 管理分类结构 |

## 技术栈

- **前端**：Expo 54 + React Native + Expo Router
- **后端**：Express.js + PostgreSQL
- **样式**：Tailwind CSS (Uniwind)
