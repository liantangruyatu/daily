// NMEA协议解析器
class NMEAParser {
  constructor() {
    this.satellites = new Map()
    this.lastPosition = null
    this.lastTime = null
  }

  // 验证NMEA校验和
  validateChecksum(sentence) {
    const parts = sentence.split("*")
    if (parts.length !== 2) return false

    const data = parts[0].substring(1) // 去掉$符号
    const expectedChecksum = parts[1].substring(0, 2)

    let checksum = 0
    for (let i = 0; i < data.length; i++) {
      checksum ^= data.charCodeAt(i)
    }

    return checksum.toString(16).toUpperCase().padStart(2, "0") === expectedChecksum.toUpperCase()
  }

  // 解析GGA消息 - 定位数据
  parseGGA(fields) {
    if (fields.length < 15) return null

    const time = this.parseTime(fields[1])
    const lat = this.parseCoordinate(fields[2], fields[3])
    const lon = this.parseCoordinate(fields[4], fields[5])
    const quality = Number.parseInt(fields[6]) || 0
    const numSats = Number.parseInt(fields[7]) || 0
    const hdop = Number.parseFloat(fields[8]) || 0
    const altitude = Number.parseFloat(fields[9]) || 0

    return {
      type: "GGA",
      time,
      latitude: lat,
      longitude: lon,
      quality,
      numSatellites: numSats,
      hdop,
      altitude,
      altitudeUnit: fields[10] || "M",
    }
  }

  // 解析RMC消息 - 推荐最少数据
  parseRMC(fields) {
    if (fields.length < 12) return null

    const time = this.parseTime(fields[1])
    const status = fields[2]
    const lat = this.parseCoordinate(fields[3], fields[4])
    const lon = this.parseCoordinate(fields[5], fields[6])
    const speed = Number.parseFloat(fields[7]) || 0
    const course = Number.parseFloat(fields[8]) || 0
    const date = this.parseDate(fields[9])

    return {
      type: "RMC",
      time,
      status,
      latitude: lat,
      longitude: lon,
      speed,
      course,
      date,
    }
  }

  // 解析GSV消息 - 可见卫星
  parseGSV(fields) {
    if (fields.length < 4) return null

    const totalMessages = Number.parseInt(fields[1]) || 0
    const messageNumber = Number.parseInt(fields[2]) || 0
    const totalSats = Number.parseInt(fields[3]) || 0

    const satellites = []
    for (let i = 4; i < fields.length - 1; i += 4) {
      if (i + 3 < fields.length) {
        const prn = Number.parseInt(fields[i]) || 0
        const elevation = Number.parseInt(fields[i + 1]) || 0
        const azimuth = Number.parseInt(fields[i + 2]) || 0
        const snr = Number.parseInt(fields[i + 3]) || 0

        if (prn > 0) {
          satellites.push({
            prn,
            elevation,
            azimuth,
            snr,
            system: this.getSatelliteSystem(fields[0]),
          })
        }
      }
    }

    return {
      type: "GSV",
      totalMessages,
      messageNumber,
      totalSatellites: totalSats,
      satellites,
    }
  }

  // 解析GSA消息 - 精度因子和有效卫星
  parseGSA(fields) {
    if (fields.length < 18) return null

    const mode = fields[1]
    const fixType = Number.parseInt(fields[2]) || 0
    const usedSats = []

    for (let i = 3; i < 15; i++) {
      if (fields[i] && fields[i] !== "") {
        usedSats.push(Number.parseInt(fields[i]))
      }
    }

    const pdop = Number.parseFloat(fields[15]) || 0
    const hdop = Number.parseFloat(fields[16]) || 0
    const vdop = Number.parseFloat(fields[17]) || 0

    return {
      type: "GSA",
      mode,
      fixType,
      usedSatellites: usedSats,
      pdop,
      hdop,
      vdop,
      system: this.getSatelliteSystem(fields[0]),
    }
  }

