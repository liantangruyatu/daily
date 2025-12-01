@echo off
echo 正在构建卫星导航接收机解析软件...

REM Enhanced Windows build script with error handling
if not exist build mkdir build
cd build

REM 检查Qt安装
where qmake >nul 2>nul
if %errorlevel% neq 0 (
    echo 错误: 未找到Qt安装，请确保Qt已正确安装并添加到PATH
    pause
    exit /b 1
)

REM 检查CMake
where cmake >nul 2>nul
if %errorlevel% neq 0 (
    echo 错误: 未找到CMake，请安装CMake并添加到PATH
    pause
    exit /b 1
)

REM 配置项目
echo 正在配置项目...
cmake .. -G "Visual Studio 16 2019" -A x64
if %errorlevel% neq 0 (
    echo 配置失败，尝试使用MinGW...
    cmake .. -G "MinGW Makefiles"
    if %errorlevel% neq 0 (
        echo 配置失败
        pause
        exit /b 1
    )
)

REM 编译项目
echo 正在编译...
cmake --build . --config Release
if %errorlevel% neq 0 (
    echo 编译失败
    pause
    exit /b 1
)

echo 编译完成！
echo 可执行文件位置: %cd%\bin\Release\satellite_receiver.exe
pause
