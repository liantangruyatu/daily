#ifndef VERSION_H
#define VERSION_H

#define APP_NAME "卫星导航接收机解析软件"
#define APP_VERSION "1.0.0"
#define APP_ORGANIZATION "卫星应用软件开发实训"
#define APP_DESCRIPTION "基于Qt的NMEA协议解析和可视化软件"

// 支持的NMEA消息类型版本信息
#define NMEA_VERSION "NMEA 0183"
#define SUPPORTED_SYSTEMS "GPS, 北斗(BDS), GLONASS, Galileo"

// 构建信息
#define BUILD_DATE __DATE__
#define BUILD_TIME __TIME__

#endif // VERSION_H
