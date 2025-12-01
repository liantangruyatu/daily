<template>
  <div id="app" class="min-h-screen bg-gray-100">
    <!-- 主窗口标题栏 -->
    <header class="bg-blue-600 text-white p-4 shadow-lg">
      <h1 class="text-2xl font-bold">卫星导航接收机解析软件</h1>
    </header>

    <!-- 菜单栏 -->
    <nav class="bg-blue-500 text-white p-2 shadow">
      <div class="flex items-center space-x-4">
        <div class="relative">
          <button 
            @click="showMenu = !showMenu"
            class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition-colors"
          >
            回放 ▼
          </button>
          <div v-if="showMenu" class="absolute top-full left-0 mt-1 bg-white text-black shadow-lg rounded z-10">
            <button 
              @click="loadNMEAFile"
              class="block w-full px-4 py-2 text-left hover:bg-gray-100"
            >
              开始
            </button>
          </div>
        </div>
        
        <button 
          @click="togglePlayback"
          :disabled="!fileLoaded"
          class="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 rounded transition-colors"
        >
          {{ isPlaying ? '停止' : '播放' }}
        </button>
      </div>
    </nav>

    <!-- 工具栏 -->
    <div class="bg-gray-200 p-2 border-b">
      <div class="flex space-x-2">
        <button 
          v-for="view in views" 
          :key="view.id"
          @click="toggleView(view.id)"
          :class="[
            'px-3 py-1 rounded text-sm transition-colors',
            activeViews.includes(view.id) 
              ? 'bg-blue-500 text-white' 
              : 'bg-gray-300 hover:bg-gray-400'
          ]"
        >
          {{ view.name }}
        </button>
      </div>
    </div>

    <!-- 主内容区域 -->
    <main class="p-4">
      <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        <!-- NMEA视图 -->
        <div v-if="activeViews.includes('nmea')" class="bg-white rounded-lg shadow p-4">
          <h3 class="text-lg font-semibold mb-3 text-blue-600">NMEA数据视图</h3>
          <div class="h-64 overflow-y-auto bg-gray-50 p-2 rounded font-mono text-sm">
            <div v-for="(sentence, index) in nmeaData" :key="index" class="mb-1">
              <span :class="sentence.valid ? 'text-green-600' : 'text-red-500'">
                {{ sentence.raw }}
              </span>
            </div>
            <div v-if="nmeaData.length === 0" class="text-gray-500 text-center py-8">
              请加载NMEA数据文件
            </div>
          </div>
        </div>

        <!-- 基础视图 -->
        <div v-if="activeViews.includes('basic')" class="bg-white rounded-lg shadow p-4">
          <h3 class="text-lg font-semibold mb-3 text-blue-600">基础信息视图</h3>
          <div class="space-y-3">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">纬度</label>
                <div class="text-lg font-mono">
                  {{ basicInfo.position?.latitude?.toFixed(6) || '--' }}°
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">经度</label>
                <div class="text-lg font-mono">
                  {{ basicInfo.position?.longitude?.toFixed(6) || '--' }}°
                </div>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">海拔</label>
                <div class="text-lg font-mono">
                  {{ basicInfo.position?.altitude?.toFixed(2) || '--' }}m
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">卫星数量</label>
                <div class="text-lg font-mono">
                  {{ basicInfo.satelliteCount || 0 }}
                </div>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">UTC时间</label>
                <div class="text-lg font-mono">
                  {{ basicInfo.time?.formatted || '--:--:--' }}
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">系统</label>
                <div class="text-sm">
                  <span v-for="system in basicInfo.systems" :key="system" 
                        class="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded mr-1 mb-1">
                    {{ system }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 消息视图 -->
        <div v-if="activeViews.includes('message')" class="bg-white rounded-lg shadow p-4">
          <h3 class="text-lg font-semibold mb-3 text-blue-600">消息统计视图</h3>
          <div class="h-64 overflow-y-auto">
            <div v-for="stat in messageStats" :key="`${stat.system}-${stat.type}`" 
                 class="border-b pb-2 mb-2">
              <div class="flex justify-between items-center">
                <span class="font-medium">{{ stat.system }}-{{ stat.type }}</span>
                <span class="bg-gray-200 px-2 py-1 rounded text-sm">{{ stat.count }}</span>
              </div>
            </div>
            <div v-if="messageStats.length === 0" class="text-gray-500 text-center py-8">
              暂无消息数据
            </div>
          </div>
        </div>

        <!-- 星位视图 -->
        <div v-if="activeViews.includes('skyplot')" class="bg-white rounded-lg shadow p-4">
          <h3 class="text-lg font-semibold mb-3 text-blue-600">卫星星位视图</h3>
          <div class="flex justify-center">
            <div class="relative w-64 h-64">
              <svg viewBox="0 0 200 200" class="w-full h-full">
                <!-- 极坐标网格 -->
                <circle cx="100" cy="100" r="90" fill="none" stroke="#e5e7eb" stroke-width="1"/>
                <circle cx="100" cy="100" r="60" fill="none" stroke="#e5e7eb" stroke-width="1"/>
                <circle cx="100" cy="100" r="30" fill="none" stroke="#e5e7eb" stroke-width="1"/>
                <line x1="10" y1="100" x2="190" y2="100" stroke="#e5e7eb" stroke-width="1"/>
                <line x1="100" y1="10" x2="100" y2="190" stroke="#e5e7eb" stroke-width="1"/>
                
                <!-- 方向标识 -->
                <text x="100" y="15" text-anchor="middle" class="text-xs fill-gray-600">N</text>
                <text x="185" y="105" text-anchor="middle" class="text-xs fill-gray-600">E</text>
                <text x="100" y="195" text-anchor="middle" class="text-xs fill-gray-600">S</text>
                <text x="15" y="105" text-anchor="middle" class="text-xs fill-gray-600">W</text>
                
                <!-- 卫星点 -->
                <g v-for="satellite in satellites.satellites" :key="`${satellite.system}-${satellite.prn}`">
                  <circle 
                    :cx="getSatelliteX(satellite)"
                    :cy="getSatelliteY(satellite)"
                    :r="satellite.snr > 0 ? 4 : 2"
                    :fill="getSatelliteColor(satellite.system)"
                    :opacity="satellite.snr > 0 ? 1 : 0.5"
                  />
                  <text 
                    :x="getSatelliteX(satellite)"
                    :y="getSatelliteY(satellite) - 6"
                    text-anchor="middle"
                    class="text-xs fill-gray-800"
                  >
                    {{ satellite.prn }}
                  </text>
                </g>
              </svg>
            </div>
          </div>
          <div class="mt-4 flex flex-wrap gap-2 justify-center">
            <div v-for="system in Object.keys(satellites.systems)" :key="system" 
                 class="flex items-center space-x-1">
              <div :style="{ backgroundColor: getSatelliteColor(system) }" 
                   class="w-3 h-3 rounded-full"></div>
              <span class="text-sm">{{ system }}</span>
            </div>
          </div>
        </div>

        <!-- 载噪比视图 -->
        <div v-if="activeViews.includes('snr')" class="bg-white rounded-lg shadow p-4">
          <h3 class="text-lg font-semibold mb-3 text-blue-600">信号载噪比视图</h3>
          <div class="h-64 overflow-y-auto">
            <div class="space-y-2">
              <div v-for="satellite in satellites.satellites" :key="`${satellite.system}-${satellite.prn}`"
                   class="flex items-center space-x-2">
                <div class="w-16 text-sm">{{ satellite.system }}-{{ satellite.prn }}</div>
                <div class="flex-1 bg-gray-200 rounded-full h-4 relative">
                  <div 
                    :style="{ 
                      width: `${Math.min(satellite.snr * 2, 100)}%`,
                      backgroundColor: getSatelliteColor(satellite.system)
                    }"
                    class="h-full rounded-full transition-all duration-300"
                    :class="satellite.snr > 0 ? '' : 'opacity-50'"
                  ></div>
                  <span class="absolute inset-0 flex items-center justify-center text-xs font-medium">
                    {{ satellite.snr || 0 }} dB
                  </span>
                </div>
              </div>
            </div>
            <div v-if="satellites.satellites.length === 0" class="text-gray-500 text-center py-8">
              暂无卫星数据
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 状态栏 -->
    <footer class="bg-gray-800 text-white p-2 mt-8">
      <div class="flex justify-between items-center text-sm">
        <span>状态: {{ fileLoaded ? (isPlaying ? '正在回放' : '已加载') : '未加载数据' }}</span>
        <span v-if="fileLoaded">
          进度: {{ currentIndex }}/{{ totalLines }} 
          ({{ Math.round((currentIndex / totalLines) * 100) }}%)
        </span>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// 响应式数据
