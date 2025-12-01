# 卫星导航接收机解析软件 - 编译指南

## 系统要求

### 必需软件
- **Qt 5.15+ 或 Qt 6.x**
- **CMake 3.16+**
- **C++17 兼容编译器**
  - Linux: GCC 7+ 或 Clang 5+
  - Windows: Visual Studio 2019+ 或 MinGW
  - macOS: Xcode 10+

## 安装依赖

### Ubuntu/Debian
\`\`\`bash
sudo apt-get update
sudo apt-get install qt6-base-dev qt6-tools-dev cmake build-essential
# 或者使用Qt5
sudo apt-get install qt5-default qtbase5-dev cmake build-essential
\`\`\`

### CentOS/RHEL/Fedora
\`\`\`bash
# Fedora
sudo dnf install qt6-qtbase-devel cmake gcc-c++
# 或者
sudo dnf install qt5-qtbase-devel cmake gcc-c++

# CentOS/RHEL (需要EPEL)
sudo yum install epel-release
sudo yum install qt5-qtbase-devel cmake gcc-c++
\`\`\`

### macOS
\`\`\`bash
# 使用Homebrew
brew install qt cmake
\`\`\`

### Windows
1. 下载并安装 [Qt Creator](https://www.qt.io/download)
2. 下载并安装 [CMake](https://cmake.org/download/)
3. 安装 Visual Studio 2019+ 或 MinGW

## 编译步骤

### Linux/macOS
\`\`\`bash
# 1. 克隆或下载项目
cd satellite-receiver

# 2. 创建构建目录
mkdir build && cd build

# 3. 配置项目
cmake ..

# 4. 编译
make -j$(nproc)

# 5. 运行
./bin/satellite_receiver
\`\`\`

### Windows (Visual Studio)
\`\`\`cmd
# 1. 打开命令提示符，进入项目目录
cd satellite-receiver

# 2. 创建构建目录
mkdir build && cd build

# 3. 配置项目
cmake .. -G "Visual Studio 16 2019"

# 4. 编译
cmake --build . --config Release

# 5. 运行
bin\Release\satellite_receiver.exe
\`\`\`

### Windows (MinGW)
\`\`\`cmd
# 1. 确保MinGW和Qt在PATH中
cd satellite-receiver

# 2. 创建构建目录
mkdir build && cd build

# 3. 配置项目
cmake .. -G "MinGW Makefiles"

# 4. 编译
mingw32-make -j4

# 5. 运行
bin\satellite_receiver.exe
\`\`\`

## 使用Qt Creator编译

1. 打开Qt Creator
2. 选择 "Open Project"
3. 选择项目根目录下的 `CMakeLists.txt` 文件
4. 配置构建套件（Kit）
5. 点击 "Configure Project"
6. 按 Ctrl+B 编译项目
7. 按 Ctrl+R 运行项目

## 故障排除

### 常见问题

**1. Qt找不到**
\`\`\`bash
# 设置Qt路径
export Qt6_DIR=/path/to/qt6/lib/cmake/Qt6
# 或者
export Qt5_DIR=/path/to/qt5/lib/cmake/Qt5
\`\`\`

**2. CMake版本过低**
\`\`\`bash
# 升级CMake
sudo apt-get install cmake
# 或从官网下载最新版本
\`\`\`

**3. 编译器不支持C++17**
\`\`\`bash
# 检查编译器版本
gcc --version
# 升级编译器
sudo apt-get install gcc-9 g++-9
\`\`\`

**4. Windows下找不到Qt**
- 确保Qt安装路径在系统PATH中
- 或者在CMake配置时指定Qt路径：
\`\`\`cmd
cmake .. -DQt6_DIR="C:\Qt\6.5.0\msvc2019_64\lib\cmake\Qt6"
\`\`\`

### 运行时问题

**1. 缺少Qt动态库**
- Linux: 确保Qt库在LD_LIBRARY_PATH中
- Windows: 确保Qt DLL在PATH中或与可执行文件同目录

**2. 无法加载NMEA文件**
- 检查文件路径是否正确
- 确保文件格式为UTF-8编码
- 验证NMEA数据格式是否正确

## 项目结构
\`\`\`
satellite-receiver/
├── src/                    # 源代码
│   ├── main.cpp           # 主程序入口
│   ├── main_window.h/cpp  # 主窗口和所有视图组件
│   ├── nmea_parser.h/cpp  # NMEA协议解析器
│   └── version.h          # 版本信息
├── data/                  # 测试数据
│   └── nmea_sample.txt    # NMEA测试数据
├── scripts/               # 构建脚本
│   ├── build.sh          # Linux构建脚本
│   └── build.bat         # Windows构建脚本
├── CMakeLists.txt        # CMake配置文件
├── README.md             # 项目说明
└── BUILD.md              # 编译指南
\`\`\`

## 功能特性

- ✅ 支持NMEA 0183协议解析
- ✅ 支持GPS、北斗、GLONASS、Galileo多系统
- ✅ 实时数据模拟播放
- ✅ 六大专业视图：
  - NMEA原始数据视图
  - 基本定位信息视图
  - 消息统计分析视图
  - 卫星位置天空图视图
  - 信号强度柱状图视图
  - 主控制界面
- ✅ 数据文件加载和播放控制
- ✅ 多语言界面（中文）
- ✅ 跨平台支持（Windows/Linux/macOS）

## 测试数据

项目包含真实的NMEA测试数据文件 `data/nmea_sample.txt`，包含：
- GPS定位数据（GGA消息）
- 推荐最少导航数据（RMC消息）
- 可见卫星信息（GSV消息）
- 精度因子数据（GSA消息）

## 技术支持

如遇到编译或使用问题，请检查：
1. 系统是否满足最低要求
2. 依赖库是否正确安装
3. 环境变量是否正确设置
4. 参考本文档的故障排除部分
