# TabBar 图标说明

## 图标要求

微信小程序对 tabBar 图标有以下要求：

1. **尺寸**：建议 81px × 81px（2倍图）
2. **格式**：支持 PNG、JPG
3. **大小**：每个图标文件不能超过 **40kb**
4. **数量**：每个 tab 需要 2 个图标（未选中 + 选中状态）

## 图标文件列表

请准备以下图标文件，放置在 `client/images/` 目录下：

### 首页
- `home.png` - 未选中状态
- `home-active.png` - 选中状态

### 治疗周期
- `treatment.png` - 未选中状态
- `treatment-active.png` - 选中状态

### 健康宣教
- `education.png` - 未选中状态
- `education-active.png` - 选中状态

### 我的
- `profile.png` - 未选中状态
- `profile-active.png` - 选中状态

## 获取图标的方法

### 方法1：使用图标库（推荐）

1. **IconFont（阿里巴巴图标库）**
   - 访问：https://www.iconfont.cn/
   - 搜索关键词：首页、日历、教育、用户
   - 下载 PNG 格式，选择 2x 尺寸
   - 使用图片压缩工具压缩到 40kb 以下

2. **Iconfinder**
   - 访问：https://www.iconfinder.com/
   - 搜索并下载合适的图标
   - 注意选择免费商用图标

3. **Flaticon**
   - 访问：https://www.flaticon.com/
   - 搜索并下载图标

### 方法2：使用在线工具压缩

如果图标文件超过 40kb，可以使用以下工具压缩：

1. **TinyPNG**：https://tinypng.com/
2. **Squoosh**：https://squoosh.app/
3. **ImageOptim**（Mac）

### 方法3：使用设计工具制作

使用 Figma、Sketch 或 Photoshop 制作：
- 尺寸：81px × 81px
- 背景透明（PNG）
- 颜色：未选中 #999999，选中 #FF6B9D
- 导出时优化文件大小

## 配置图标

准备好图标后，在 `app.json` 中配置：

```json
"tabBar": {
    "list": [
        {
            "pagePath": "pages/index/index",
            "text": "首页",
            "iconPath": "images/home.png",
            "selectedIconPath": "images/home-active.png"
        },
        // ... 其他 tab
    ]
}
```

## 临时方案

如果暂时没有图标，可以：
1. 先移除 `iconPath` 和 `selectedIconPath`（当前方案）
2. 只显示文字标签
3. 后续再添加图标

## 注意事项

- 图标路径使用相对路径，从项目根目录开始
- 图标文件名区分大小写
- 建议使用 PNG 格式，支持透明背景
- 图标应该简洁明了，符合医疗健康主题