const showMenu = ref(false)
const fileLoaded = ref(false)
const isPlaying = ref(false)
const currentIndex = ref(0)
const totalLines = ref(0)

const activeViews = ref(['nmea', 'basic', 'message'])
const views = [
  { id: 'nmea', name: 'NMEA视图' },
  { id: 'basic', name: '基础视图' },
  { id: 'message', name: '消息视图' },
  { id: 'skyplot', name: '星位视图' },
  { id: 'snr', name: '载噪比视图' }
]

const nmeaData = ref([])
const basicInfo = ref({})
const messageStats = ref([])
const satellites = ref({ satellites: [], systems: {} })

let updateInterval = null

// API基础URL
const API_BASE = 'http://localhost:3001/api'

// 方法
const toggleView = (viewId) => {
  const index = activeViews.value.indexOf(viewId)
  if (index > -1) {
    activeViews.value.splice(index, 1)
  } else {
    activeViews.value.push(viewId)
  }
}

const loadNMEAFile = async () => {
  try {
    const response = await fetch(`${API_BASE}/load-file`, {
      method: 'POST'
    })
    const result = await response.json()
    
    if (result.success) {
      fileLoaded.value = true
      totalLines.value = result.totalLines
      showMenu.value = false
      alert('NMEA数据文件加载成功！')
    } else {
      alert('加载失败: ' + result.error)
    }
  } catch (error) {
    alert('加载失败: ' + error.message)
  }
}

