@echo off
REM 卫星导航接收机解析软件Windows编译脚本

echo === 卫星导航接收机解析软件编译脚本 ===

REM 检查CMake
cmake --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到CMake，请先安装CMake 3.16+
    pause
    exit /b 1
)

REM 创建构建目录
echo 创建构建目录...
if not exist build mkdir build
cd build

REM 配置项目
echo 配置CMake项目...
cmake .. -G "Visual Studio 16 2019"

if errorlevel 1 (
    echo 错误: CMake配置失败
    pause
    exit /b 1
)

REM 编译项目
echo 开始编译...
cmake --build . --config Release

if errorlevel 1 (
    echo 错误: 编译失败
    pause
    exit /b 1
)

echo === 编译完成 ===
echo 可执行文件位置: %cd%\Release\satellite_receiver.exe
echo 运行命令: Release\satellite_receiver.exe
echo.
echo 测试数据文件: ..\data\nmea_sample.txt
echo 使用方法:
echo 1. 运行程序: Release\satellite_receiver.exe
echo 2. 点击'打开文件'按钮
echo 3. 选择 ..\data\nmea_sample.txt 文件
echo 4. 点击'开始'按钮开始模拟
pause
