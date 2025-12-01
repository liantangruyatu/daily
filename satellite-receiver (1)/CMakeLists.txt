cmake_minimum_required(VERSION 3.16)
project(SatelliteReceiver)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# 查找Qt6
find_package(Qt6 REQUIRED COMPONENTS Core Widgets Charts)

# 设置Qt6自动处理MOC、UIC、RCC
set(CMAKE_AUTOMOC ON)
set(CMAKE_AUTOUIC ON)
set(CMAKE_AUTORCC ON)

# 包含目录
include_directories(src)

# 源文件
set(SOURCES
    src/main.cpp
    src/nmea_parser.cpp
    src/main_window.cpp
    src/nmea_view.cpp
    src/basic_view.cpp
    src/message_view.cpp
    src/satellite_view.cpp
    src/signal_view.cpp
)

# 头文件
set(HEADERS
    src/nmea_parser.h
    src/main_window.h
    src/nmea_view.h
    src/basic_view.h
    src/message_view.h
    src/satellite_view.h
    src/signal_view.h
)

# 创建可执行文件
add_executable(SatelliteReceiver ${SOURCES} ${HEADERS})

# 链接Qt6库
target_link_libraries(SatelliteReceiver Qt6::Core Qt6::Widgets Qt6::Charts)

# 设置输出目录
set_target_properties(SatelliteReceiver PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin
)
