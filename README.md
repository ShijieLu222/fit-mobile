# 健身打卡 App（React Native + Expo 版本）

一个完全原生的健身训练与饮食记录 App，基于 React Native + Expo + TypeScript + Redux Toolkit 构建。

## ✨ 特性

### 🏋️ 训练模块
- **3练1休智能推荐**：自动推荐每日训练类型（胸三头 → 背二头 → 腿肩 → 休息）
- **日历视图**：月视图和年视图切换，已完成训练显示绿色
- **灵活选择**：左右滑动切换训练类型
- **两步打卡**：确认 → 打卡，防止误操作
- **训练模板**：每种训练类型包含 6 个动作及组数范围
- **跨日自动重置**：每天自动重置状态，历史记录保留

### 🍎 饮食模块
- **TDEE 自动计算**：基于 Mifflin-St Jeor 公式
- **营养目标**：热量和蛋白质双重追踪
- **实时进度条**：可视化已摄入和剩余
- **快速记录**：手动添加食物及营养信息
- **按日汇总**：自动按日期分组显示

### 🎨 设计特点
- **无标题栏设计**：极简风格，最大化内容空间
- **原生体验**：使用 React Native 原生组件
- **流畅动画**：触摸反馈和状态转换动画
- **数据持久化**：Redux Persist + AsyncStorage

---

## 📦 技术栈

| 类型 | 技术 |
|------|------|
| 框架 | React Native + Expo SDK |
| 语言 | TypeScript |
| 状态管理 | Redux Toolkit + Redux Persist |
| 本地存储 | @react-native-async-storage/async-storage |
| 导航 | React Navigation (Bottom Tabs) |
| 日期处理 | dayjs |
| 图标 | @expo/vector-icons (Ionicons) |

---

## 🚀 快速开始

### 前置要求

- Node.js 20+ （**重要：必须使用 Node 20 或更高版本**）
- npm 或 yarn
- Expo Go App（在手机上安装）

### 安装依赖

```bash
cd /Users/ken/Downloads/fit-mobile

# 确保使用 Node 20
nvm use 20

# 安装依赖
npm install
```

### 启动开发服务器

```bash
# 方法 1：使用 Expo CLI
npm start

# 方法 2：明确使用 Node 20
source ~/.nvm/nvm.sh && nvm use 20 && npm start
```

### 在手机上查看

1. **安装 Expo Go App**
   - iOS: App Store 搜索 "Expo Go"
   - Android: Google Play 搜索 "Expo Go"

2. **扫描二维码**
   - 启动开发服务器后会显示一个二维码
   - 用 Expo Go App 扫描二维码
   - 或者在终端按 `i` 打开 iOS 模拟器，按 `a` 打开 Android 模拟器

3. **实时预览**
   - 修改代码后会自动刷新
   - 摇动手机可以打开开发菜单

---

## 📱 使用指南

### 训练页面

1. **查看推荐**：打开 App 后会自动显示今日推荐训练类型
2. **切换类型**：左右滑动箭头切换训练类型（仅锁定状态可切换）
3. **确认训练**：点击右下角蓝色勾勾按钮确认今日训练
4. **开始打卡**：大圆形按钮解锁后，点击打卡
5. **查看模板**：打卡后自动显示该训练类型的动作列表
6. **查看历史**：日历上绿色格子表示已完成的训练

### 饮食页面

1. **查看目标**：页面顶部显示今日热量和蛋白质目标
2. **添加食物**：点击右下角绿色 + 按钮
3. **填写信息**：输入食物名称、热量（千卡）、蛋白质（克）
4. **查看进度**：进度条实时更新已摄入和剩余
5. **删除记录**：点击食物条目右侧垃圾桶图标

---

## 📁 项目结构

```
fit-mobile/
├── App.tsx                          # 主入口文件
├── src/
│   ├── types.ts                     # TypeScript 类型定义
│   ├── constants.ts                 # 常量配置
│   ├── utils.ts                     # 工具函数
│   ├── store/                       # Redux 配置
│   │   ├── index.ts                 # Store 配置
│   │   ├── hooks.ts                 # Redux Hooks
│   │   └── slices/                  # Redux Slices
│   │       ├── workoutSlice.ts      # 训练状态
│   │       ├── nutritionSlice.ts    # 饮食状态
│   │       ├── profileSlice.ts      # 用户档案
│   │       └── metaSlice.ts         # 元数据
│   ├── navigation/                  # 导航配置
│   │   └── TabNavigator.tsx         # 底部 Tab 导航
│   ├── screens/                     # 页面组件
│   │   ├── HomeScreen.tsx           # 训练页面（无标题）
│   │   └── NutritionScreen.tsx      # 饮食页面（无标题）
│   ├── components/                  # 可复用组件
│   │   ├── Calendar.tsx             # 日历组件
│   │   └── WorkoutCircle.tsx        # 大圆形打卡按钮
│   └── hooks/                       # 自定义 Hooks
│       └── useDailyRollover.ts      # 跨日重置逻辑
├── package.json                     # 依赖配置
└── README.md                        # 项目文档
```

