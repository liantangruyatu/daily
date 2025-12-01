#include "nmea_parser.h"
#include <fstream>
#include <sstream>
#include <iostream>
#include <iomanip>
#include <algorithm>

NMEAParser::NMEAParser() {
    // 初始化消息类型映射
    message_type_map_["GGA"] = NMEAMessageType::GGA;
    message_type_map_["GLL"] = NMEAMessageType::GLL;
    message_type_map_["GSA"] = NMEAMessageType::GSA;
    message_type_map_["GSV"] = NMEAMessageType::GSV;
    message_type_map_["RMC"] = NMEAMessageType::RMC;
    message_type_map_["VTG"] = NMEAMessageType::VTG;
    message_type_map_["GST"] = NMEAMessageType::GST;
    message_type_map_["ZDA"] = NMEAMessageType::ZDA;
    
    // 初始化卫星系统映射
    system_map_["GP"] = SatelliteSystem::GPS;
    system_map_["BD"] = SatelliteSystem::BDS;
    system_map_["GB"] = SatelliteSystem::BDS;  // 北斗也用GB
    system_map_["GL"] = SatelliteSystem::GLONASS;
    system_map_["GA"] = SatelliteSystem::GALILEO;
    system_map_["GN"] = SatelliteSystem::GNSS;
}

NMEAParser::~NMEAParser() {
}

std::shared_ptr<NMEAMessage> NMEAParser::parseLine(const std::string& line) {
    // 检查是否为有效的NMEA消息
    if (line.empty() || line[0] != '$') {
        return nullptr;
    }
    
    // 验证校验和
    if (!validateChecksum(line)) {
        return nullptr;
    }
    
    // 分割消息
    std::vector<std::string> parts = split(line, '*');
    if (parts.size() != 2) {
        return nullptr;
    }
    
    std::string data_part = parts[0].substr(1); // 去掉$符号
    std::vector<std::string> fields = split(data_part, ',');
    
    if (fields.empty()) {
        return nullptr;
    }
    
    // 解析发送器标识符和消息类型
    std::string sentence_id = fields[0];
    if (sentence_id.length() < 5) {
        return nullptr;
    }
    
    std::string talker_id = sentence_id.substr(0, 2);
    std::string message_id = sentence_id.substr(2);
    
    SatelliteSystem system = getSatelliteSystem(talker_id);
    NMEAMessageType msg_type = getMessageType(message_id);
    
    // 根据消息类型解析
    std::shared_ptr<NMEAMessage> message;
    switch (msg_type) {
        case NMEAMessageType::GGA:
            message = parseGGA(fields, system);
            break;
        case NMEAMessageType::RMC:
            message = parseRMC(fields, system);
            break;
        case NMEAMessageType::GSV:
            message = parseGSV(fields, system);
            break;
        case NMEAMessageType::GSA:
            message = parseGSA(fields, system);
            break;
        default:
            // 创建基础消息
            message = std::make_shared<NMEAMessage>();
            message->type = msg_type;
            message->system = system;
            message->fields = fields;
            message->valid = true;
            break;
    }
    
    if (message) {
        message->raw_data = line;
    }
    
    return message;
}

std::vector<std::shared_ptr<NMEAMessage>> NMEAParser::parseFile(const std::string& filename) {
    std::vector<std::shared_ptr<NMEAMessage>> messages;
    std::ifstream file(filename);
    
    if (!file.is_open()) {
        std::cerr << "无法打开文件: " << filename << std::endl;
        return messages;
    }
    
    std::string line;
    while (std::getline(file, line)) {
        // 移除行尾的回车换行符
        line.erase(std::remove(line.begin(), line.end(), '\r'), line.end());
        line.erase(std::remove(line.begin(), line.end(), '\n'), line.end());
        
        auto message = parseLine(line);
        if (message && message->valid) {
            messages.push_back(message);
        }
    }
    
    file.close();
    return messages;
}

