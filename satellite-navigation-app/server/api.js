import express from "express"
import cors from "cors"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import multer from "multer"
import NMEAParser from "./nmea-parser.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const port = 3001

app.use(cors())
app.use(express.json())

const upload = multer({
  dest: path.join(__dirname, "../uploads/"),
  fileFilter: (req, file, cb) => {
    // Accept text files and files without extension
    if (
      file.mimetype === "text/plain" ||
      !file.mimetype ||
      file.originalname.endsWith(".txt") ||
      file.originalname.endsWith(".nmea")
    ) {
      cb(null, true)
    } else {
      cb(new Error("Only text files are allowed"), false)
    }
  },
})

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../uploads/")
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

const parser = new NMEAParser()
let currentData = []
let isPlaying = false
let playbackIndex = 0
let playbackInterval = null

app.post("/api/load-file", upload.single("nmeaFile"), (req, res) => {
  try {
    let filePath

    if (req.file) {
      // User uploaded a file
      filePath = req.file.path
    } else {
      // Use default sample file
      filePath = path.join(__dirname, "../data/nmea-sample.txt")
    }

    const data = fs.readFileSync(filePath, "utf8")
    const lines = data.split("\n").filter((line) => line.trim().startsWith("$"))

    currentData = lines
    playbackIndex = 0
    isPlaying = false

    if (playbackInterval) {
      clearInterval(playbackInterval)
      playbackInterval = null
    }

    // Clean up uploaded file after processing
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path)
    }

    res.json({
      success: true,
      totalLines: lines.length,
      message: req.file ? `已加载用户文件: ${req.file.originalname}` : "NMEA数据文件加载成功",
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    })
  }
})

// 开始/停止回放
app.post("/api/playback/:action", (req, res) => {
  const action = req.params.action

  if (action === "start") {
    if (currentData.length === 0) {
      return res.status(400).json({
        success: false,
        error: "请先加载NMEA数据文件",
      })
    }

    isPlaying = true
    playbackInterval = setInterval(() => {
      if (playbackIndex < currentData.length) {
        const sentence = currentData[playbackIndex]
        const parsed = parser.parseSentence(sentence)

        if (parsed) {
          // 更新卫星信息
          if (parsed.type === "GSV" && parsed.satellites) {
            parsed.satellites.forEach((sat) => {
              parser.satellites.set(`${sat.system}-${sat.prn}`, sat)
            })
          }

          // 更新位置信息
          if (parsed.type === "GGA" && parsed.latitude && parsed.longitude) {
            parser.lastPosition = {
              latitude: parsed.latitude,
              longitude: parsed.longitude,
              altitude: parsed.altitude,
            }
          }

          // 更新时间信息
          if (parsed.time) {
            parser.lastTime = parsed.time
          }
        }

        playbackIndex++
      } else {
        // 回放结束，重新开始
        playbackIndex = 0
      }
    }, 1000) // 每秒一条数据

    res.json({
      success: true,
      message: "开始回放NMEA数据",
    })
  } else if (action === "stop") {
    isPlaying = false
    if (playbackInterval) {
      clearInterval(playbackInterval)
      playbackInterval = null
    }

    res.json({
      success: true,
      message: "停止回放NMEA数据",
    })
  } else {
    res.status(400).json({
      success: false,
      error: "无效的操作",
    })
  }
})

// 获取当前NMEA数据
app.get("/api/current-nmea", (req, res) => {
  if (currentData.length === 0 || playbackIndex === 0) {
    return res.json({
      sentences: [],
      currentIndex: 0,
    })
  }

  // 返回最近的10条数据
  const start = Math.max(0, playbackIndex - 10)
  const end = playbackIndex
  const sentences = currentData.slice(start, end).map((sentence) => {
    const parsed = parser.parseSentence(sentence)
    return {
      raw: sentence,
      parsed: parsed,
      valid: parsed !== null,
    }
  })

  res.json({
    sentences,
    currentIndex: playbackIndex,
    totalLines: currentData.length,
    isPlaying,
  })
})

// 获取基础信息
app.get("/api/basic-info", (req, res) => {
  const basicInfo = parser.getBasicInfo()
  const satelliteStatus = parser.getSatelliteStatus()

  res.json({
    ...basicInfo,
    satelliteCount: satelliteStatus.total,
    systems: Object.keys(satelliteStatus.systems),
  })
})

// 获取卫星信息
app.get("/api/satellites", (req, res) => {
  const satelliteStatus = parser.getSatelliteStatus()
  res.json(satelliteStatus)
})

// 获取消息统计
app.get("/api/message-stats", (req, res) => {
  const stats = {}

  if (currentData.length > 0) {
    currentData.forEach((sentence) => {
      const parsed = parser.parseSentence(sentence)
      if (parsed) {
        const key = `${parsed.system}-${parsed.type}`
        if (!stats[key]) {
          stats[key] = {
            system: parsed.system,
            type: parsed.type,
            count: 0,
            lastData: null,
          }
        }
        stats[key].count++
        stats[key].lastData = parsed
      }
    })
  }

  res.json(Object.values(stats))
})

app.listen(port, () => {
  console.log(`NMEA解析服务器运行在 http://localhost:${port}`)
})
