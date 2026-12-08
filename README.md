# 部品物流1科门户

纯静态移动端门户，用于集中展示业务模块入口。

- 固定首页入口与可折叠模块目录
- 移动端四列入口网格
- “健康管理表 全员填写”跳转到钉钉低代码表单
- 无后端、无数据库、无敏感数据

## GitHub Pages 构建

页面通过 `.github/workflows/deploy-pages.yml` 自动构建和部署。

`scripts/build-pages.mjs` 会在每次提交时：

1. 将静态页面复制到 `dist/`
2. 计算 CSS、JavaScript 的 SHA-256 内容哈希
3. 生成 `文件名.<hash>.css`、`文件名.<hash>.js`
4. 自动重写 HTML 中的资源引用
5. 使用 GitHub Actions 部署 `dist/`

对外地址保持固定，不需要再手工修改版本号。
