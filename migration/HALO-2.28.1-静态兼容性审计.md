# Halo 2.28.1 静态兼容性审计

- 审计对象：`halo-theme/` 下全部 14 个 HTML 模板，以及 `theme.yaml`、`settings.yaml`
- 目标版本：Halo Pro 2.28.1
- 审计方式：逐文件静态检查，并对照 Halo 官方主题开发文档与 Finder API
- 结论：发现并修复 1 项模板片段调用错误；本次静态检查未发现其他可直接确认的 Halo 2.28.1 模板 API 不兼容项。
- 重要限制：静态检查不等于运行验证，不能据此认定此前首页预览 500 已解决。

## 已修复

### 文章列表片段参数不完整

`modules/post-list.html` 定义了两个必需参数：

```html
th:fragment="list(posts, skipFeatured)"
```

首页原本传入两个参数；分类、标签、作者归档页原本只传入 `posts`，调用参数数量不匹配。

已在以下三个页面补齐 `skipFeatured=false`：
- `templates/category.html`
- `templates/tag.html`
- `templates/author.html`

修复后所有 4 处调用均显式传入两个参数。分类、标签和作者页面不会跳过文章列表中的任何文章；首页仍按首页推荐区开关决定是否跳过前五篇。

## 静态检查结果

| 检查范围 | 结果 | 说明 |
|---|---|---|
| 页面模板文件 | 通过 | 检查首页、文章、独立页面、归档、分类集合/归档、标签集合/归档、作者、404，以及 3 个模块模板 |
| 布局片段契约 | 通过 | `layout.html` 声明 `html(head, content)`，与 Halo 2.26+ 布局契约一致 |
| 页面模板变量 | 通过 | 对照 Halo 页面变量文档核对 `posts`、`post`、`singlePage`、`archives`、`categories`、`tags`、`category`、`tag`、`author` |
| 文章列表片段调用 | 已修复 | 4 处调用均传入 `posts` 与 `skipFeatured` |
| Finder API | 通过 | 使用的分类、标签、文章、菜单、站点统计 Finder 方法均存在于官方 Finder 文档 |
| 文章上一篇/下一篇 | 通过 | `postFinder.cursorByCategory(post.metadata.name)` 自 Halo 2.25.0 起可用 |
| Halo 2.28.1 站点深色 Logo | 通过 | `site.darkLogo` 自 Halo 2.28.1 提供 |
| 评论扩展点 | 通过 | 使用 `haloCommentEnabled` 与 `halo:comment` 官方扩展点；评论插件属于可选能力 |
| 页脚扩展点 | 通过 | 保留 `halo:footer` |
| 主题配置 | 通过 | 模板读取的 `basic`、`home`、`features`、`footer`、`seo` 分组均在 `settings.yaml` 中定义 |
| Thymeleaf 旧 Web 对象 | 通过 | 未发现 `#request`、`#response`、`#session`、`#servletContext` |
| 主题版本约束 | 通过 | `theme.yaml` 的 `requires: ">=2.28.1"` 与目标版本匹配 |

## 仍需运行环境验证

以下项目不能仅靠源码静态检查确认：
1. Halo 2.28.1 实际加载主题时是否能解析全部模板和设置配置。
2. 首页预览 500 的真实异常栈及其根因。
3. 当前实例主题配置是否已生成完整默认值，以及主题升级后旧配置是否兼容。
4. 实际站点数据下，首页、文章、分类、标签、作者、归档和独立页面是否均可渲染。
5. 评论插件安装/未安装两种状态、资源请求、浏览器控制台、移动端交互。

**因此，本次审计不将预览 500 标记为已修复。** 需要在 Halo 2.28.1 实例重新预览，并结合 Halo 后端异常日志才能完成运行时诊断。

## 官方依据

- [Thymeleaf 模板语法](https://docs.halo.run/developer-guide/theme/thymeleaf)
- [页面布局契约](https://docs.halo.run/developer-guide/theme/page-layout)
- [全局变量](https://docs.halo.run/developer-guide/theme/global-variables)
- [Finder API 总览](https://docs.halo.run/developer-guide/theme/finder-apis)
- [文章 Finder](https://docs.halo.run/developer-guide/theme/finder-apis/post)
- [站点统计 Finder](https://docs.halo.run/developer-guide/theme/finder-apis/site-stats)
- [自定义标签与评论扩展点](https://docs.halo.run/developer-guide/theme/template-tag)
- [Halo 2.28.1 页面变量及归档数据结构](https://docs.halo.run/developer-guide/theme/template-variables/archives)
