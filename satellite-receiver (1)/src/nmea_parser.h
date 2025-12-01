#ifndef NMEA_PARSER_H
#define NMEA_PARSER_H

#include <string>
#include <vector>
#include <map>
#include <memory>

// NMEA消息类型枚举
enum class NMEAMessageType {
    GGA,    // 接收机定位数据
    GLL,    // 地理位置——纬度/经度
    GSA,    // 精度因子（DOP）与有效卫星
    GSV,    // 可见卫星
    RMC,    // 推荐的最少专用导航数据
    VTG,    // 对地速度与航向
    GST,    // 接收机伪距误差的统计信息
    ZDA,    // 时间与日期
    UNKNOWN
};

// 卫星系统类型
enum class SatelliteSystem {
    GPS,        // GP
    BDS,        // BD/GB
    GLONASS,    // GL
    GALILEO,    // GA
    GNSS,       // GN (多系统)
    UNKNOWN
};

// 基础NMEA消息结构
struct NMEAMessage {
    NMEAMessageType type;
    SatelliteSystem system;
    std::string raw_data;
    std::vector<std::string> fields;
    bool valid;
    
    NMEAMessage() : type(NMEAMessageType::UNKNOWN), system(SatelliteSystem::UNKNOWN), valid(false) {}
};

// GGA消息结构 - 接收机定位数据
struct GGAMessage : public NMEAMessage {
    std::string utc_time;       // UTC时间
    double latitude;            // 纬度（度格式）
    char lat_hemisphere;        // 纬度半球 N/S
    double longitude;           // 经度（度格式）
    char lon_hemisphere;        // 经度半球 E/W
    int fix_quality;            // 定位质量
    int num_satellites;         // 参与定位的卫星数
    double hdop;                // 水平精度因子
    double altitude;            // 海拔高度
    char altitude_unit;         // 海拔单位
    double geoid_separation;    // 大地水准面分离
    char geoid_unit;            // 大地水准面单位
    
    GGAMessage() : latitude(0), longitude(0), lat_hemisphere('N'), lon_hemisphere('E'),
                   fix_quality(0), num_satellites(0), hdop(0), altitude(0),
                   altitude_unit('M'), geoid_separation(0), geoid_unit('M') {
        type = NMEAMessageType::GGA;
    }
};

// RMC消息结构 - 推荐的最少专用导航数据
struct RMCMessage : public NMEAMessage {
    std::string utc_time;       // UTC时间
    char status;                // 状态 A=有效, V=无效
    double latitude;            // 纬度
    char lat_hemisphere;        // 纬度半球
    double longitude;           // 经度
    char lon_hemisphere;        // 经度半球
    double speed_knots;         // 对地速度（节）
    double course;              // 对地航向
    std::string date;           // 日期
    double magnetic_variation;  // 磁偏角
    char mag_var_direction;     // 磁偏角方向
    
    RMCMessage() : status('V'), latitude(0), longitude(0), lat_hemisphere('N'),
                   lon_hemisphere('E'), speed_knots(0), course(0),
                   magnetic_variation(0), mag_var_direction('E') {
        type = NMEAMessageType::RMC;
    }
};

// GSV消息结构 - 可见卫星
struct SatelliteInfo {
    int prn;                    // 卫星PRN号
    int elevation;              // 仰角
    int azimuth;                // 方位角
    int snr;                    // 信噪比
    bool used_in_fix;           // 是否参与定位
};

struct GSVMessage : public NMEAMessage {
    int total_messages;         // 总消息数
    int message_number;         // 当前消息号
    int total_satellites;       // 总卫星数
    std::vector<SatelliteInfo> satellites;
    
    GSVMessage() : total_messages(0), message_number(0), total_satellites(0) {
        type = NMEAMessageType::GSV;
    }
};

// GSA消息结构 - 精度因子与有效卫星
struct GSAMessage : public NMEAMessage {
    char mode;                  // 模式 A=自动, M=手动
    int fix_type;               // 定位类型 1=无定位, 2=2D, 3=3D
    std::vector<int> satellite_prns;  // 参与定位的卫星PRN
    double pdop;                // 位置精度因子
    double hdop;                // 水平精度因子
    double vdop;                // 垂直精度因子
    
    GSAMessage() : mode('A'), fix_type(1), pdop(0), hdop(0), vdop(0) {
        type = NMEAMessageType::GSA;
    }
};

// NMEA解析器类
class NMEAParser {
public:
    NMEAParser();
    ~NMEAParser();
    
    // 解析单条NMEA消息
    std::shared_ptr<NMEAMessage> parseLine(const std::string& line);
    
    // 解析文件
    std::vector<std::shared_ptr<NMEAMessage>> parseFile(const std::string& filename);
    
    // 验证校验和
    bool validateChecksum(const std::string& line);
    
    // 获取消息类型
    NMEAMessageType getMessageType(const std::string& sentence_id);
    
    // 获取卫星系统类型
    SatelliteSystem getSatelliteSystem(const std::string& talker_id);
    
    // 坐标转换：度分格式转度格式
    double convertToDecimalDegrees(const std::string& coord_str);
    
    // 解析时间字符串
    std::string parseTime(const std::string& time_str);
    
    // 解析日期字符串
    std::string parseDate(const std::string& date_str);

private:
    // 分割字符串
    std::vector<std::string> split(const std::string& str, char delimiter);
    
    // 解析具体消息类型
    std::shared_ptr<GGAMessage> parseGGA(const std::vector<std::string>& fields, SatelliteSystem system);
    std::shared_ptr<RMCMessage> parseRMC(const std::vector<std::string>& fields, SatelliteSystem system);
    std::shared_ptr<GSVMessage> parseGSV(const std::vector<std::string>& fields, SatelliteSystem system);
    std::shared_ptr<GSAMessage> parseGSA(const std::vector<std::string>& fields, SatelliteSystem system);
    
    // 计算校验和
    unsigned char calculateChecksum(const std::string& data);
    
    // 消息类型映射
    std::map<std::string, NMEAMessageType> message_type_map_;
    std::map<std::string, SatelliteSystem> system_map_;
};

#endif // NMEA_PARSER_H
