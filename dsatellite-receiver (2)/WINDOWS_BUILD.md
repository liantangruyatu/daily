# Windows 构建指南

## 系统要求

- Windows 10/11 (64位)
- Visual Studio 2019/2022 或 MinGW-w64
- Qt 5.15+ 或 Qt 6.x
- CMake 3.16+

## 安装步骤

### 1. 安装Qt
从 [Qt官网](https://www.qt.io/download) 下载Qt安装程序：
- 选择开源版本
- 安装Qt 5.15.2 或 Qt 6.x
- 确保选择MSVC 2019 64-bit组件

### 2. 安装Visual Studio
- 下载Visual Studio Community 2019/2022
- 安装时选择"使用C++的桌面开发"工作负载

### 3. 安装CMake
- 从 [CMake官网](https://cmake.org/download/) 下载安装程序
- 安装时选择"Add CMake to system PATH"

## 编译步骤

### 方法1: 使用批处理脚本
\`\`\`cmd
scripts\build_windows.bat
\`\`\`

### 方法2: 手动编译
\`\`\`cmd
mkdir build && cd build
cmake .. -G "Visual Studio 16 2019" -A x64
cmake --build . --config Release
\`\`\`

### 方法3: 使用Qt Creator
1. 打开Qt Creator
2. 选择"打开项目"
3. 选择项目根目录的CMakeLists.txt
4. 配置构建套件
5. 点击"构建"按钮

## 运行程序

编译完成后，可执行文件位于：
\`\`\`
build\bin\Release\satellite_receiver.exe
\`\`\`

## 常见问题

### Qt DLL缺失
如果运行时提示缺少Qt DLL，请：
1. 确保Qt bin目录在PATH中
2. 或者使用windeployqt工具部署依赖

### 中文显示问题
程序已配置UTF-8编码，如果仍有中文显示问题：
1. 确保系统区域设置为中文
2. 检查字体是否支持中文字符

### 编译错误
- 确保所有依赖项已正确安装
- 检查环境变量PATH设置
- 尝试使用管理员权限运行
