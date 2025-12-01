#!/bin/bash

# 卫星导航接收机解析软件编译脚本
# 支持Linux和macOS系统

echo "=== 卫星导航接收机解析软件编译脚本 ==="

# 检查Qt环境
if ! command -v qmake &> /dev/null; then
    echo "错误: 未找到Qt环境，请先安装Qt开发环境"
    echo "Ubuntu/Debian: sudo apt-get install qt5-default qtbase5-dev"
    echo "CentOS/RHEL: sudo yum install qt5-qtbase-devel"
    echo "macOS: brew install qt5"
    exit 1
fi

# 检查CMake
if ! command -v cmake &> /dev/null; then
    echo "错误: 未找到CMake，请先安装CMake 3.16+"
    exit 1
fi

# 创建构建目录
echo "创建构建目录..."
mkdir -p build
cd build

# 配置项目
echo "配置CMake项目..."
cmake .. -DCMAKE_BUILD_TYPE=Release

if [ $? -ne 0 ]; then
    echo "错误: CMake配置失败"
    exit 1
fi

# 编译项目
echo "开始编译..."
make -j$(nproc)

if [ $? -ne 0 ]; then
    echo "错误: 编译失败"
    exit 1
fi

echo "=== 编译完成 ==="
echo "可执行文件位置: $(pwd)/satellite_receiver"
echo "运行命令: ./satellite_receiver"
echo ""
echo "测试数据文件: ../data/nmea_sample.txt"
echo "使用方法:"
echo "1. 运行程序: ./satellite_receiver"
echo "2. 点击'打开文件'按钮"
echo "3. 选择 ../data/nmea_sample.txt 文件"
echo "4. 点击'开始'按钮开始模拟"
