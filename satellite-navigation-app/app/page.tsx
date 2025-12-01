"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Play, Square, Upload, Satellite, Activity, BarChart3, Map, Signal } from "lucide-react"

interface NMEAData {
  sentences: Array<{
    raw: string
    parsed: any
    valid: boolean
  }>
  currentIndex: number
  totalLines: number
  isPlaying: boolean
}

interface BasicInfo {
  position: {
    latitude: number
    longitude: number
    altitude: number
  } | null
  time: {
    hours: number
    minutes: number
    seconds: number
    formatted: string
  } | null
  satelliteCount: number
}

interface SatelliteData {
  total: number
  systems: Record<
    string,
    Array<{
      prn: number
      elevation: number
      azimuth: number
      snr: number
      system: string
    }>
  >
  satellites: Array<{
    prn: number
    elevation: number
    azimuth: number
    snr: number
    system: string
  }>
}

interface MessageStats {
  system: string
  type: string
  count: number
  lastData: any
}

interface SNRStats {
  system: string
  average: number
  maximum: number
  minimum: number
  count: number
}

export default function NMEAParser() {
  const [currentView, setCurrentView] = useState("nmea-data")
  const [nmeaData, setNmeaData] = useState<NMEAData>({
    sentences: [],
    currentIndex: 0,
    totalLines: 0,
    isPlaying: false,
  })
  const [basicInfo, setBasicInfo] = useState<BasicInfo>({
    position: null,
    time: null,
    satelliteCount: 0,
  })
  const [satelliteData, setSatelliteData] = useState<SatelliteData>({
    total: 0,
    systems: {},
    satellites: [],
  })
  const [messageStats, setMessageStats] = useState<MessageStats[]>([])
  const [snrStats, setSNRStats] = useState<SNRStats[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const API_BASE = "http://localhost:3001/api"

  const calculateSNRStats = (satelliteData: SatelliteData): SNRStats[] => {
    return Object.entries(satelliteData.systems).map(([system, satellites]) => {
      const validSNRs = satellites.filter((sat) => sat.snr > 0).map((sat) => sat.snr)

      if (validSNRs.length === 0) {
        return {
          system,
          average: 0,
          maximum: 0,
          minimum: 0,
          count: 0,
        }
      }

      return {
        system,
        average: validSNRs.reduce((sum, snr) => sum + snr, 0) / validSNRs.length,
        maximum: Math.max(...validSNRs),
        minimum: Math.min(...validSNRs),
        count: validSNRs.length,
      }
    })
  }

  const loadFile = async (file?: File) => {
    setIsLoading(true)
    try {
      const formData = new FormData()
      if (file) {
        formData.append("nmeaFile", file)
      }

      const response = await fetch(`${API_BASE}/load-file`, {
        method: "POST",
        body: file ? formData : undefined,
      })
      const result = await response.json()
      if (result.success) {
        console.log("File loaded successfully:", result.totalLines, "lines")
        alert(result.message)
      } else {
        alert(`加载失败: ${result.error}`)
      }
    } catch (error) {
      console.error("Error loading file:", error)
      alert("文件加载出错，请检查文件格式")
    }
    setIsLoading(false)
  }

  const handleFileSelect = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      loadFile(file)
    }
    // Reset input value to allow selecting the same file again
    event.target.value = ""
  }

  const controlPlayback = async (action: "start" | "stop") => {
    try {
      const response = await fetch(`${API_BASE}/playback/${action}`, {
        method: "POST",
      })
      const result = await response.json()
      console.log("Playback control:", result.message)
    } catch (error) {
      console.error("Error controlling playback:", error)
    }
  }

  const fetchData = async () => {
    try {
      // Fetch NMEA data
      const nmeaResponse = await fetch(`${API_BASE}/current-nmea`)
      const nmeaResult = await nmeaResponse.json()
      setNmeaData(nmeaResult)

      // Fetch basic info
      const basicResponse = await fetch(`${API_BASE}/basic-info`)
      const basicResult = await basicResponse.json()
      setBasicInfo(basicResult)

      // Fetch satellite data
      const satelliteResponse = await fetch(`${API_BASE}/satellites`)
      const satelliteResult = await satelliteResponse.json()
      setSatelliteData(satelliteResult)
      setSNRStats(calculateSNRStats(satelliteResult))

      // Fetch message stats
      const statsResponse = await fetch(`${API_BASE}/message-stats`)
      const statsResult = await statsResponse.json()
      setMessageStats(statsResult)
    } catch (error) {
      console.error("Error fetching data:", error)
    }
  }

  useEffect(() => {
    const interval = setInterval(fetchData, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Satellite className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle className="text-2xl">NMEA Protocol Parser</CardTitle>
                  <p className="text-muted-foreground">Satellite Navigation Data Visualization</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={nmeaData.isPlaying ? "default" : "secondary"}>
                  {nmeaData.isPlaying ? "Playing" : "Stopped"}
                </Badge>
                <Badge variant="outline">
                  {nmeaData.currentIndex} / {nmeaData.totalLines}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Button onClick={handleFileSelect} disabled={isLoading} variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                {isLoading ? "Loading..." : "Load NMEA File"}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.nmea,text/plain"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <Button onClick={() => controlPlayback("start")} disabled={nmeaData.isPlaying} size="sm">
                <Play className="h-4 w-4 mr-2" />
                Start
              </Button>
              <Button
                onClick={() => controlPlayback("stop")}
                disabled={!nmeaData.isPlaying}
                variant="outline"
                size="sm"
              >
                <Square className="h-4 w-4 mr-2" />
                Stop
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Tabs value={currentView} onValueChange={setCurrentView}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="nmea-data" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              NMEA Data
            </TabsTrigger>
            <TabsTrigger value="basic-info" className="flex items-center gap-2">
              <Map className="h-4 w-4" />
              Basic Info
            </TabsTrigger>
            <TabsTrigger value="message-stats" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Message Stats
            </TabsTrigger>
            <TabsTrigger value="message-view" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Message View
            </TabsTrigger>
            <TabsTrigger value="signal-strength" className="flex items-center gap-2">
              <Signal className="h-4 w-4" />
              Signal Strength
            </TabsTrigger>
          </TabsList>

          <TabsContent value="nmea-data" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Raw NMEA Data Stream</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {nmeaData.sentences.map((sentence, index) => (
                    <div
                      key={index}
                      className={`p-2 rounded text-sm font-mono ${
                        sentence.valid
                          ? "bg-green-50 border border-green-200 dark:bg-green-950 dark:border-green-800"
                          : "bg-red-50 border border-red-200 dark:bg-red-950 dark:border-red-800"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {sentence.parsed?.type || "Unknown"} - {sentence.parsed?.system || "Unknown"}
                        </span>
                        <Badge variant={sentence.valid ? "default" : "destructive"} className="text-xs">
                          {sentence.valid ? "Valid" : "Invalid"}
                        </Badge>
                      </div>
                      <div className="mt-1 break-all">{sentence.raw}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="basic-info" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Position</CardTitle>
                </CardHeader>
                <CardContent>
                  {basicInfo.position ? (
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm text-muted-foreground">Latitude:</span>
                        <div className="font-mono">{basicInfo.position.latitude.toFixed(6)}°</div>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Longitude:</span>
                        <div className="font-mono">{basicInfo.position.longitude.toFixed(6)}°</div>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Altitude:</span>
                        <div className="font-mono">{basicInfo.position.altitude.toFixed(1)} m</div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No position data available</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Time</CardTitle>
                </CardHeader>
                <CardContent>
                  {basicInfo.time ? (
                    <div className="text-2xl font-mono">{basicInfo.time.formatted}</div>
                  ) : (
                    <p className="text-muted-foreground">No time data available</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Satellites</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">{satelliteData.total}</div>
                  <p className="text-sm text-muted-foreground">satellites in view</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {Object.keys(satelliteData.systems).map((system) => (
                      <Badge key={system} variant="outline" className="text-xs">
                        {system}: {satelliteData.systems[system].length}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="message-stats" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Message Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {messageStats.map((stat, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold">
                              {stat.system}-{stat.type}
                            </div>
                            <div className="text-sm text-muted-foreground">{stat.system} System</div>
                          </div>
                          <Badge variant="secondary" className="text-lg font-bold">
                            {stat.count}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="message-view" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Message Details View</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {messageStats.map((stat, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">
                            {stat.system}-{stat.type}
                          </CardTitle>
                          <Badge variant="secondary" className="text-lg font-bold">
                            {stat.count} messages
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div>
                            <span className="text-sm text-muted-foreground">System:</span>
                            <div className="font-mono">{stat.system}</div>
                          </div>
                          <div>
                            <span className="text-sm text-muted-foreground">Message Type:</span>
                            <div className="font-mono">{stat.type}</div>
                          </div>
                          {stat.lastData && (
                            <div>
                              <span className="text-sm text-muted-foreground">Last Data:</span>
                              <div className="font-mono text-xs bg-muted p-2 rounded mt-1 overflow-x-auto">
                                {JSON.stringify(stat.lastData, null, 2)}
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="signal-strength" className="mt-6">
            <div className="space-y-6">
              {/* SNR Statistics Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>SNR Statistics Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {snrStats.map((stats, index) => (
                      <Card key={index}>
                        <CardContent className="p-4">
                          <div className="text-center">
                            <div className="font-semibold text-lg">{stats.system}</div>
                            <div className="text-sm text-muted-foreground mb-2">{stats.count} satellites</div>
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between">
                                <span>Average:</span>
                                <span className="font-mono">{stats.average.toFixed(1)} dB</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Maximum:</span>
                                <span className="font-mono text-green-600">{stats.maximum.toFixed(1)} dB</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Minimum:</span>
                                <span className="font-mono text-red-600">{stats.minimum.toFixed(1)} dB</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* SNR Bar Charts */}
              <Card>
                <CardHeader>
                  <CardTitle>Signal-to-Noise Ratio by Satellite</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {Object.entries(satelliteData.systems).map(([system, satellites]) => (
                      <div key={system}>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-lg">{system} System</h3>
                          <Badge variant="outline">
                            {satellites.filter((sat) => sat.snr > 0).length} active satellites
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {satellites.map((sat, index) => (
                            <div key={index} className="flex items-center gap-3 p-2 rounded border">
                              <span className="text-sm font-mono w-8 text-center">{sat.prn}</span>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <div className="flex-1 bg-secondary rounded-full h-5 relative">
                                    <div
                                      className="h-full rounded-full transition-all duration-300"
                                      style={{
                                        width: `${Math.min((sat.snr / 50) * 100, 100)}%`,
                                        backgroundColor:
                                          sat.snr > 35 ? "#10b981" : sat.snr > 25 ? "#f59e0b" : "#ef4444",
                                      }}
                                    ></div>
                                    <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold">
                                      {sat.snr} dB
                                    </span>
                                  </div>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  El: {sat.elevation}° Az: {sat.azimuth}°
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
 