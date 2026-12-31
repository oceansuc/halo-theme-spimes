# Spimes for Halo

Spimes X6.0 的 Halo Pro 2.28.1 原生主题移植工程。

- `original-source/`：原始 Typecho 主题与 Deng 插件，只读保存。
- `halo-theme/`：Halo 原生主题源码。
- `migration/`：功能清单、测试记录、资源迁移和打包脚本。

## 当前实现

- Halo 原生首页、文章、独立页面、分类、标签、归档、作者和 404 模板。
- Halo 原生评论扩展点（文章和允许评论的独立页面）。
- Halo 原生站点统计、文章阅读量/点赞数/评论数只读展示。
- Halo 标签云、同主分类上一篇/下一篇、同分类相关文章。
- Halo 系统 Logo、深色 Logo、副标题设置。
- 页面标题、Canonical、Open Graph、Twitter Card（可在主题设置关闭）。
- 原生 JavaScript 代码复制、正文图片灯箱和图片懒加载。

## 明确边界

会员、投稿、权限、附件上传、点赞写入、浏览历史、访客在线数、Typecho 专题和旧弹幕后台不在本轮范围。搜索功能目前没有 Halo Core 主题 Finder/独立搜索路由，本轮不伪造搜索；如需全站搜索，后续需确认是否允许接入搜索插件。

原始 Typecho JS 与旧 PHP 接口耦合，不会整包自动加载。请先运行 `migration/import-static-assets.sh` 将原始 CSS/JS/字体/图标/图片归档到 `templates/assets/spimes-original/`，再逐项审计并接入。归档目录不是自动加载的运行时依赖。

## 构建与测试

- 资源归档：`bash migration/import-static-assets.sh`
- 主题打包：`bash migration/package-theme.sh`
- 测试记录：`migration/测试记录.md`

当前代码尚未在真实 Halo Pro 2.28.1 实例完成安装和页面测试。任何功能只有在目标版本实际验证通过后才会标记为完成。
