# 一起玩 · 活动原型

一个独立的活动发现与报名网页原型，依据活动邀请海报的可见信息构思，不是原小程序的复刻，也未接入微信。

```bash
npm install
npm run dev
npm run build
```

示例活动为虚构内容。创建的活动及报名状态仅保存在当前浏览器的 localStorage；没有账号、后端、跨设备同步或真实报名通知。清除浏览器数据会移除这些记录。

## Streamlit Community Cloud 部署

Streamlit 入口通过 iframe 展示 React 网页；原型仍然只在每位访客自己的浏览器中保存数据，不能共享活动或实现真实报名。

1. 每次修改前端后运行 `npm install` 和 `npm run build:streamlit`，将生成的 `static/` 目录与源代码一起提交到 GitHub。
2. 在 Streamlit Community Cloud 登录并连接 GitHub，选择本项目的仓库和分支，入口文件填写 `streamlit_app.py`。
3. 点击部署。更新前端后必须重新构建并提交 `static/` 才会更新线上页面。

本地验证：安装 Python 依赖 `pip install -r requirements.txt` 后运行 `streamlit run streamlit_app.py`。