const togglePlayback = async () => {
  try {
    const action = isPlaying.value ? 'stop' : 'start'
    const response = await fetch(`${API_BASE}/playback/${action}`, {
      method: 'POST'
    })
    const result = await response.json()
    
    if (result.success) {
      isPlaying.value = !isPlaying.value
      if (isPlaying.value) {
        startDataUpdate()
      } else {
        stopDataUpdate()
      }
    } else {
      alert('操作失败: ' + result.error)
    }
  } catch (error) {
    alert('操作失败: ' + error.message)
  }
}

const startDataUpdate = () => {
  updateInterval = setInterval(async () => {
    await updateAllData()
  }, 1000)
}

const stopDataUpdate = () => {
  if (updateInterval) {
    clearInterval(updateInterval)
    updateInterval = null
  }
}

const updateAllData = async () => {
  try {
    // 更新NMEA数据
    const nmeaResponse = await fetch(`${API_BASE}/current-nmea`)
    const nmeaResult = await nmeaResponse.json()
    nmeaData.value = nmeaResult.sentences
    currentIndex.value = nmeaResult.currentIndex
    isPlaying.value = nmeaResult.isPlaying

    // 更新基础信息
    const basicResponse = await fetch(`${API_BASE}/basic-info`)
    basicInfo.value = await basicResponse.json()

    // 更新消息统计
    const statsResponse = await fetch(`${API_BASE}/message-stats`)
    messageStats.value = await statsResponse.json()

    // 更新卫星信息
    const satellitesResponse = await fetch(`${API_BASE}/satellites`)
    satellites.value = await satellitesResponse.json()
  } catch (error) {
    console.error('更新数据失败:', error)
  }
}

// 卫星位置计算
const getSatelliteX = (satellite) => {
  const radius = (90 - satellite.elevation) * 0.9 // 90度对应中心，0度对应边缘
  const angle = (satellite.azimuth - 90) * Math.PI / 180 // 转换为弧度，北为0度
  return 100 + radius * Math.cos(angle)
}

const getSatelliteY = (satellite) => {
  const radius = (90 - satellite.elevation) * 0.9
  const angle = (satellite.azimuth - 90) * Math.PI / 180
  return 100 + radius * Math.sin(angle)
}

// 卫星系统颜色
const getSatelliteColor = (system) => {
  const colors = {
    'GPS': '#3b82f6',      // 蓝色
    'GLONASS': '#ef4444',  // 红色
    'Galileo': '#10b981',  // 绿色
    'BeiDou': '#f59e0b',   // 橙色
    'GNSS': '#8b5cf6'      // 紫色
  }
  return colors[system] || '#6b7280'
}

// 生命周期
onMounted(() => {
  // 初始化时更新一次数据
  updateAllData()
})

onUnmounted(() => {
  stopDataUpdate()
})
</script>

<style>
#app {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}
</style>