bool NMEAParser::validateChecksum(const std::string& line) {
    size_t asterisk_pos = line.find('*');
    if (asterisk_pos == std::string::npos || asterisk_pos + 3 > line.length()) {
        return false;
    }
    
    // 提取数据部分（$和*之间）
    std::string data = line.substr(1, asterisk_pos - 1);
    
    // 提取校验和
    std::string checksum_str = line.substr(asterisk_pos + 1, 2);
    
    // 计算校验和
    unsigned char calculated_checksum = calculateChecksum(data);
    
    // 转换提取的校验和
    unsigned char provided_checksum;
    std::stringstream ss;
    ss << std::hex << checksum_str;
    int temp;
    ss >> temp;
    provided_checksum = static_cast<unsigned char>(temp);
    
    return calculated_checksum == provided_checksum;
}

unsigned char NMEAParser::calculateChecksum(const std::string& data) {
    unsigned char checksum = 0;
    for (char c : data) {
        checksum ^= c;
    }
    return checksum;
}

NMEAMessageType NMEAParser::getMessageType(const std::string& sentence_id) {
    auto it = message_type_map_.find(sentence_id);
    return (it != message_type_map_.end()) ? it->second : NMEAMessageType::UNKNOWN;
}

SatelliteSystem NMEAParser::getSatelliteSystem(const std::string& talker_id) {
    auto it = system_map_.find(talker_id);
    return (it != system_map_.end()) ? it->second : SatelliteSystem::UNKNOWN;
}

double NMEAParser::convertToDecimalDegrees(const std::string& coord_str) {
    if (coord_str.empty()) {
        return 0.0;
    }
    
    double coord = std::stod(coord_str);
    
    // 度分格式转换为度格式
    int degrees = static_cast<int>(coord / 100);
    double minutes = coord - (degrees * 100);
    
    return degrees + (minutes / 60.0);
}

std::string NMEAParser::parseTime(const std::string& time_str) {
    if (time_str.length() < 6) {
        return "";
    }
    
    std::string hours = time_str.substr(0, 2);
    std::string minutes = time_str.substr(2, 2);
    std::string seconds = time_str.substr(4, 2);
    
    return hours + ":" + minutes + ":" + seconds;
}

std::string NMEAParser::parseDate(const std::string& date_str) {
    if (date_str.length() < 6) {
        return "";
    }
    
    std::string day = date_str.substr(0, 2);
    std::string month = date_str.substr(2, 2);
    std::string year = "20" + date_str.substr(4, 2);
    
    return year + ":" + month + ":" + day;
}

std::vector<std::string> NMEAParser::split(const std::string& str, char delimiter) {
    std::vector<std::string> tokens;
    std::stringstream ss(str);
    std::string token;
    
    while (std::getline(ss, token, delimiter)) {
        tokens.push_back(token);
    }
    
    return tokens;
}

std::shared_ptr<GGAMessage> NMEAParser::parseGGA(const std::vector<std::string>& fields, SatelliteSystem system) {
    auto gga = std::make_shared<GGAMessage>();
    gga->system = system;
    gga->fields = fields;
    
    if (fields.size() < 15) {
        gga->valid = false;
        return gga;
    }
    
    try {
        gga->utc_time = parseTime(fields[1]);
        
        if (!fields[2].empty()) {
            gga->latitude = convertToDecimalDegrees(fields[2]);
            gga->lat_hemisphere = fields[3].empty() ? 'N' : fields[3][0];
            if (gga->lat_hemisphere == 'S') {
                gga->latitude = -gga->latitude;
            }
        }
        
        if (!fields[4].empty()) {
            gga->longitude = convertToDecimalDegrees(fields[4]);
            gga->lon_hemisphere = fields[5].empty() ? 'E' : fields[5][0];
            if (gga->lon_hemisphere == 'W') {
                gga->longitude = -gga->longitude;
            }
        }
        
        if (!fields[6].empty()) gga->fix_quality = std::stoi(fields[6]);
        if (!fields[7].empty()) gga->num_satellites = std::stoi(fields[7]);
        if (!fields[8].empty()) gga->hdop = std::stod(fields[8]);
        if (!fields[9].empty()) gga->altitude = std::stod(fields[9]);
        if (!fields[10].empty()) gga->altitude_unit = fields[10][0];
        if (!fields[11].empty()) gga->geoid_separation = std::stod(fields[11]);
        if (!fields[12].empty()) gga->geoid_unit = fields[12][0];
        
        gga->valid = true;
    } catch (const std::exception& e) {
        gga->valid = false;
    }
    
    return gga;
}