  // 获取卫星系统类型
  getSatelliteSystem(header) {
    if (header.startsWith("$GP")) return "GPS"
    if (header.startsWith("$GL")) return "GLONASS"
    if (header.startsWith("$GA")) return "Galileo"
    if (header.startsWith("$GB") || header.startsWith("$BD")) return "BeiDou"
    if (header.startsWith("$GN")) return "GNSS"
    return "Unknown"
  }

  // 解析时间
  parseTime(timeStr) {
    if (!timeStr || timeStr.length < 6) return null

    const hours = Number.parseInt(timeStr.substring(0, 2))
    const minutes = Number.parseInt(timeStr.substring(2, 4))
    const seconds = Number.parseFloat(timeStr.substring(4))

    return {
      hours,
      minutes,
      seconds,
      formatted: `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${Math.floor(seconds).toString().padStart(2, "0")}`,
    }
  }

  // 解析日期
  parseDate(dateStr) {
    if (!dateStr || dateStr.length < 6) return null

    const day = Number.parseInt(dateStr.substring(0, 2))
    const month = Number.parseInt(dateStr.substring(2, 4))
    const year = 2000 + Number.parseInt(dateStr.substring(4, 6))

    return {
      day,
      month,
      year,
      formatted: `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`,
    }
  }

  // 解析坐标 (度分格式转换为度格式)
  parseCoordinate(coordStr, direction) {
    if (!coordStr || !direction) return null

    const coord = Number.parseFloat(coordStr)
    if (isNaN(coord)) return null

    const degrees = Math.floor(coord / 100)
    const minutes = coord % 100
    const decimal = degrees + minutes / 60

    const multiplier = direction === "S" || direction === "W" ? -1 : 1
    return decimal * multiplier
  }

  // 解析单条NMEA语句
  parseSentence(sentence) {
    sentence = sentence.trim()
    if (!sentence.startsWith("$") || !sentence.includes("*")) {
      return null
    }

    if (!this.validateChecksum(sentence)) {
      return null
    }

    const parts = sentence.split("*")[0].split(",")
    const header = parts[0]
    const messageType = header.substring(3, 6)

    switch (messageType) {
      case "GGA":
        return this.parseGGA(parts)
      case "RMC":
        return this.parseRMC(parts)
      case "GSV":
        return this.parseGSV(parts)
      case "GSA":
        return this.parseGSA(parts)
      default:
        return {
          type: messageType,
          raw: sentence,
          fields: parts,
          system: this.getSatelliteSystem(header),
        }
    }
  }

  // 解析多条NMEA数据
  parseData(nmeaData) {
    const lines = nmeaData.split("\n")
    const results = []

    for (const line of lines) {
      const parsed = this.parseSentence(line)
      if (parsed) {
        results.push(parsed)

        // 更新卫星信息
        if (parsed.type === "GSV" && parsed.satellites) {
          parsed.satellites.forEach((sat) => {
            this.satellites.set(`${sat.system}-${sat.prn}`, sat)
          })
        }

        // 更新位置信息
        if (parsed.type === "GGA" && parsed.latitude && parsed.longitude) {
          this.lastPosition = {
            latitude: parsed.latitude,
            longitude: parsed.longitude,
            altitude: parsed.altitude,
          }
        }

        // 更新时间信息
        if (parsed.time) {
          this.lastTime = parsed.time
        }
      }
    }

    return results
  }

  // 获取当前卫星状态
  getSatelliteStatus() {
    const satellites = Array.from(this.satellites.values())
    const systems = {}

    satellites.forEach((sat) => {
      if (!systems[sat.system]) {
        systems[sat.system] = []
      }
      systems[sat.system].push(sat)
    })

    return {
      total: satellites.length,
      systems,
      satellites,
    }
  }

  // 获取基础信息
  getBasicInfo() {
    return {
      position: this.lastPosition,
      time: this.lastTime,
      satelliteCount: this.satellites.size,
    }
  }
}

export default NMEAParser
