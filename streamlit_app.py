from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(page_title="一起玩 · 发现有趣的活动", page_icon="✳", layout="wide")

if not (Path(__file__).parent / "static" / "index.html").is_file():
    st.error("找不到前端构建文件。请先运行 npm install 和 npm run build:streamlit。")
    st.stop()

# Keep the URL relative to support Streamlit Cloud's application base path.
components.iframe("app/static/index.html", height=1100, scrolling=True)