---

## 🔧 核心功能实现

### 3 练 1 休推荐算法

```typescript
// 基于周期起点计算推荐类型
const CYCLE_START_DATE = '2025-01-01'; // Day 1 = 胸三头

const getRecommendedWorkout = (targetDate: string) => {
  const diffDays = dayjs(targetDate).diff(CYCLE_START_DATE, 'day');
  const mod = diffDays % 4;
  
  // 0: 胸三头, 1: 背二头, 2: 腿肩, 3: 休息
  return WORKOUT_TYPES[mod];
};
```

### 跨日重置机制

- 监听 App 状态变化（`AppState.addEventListener`）
- 每次 App 切换到前台时检测日期
- 如果日期变化，自动重置今日状态为推荐类型
- 历史记录永久保留在 Redux Store 中

### TDEE 营养计算

```typescript
// Mifflin-St Jeor 公式
BMR（男）= 10 × 体重(kg) + 6.25 × 身高(cm) - 5 × 年龄 + 5
BMR（女）= 10 × 体重(kg) + 6.25 × 身高(cm) - 5 × 年龄 - 161

TDEE = BMR × 活动系数

目标热量：
  - 减脂：TDEE - 300
  - 维持：TDEE
  - 增肌：TDEE + 250

蛋白质目标 = 体重 × 1.6g/kg
```

---

## 🐛 常见问题

### Q: 启动时报错 "Unexpected token '??='"
**A:** 你的 Node.js 版本过低（可能是 14.x）。请升级到 Node 20+：
```bash
nvm install 20
nvm alias default 20
nvm use 20
```

### Q: Expo Go 扫码后白屏
**A:** 等待几秒让 Metro Bundler 完成打包。如果长时间白屏，检查终端是否有错误信息。

### Q: 修改代码后没有自动刷新
**A:** 摇动手机打开开发菜单，点击 "Reload" 手动刷新。

### Q: AsyncStorage 数据没有保存
**A:** 确保安装了 `@react-native-async-storage/async-storage` 并且 Redux Persist 配置正确。

### Q: 日历点击没有反应
**A:** 当前版本日历仅用于显示历史，点击日期暂不支持查看详情。

---

## 📈 后续计划

### 短期优化
- [ ] 添加个人设置页面（编辑体重、身高、目标等）
- [ ] 训练模板动作可勾选完成
- [ ] 点击日历日期查看当天详情
- [ ] 添加滑动手势切换训练类型
- [ ] 优化动画效果（呼吸光、爆闪）

### 中期目标
- [ ] 增加历史统计图表（本周/本月完成率）
- [ ] 食物数据库（预设常见食物）
- [ ] 训练计划自定义
- [ ] 数据导入导出功能

### 长期规划
- [ ] 后端服务（Express + PostgreSQL + Prisma）
- [ ] 用户注册与登录
- [ ] 云端数据同步
- [ ] 社交功能（打卡分享、好友 PK）
- [ ] AI 训练计划推荐
- [ ] 饮食拍照识别（集成视觉 AI）
- [ ] 上架 App Store 和 Google Play

---

## 🏗 构建生产版本

### iOS

```bash
# 使用 EAS Build（推荐）
npm install -g eas-cli
eas build --platform ios

# 或使用 Expo 经典构建
expo build:ios
```

### Android

```bash
# 使用 EAS Build（推荐）
eas build --platform android

# 或使用 Expo 经典构建
expo build:android
```

---

## 📄 许可证

MIT License

---

## 🙏 致谢

- **Expo**：极简的 React Native 开发体验
- **Redux Toolkit**：现代化的状态管理
- **dayjs**：轻量级的日期处理库
- **Ionicons**：精美的图标库

---

**💪 开始你的健身之旅吧！**