std::shared_ptr<RMCMessage> NMEAParser::parseRMC(const std::vector<std::string>& fields, SatelliteSystem system) {
    auto rmc = std::make_shared<RMCMessage>();
    rmc->system = system;
    rmc->fields = fields;
    
    if (fields.size() < 12) {
        rmc->valid = false;
        return rmc;
    }
    
    try {
        rmc->utc_time = parseTime(fields[1]);
        rmc->status = fields[2].empty() ? 'V' : fields[2][0];
        
        if (!fields[3].empty()) {
            rmc->latitude = convertToDecimalDegrees(fields[3]);
            rmc->lat_hemisphere = fields[4].empty() ? 'N' : fields[4][0];
            if (rmc->lat_hemisphere == 'S') {
                rmc->latitude = -rmc->latitude;
            }
        }
        
        if (!fields[5].empty()) {
            rmc->longitude = convertToDecimalDegrees(fields[5]);
            rmc->lon_hemisphere = fields[6].empty() ? 'E' : fields[6][0];
            if (rmc->lon_hemisphere == 'W') {
                rmc->longitude = -rmc->longitude;
            }
        }
        
        if (!fields[7].empty()) rmc->speed_knots = std::stod(fields[7]);
        if (!fields[8].empty()) rmc->course = std::stod(fields[8]);
        rmc->date = parseDate(fields[9]);
        if (!fields[10].empty()) rmc->magnetic_variation = std::stod(fields[10]);
        if (!fields[11].empty()) rmc->mag_var_direction = fields[11][0];
        
        rmc->valid = true;
    } catch (const std::exception& e) {
        rmc->valid = false;
    }
    
    return rmc;
}

std::shared_ptr<GSVMessage> NMEAParser::parseGSV(const std::vector<std::string>& fields, SatelliteSystem system) {
    auto gsv = std::make_shared<GSVMessage>();
    gsv->system = system;
    gsv->fields = fields;
    
    if (fields.size() < 4) {
        gsv->valid = false;
        return gsv;
    }
    
    try {
        if (!fields[1].empty()) gsv->total_messages = std::stoi(fields[1]);
        if (!fields[2].empty()) gsv->message_number = std::stoi(fields[2]);
        if (!fields[3].empty()) gsv->total_satellites = std::stoi(fields[3]);
        
        // 解析卫星信息（每4个字段一颗卫星）
        for (size_t i = 4; i + 3 < fields.size(); i += 4) {
            SatelliteInfo sat;
            if (!fields[i].empty()) sat.prn = std::stoi(fields[i]);
            if (!fields[i+1].empty()) sat.elevation = std::stoi(fields[i+1]);
            if (!fields[i+2].empty()) sat.azimuth = std::stoi(fields[i+2]);
            if (!fields[i+3].empty()) sat.snr = std::stoi(fields[i+3]);
            
            gsv->satellites.push_back(sat);
        }
        
        gsv->valid = true;
    } catch (const std::exception& e) {
        gsv->valid = false;
    }
    
    return gsv;
}

std::shared_ptr<GSAMessage> NMEAParser::parseGSA(const std::vector<std::string>& fields, SatelliteSystem system) {
    auto gsa = std::make_shared<GSAMessage>();
    gsa->system = system;
    gsa->fields = fields;
    
    if (fields.size() < 18) {
        gsa->valid = false;
        return gsa;
    }
    
    try {
        gsa->mode = fields[1].empty() ? 'A' : fields[1][0];
        if (!fields[2].empty()) gsa->fix_type = std::stoi(fields[2]);
        
        // 解析参与定位的卫星PRN（字段3-14）
        for (int i = 3; i <= 14; i++) {
            if (!fields[i].empty()) {
                gsa->satellite_prns.push_back(std::stoi(fields[i]));
            }
        }
        
        if (!fields[15].empty()) gsa->pdop = std::stod(fields[15]);
        if (!fields[16].empty()) gsa->hdop = std::stod(fields[16]);
        if (!fields[17].empty()) gsa->vdop = std::stod(fields[17]);
        
        gsa->valid = true;
    } catch (const std::exception& e) {
        gsa->valid = false;
    }
    
    return gsa;
}
