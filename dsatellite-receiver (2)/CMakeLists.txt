cmake_minimum_required(VERSION 3.16)
project(SatelliteReceiver)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(WIN32)
    set(CMAKE_WIN32_EXECUTABLE TRUE)
    # 设置Windows应用程序图标和版本信息
    set(CMAKE_RC_COMPILER_INIT windres)
    enable_language(RC)
endif()

find_package(Qt6 QUIET COMPONENTS Core Widgets)
if (NOT Qt6_FOUND)
    find_package(Qt5 REQUIRED COMPONENTS Core Widgets)
    set(QT_VERSION_MAJOR 5)
else()
    set(QT_VERSION_MAJOR 6)
endif()

# 设置Qt自动处理MOC、UIC、RCC
set(CMAKE_AUTOMOC ON)
set(CMAKE_AUTOUIC ON)
set(CMAKE_AUTORCC ON)

# 包含目录
include_directories(src)

set(SOURCES
    src/main.cpp
    src/nmea_parser.cpp
    src/main_window.cpp
)

set(HEADERS
    src/nmea_parser.h
    src/main_window.h
    src/version.h
)

if(WIN32)
    set(SOURCES ${SOURCES} resources/app.rc)
endif()

# 创建可执行文件
add_executable(satellite_receiver ${SOURCES} ${HEADERS})

if(WIN32)
    target_compile_definitions(satellite_receiver PRIVATE 
        WIN32_LEAN_AND_MEAN
        NOMINMAX
        _CRT_SECURE_NO_WARNINGS
    )
    # 设置Windows子系统
    set_target_properties(satellite_receiver PROPERTIES
        WIN32_EXECUTABLE TRUE
        LINK_FLAGS "/SUBSYSTEM:WINDOWS"
    )
endif()

if(QT_VERSION_MAJOR EQUAL 6)
    target_link_libraries(satellite_receiver Qt6::Core Qt6::Widgets)
else()
    target_link_libraries(satellite_receiver Qt5::Core Qt5::Widgets)
endif()

# 设置输出目录
set_target_properties(satellite_receiver PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin
)

if(WIN32)
    # 复制Qt DLL到输出目录
    if(QT_VERSION_MAJOR EQUAL 6)
        find_program(WINDEPLOYQT_EXECUTABLE windeployqt HINTS ${Qt6_DIR}/../../../bin)
    else()
        find_program(WINDEPLOYQT_EXECUTABLE windeployqt HINTS ${Qt5_DIR}/../../../bin)
    endif()
    
    if(WINDEPLOYQT_EXECUTABLE)
        add_custom_command(TARGET satellite_receiver POST_BUILD
            COMMAND ${WINDEPLOYQT_EXECUTABLE} $<TARGET_FILE:satellite_receiver>
            COMMENT "Deploying Qt libraries")
    endif()
endif()

install(TARGETS satellite_receiver
    RUNTIME DESTINATION bin
)

install(DIRECTORY data/
    DESTINATION share/satellite_receiver/data
    FILES_MATCHING PATTERN "*.txt"
)
