#!/bin/bash

# 健身打卡 App 启动脚本

echo "🚀 正在启动健身打卡 App..."
echo ""

# 加载 nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# 切换到 Node 20
echo "📦 切换到 Node.js 20..."
nvm use 20

# 显示版本
echo ""
echo "✅ Node 版本: $(node --version)"
echo "✅ npm 版本: $(npm --version)"
echo ""

# 启动 Expo
echo "🎯 启动 Expo 开发服务器..."
echo ""
npm start

