#include "main_window.h"
#include <QtWidgets/QApplication>
#include <QtWidgets/QHeaderView>
#include <QtGui/QPainter>
#include <QtCore/QDebug>
#include <QtCore/QStandardPaths>
#include <fstream>
#include <cmath>

MainWindow::MainWindow(QWidget *parent)
    : QMainWindow(parent)
    , m_tabWidget(nullptr)
    , m_nmeaView(nullptr)
    , m_basicView(nullptr)
    , m_messageView(nullptr)
    , m_starPositionView(nullptr)
    , m_signalStrengthView(nullptr)
    , m_simulationTimer(new QTimer(this))
    , m_currentMessageIndex(0)
    , m_isSimulating(false)
{
    setupUI();
    setupMenuBar();
    setupStatusBar();
    
    // 连接定时器
    connect(m_simulationTimer, &QTimer::timeout, this, &MainWindow::processNextMessage);
    m_simulationTimer->setInterval(1000); // 1秒更新一次
    
    setWindowTitle("卫星导航接收机解析软件 v1.0");
    setMinimumSize(1200, 800);
    resize(1400, 900);
}

MainWindow::~MainWindow()
{
    if (m_simulationTimer && m_simulationTimer->isActive()) {
        m_simulationTimer->stop();
    }
}

void MainWindow::setupUI()
{
    // 创建中央部件
    setupCentralWidget();
}

void MainWindow::setupMenuBar()
{
    m_menuBar = menuBar();
    
    // 文件菜单
    QMenu* fileMenu = m_menuBar->addMenu("文件(&F)");
    
    QAction* openAction = fileMenu->addAction("打开NMEA文件(&O)");
    openAction->setShortcut(QKeySequence::Open);
    connect(openAction, &QAction::triggered, this, &MainWindow::openFile);
    
    fileMenu->addSeparator();
    
    QAction* exitAction = fileMenu->addAction("退出(&X)");
    exitAction->setShortcut(QKeySequence::Quit);
    connect(exitAction, &QAction::triggered, this, &QWidget::close);
    
    // 控制菜单
    QMenu* controlMenu = m_menuBar->addMenu("控制(&C)");
    
    QAction* startAction = controlMenu->addAction("开始模拟(&S)");
    connect(startAction, &QAction::triggered, this, &MainWindow::startSimulation);
    
    QAction* pauseAction = controlMenu->addAction("暂停模拟(&P)");
    connect(pauseAction, &QAction::triggered, this, &MainWindow::pauseSimulation);
    
    QAction* stopAction = controlMenu->addAction("停止模拟(&T)");
    connect(stopAction, &QAction::triggered, this, &MainWindow::stopSimulation);
    
    // 帮助菜单
    QMenu* helpMenu = m_menuBar->addMenu("帮助(&H)");
    
    QAction* aboutAction = helpMenu->addAction("关于(&A)");
    connect(aboutAction, &QAction::triggered, this, &MainWindow::showAbout);
}

void MainWindow::setupStatusBar()
{
    m_statusBar = statusBar();
    
    m_statusLabel = new QLabel("就绪");
    m_statusBar->addWidget(m_statusLabel);
    
    m_progressBar = new QProgressBar();
    m_progressBar->setVisible(false);
    m_statusBar->addPermanentWidget(m_progressBar);
}

void MainWindow::setupCentralWidget()
{
    QWidget* centralWidget = new QWidget();
    setCentralWidget(centralWidget);
    
    QVBoxLayout* mainLayout = new QVBoxLayout(centralWidget);
    
    // 控制按钮区域
    QHBoxLayout* controlLayout = new QHBoxLayout();
    
    m_openFileBtn = new QPushButton("打开文件");
    m_startBtn = new QPushButton("开始");
    m_pauseBtn = new QPushButton("暂停");
    m_stopBtn = new QPushButton("停止");
    
    m_startBtn->setEnabled(false);
    m_pauseBtn->setEnabled(false);
    m_stopBtn->setEnabled(false);
    
    connect(m_openFileBtn, &QPushButton::clicked, this, &MainWindow::openFile);
    connect(m_startBtn, &QPushButton::clicked, this, &MainWindow::startSimulation);
    connect(m_pauseBtn, &QPushButton::clicked, this, &MainWindow::pauseSimulation);
    connect(m_stopBtn, &QPushButton::clicked, this, &MainWindow::stopSimulation);
    
    controlLayout->addWidget(m_openFileBtn);
    controlLayout->addWidget(m_startBtn);
    controlLayout->addWidget(m_pauseBtn);
    controlLayout->addWidget(m_stopBtn);
    controlLayout->addStretch();
    
    mainLayout->addLayout(controlLayout);
    
    // 创建标签页
    m_tabWidget = new QTabWidget();
    
    // 创建各个视图
    m_nmeaView = new NMEAViewWidget();
    m_basicView = new BasicViewWidget();
    m_messageView = new MessageViewWidget();
    m_starPositionView = new StarPositionWidget();
    m_signalStrengthView = new SignalStrengthWidget();
    
    // 添加标签页
    m_tabWidget->addTab(m_nmeaView, "NMEA数据视图");
    m_tabWidget->addTab(m_basicView, "基本信息视图");
    m_tabWidget->addTab(m_messageView, "消息分析视图");
    m_tabWidget->addTab(m_starPositionView, "卫星位置视图");
    m_tabWidget->addTab(m_signalStrengthView, "载噪比视图");
    
    mainLayout->addWidget(m_tabWidget);
}

void MainWindow::openFile()
{
    QString fileName = QFileDialog::getOpenFileName(this,
        "打开NMEA文件", 
        QStandardPaths::writableLocation(QStandardPaths::DocumentsLocation), 
        "NMEA文件 (*.txt *.nmea);;所有文件 (*.*)");
    
    if (!fileName.isEmpty()) {
        try {
            QFile file(fileName);
            if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
                QMessageBox::warning(this, "错误", "无法打开文件: " + fileName);
                return;
            }
            
            m_nmeaMessages.clear();
            m_currentMessageIndex = 0;
            
            QTextStream in(&file);
            in.setCodec("UTF-8");
            NMEAParser parser;
            
            m_progressBar->setVisible(true);
            m_progressBar->setRange(0, 100);
            
            qint64 fileSize = file.size();
            qint64 bytesRead = 0;
            
            while (!in.atEnd()) {
                QString line = in.readLine().trimmed();
                if (!line.isEmpty()) {
                    auto message = parser.parseLine(line.toStdString());
                    if (message && message->valid) {
                        m_nmeaMessages.push_back(message);
                    }
                }
                
                bytesRead = file.pos();
                int progress = static_cast<int>((bytesRead * 100) / fileSize);
                m_progressBar->setValue(progress);
                
                QApplication::processEvents();
            }
            
            m_progressBar->setVisible(false);
            
            if (m_nmeaMessages.empty()) {
                QMessageBox::warning(this, "警告", "文件中没有找到有效的NMEA消息");
                return;
            }
            
            m_statusLabel->setText(QString("已加载 %1 条NMEA消息").arg(m_nmeaMessages.size()));
            m_startBtn->setEnabled(true);
            
            updateAllViews();
            
        } catch (const std::exception& e) {
            QMessageBox::critical(this, "错误", QString("文件处理错误: %1").arg(e.what()));
            m_progressBar->setVisible(false);
        }
    }
}

void MainWindow::startSimulation()
{
    if (m_nmeaMessages.empty()) {
        QMessageBox::warning(this, "警告", "请先加载NMEA文件");
        return;
    }
    
    m_isSimulating = true;
    m_simulationTimer->start();
    
    m_startBtn->setEnabled(false);
    m_pauseBtn->setEnabled(true);
    m_stopBtn->setEnabled(true);
    
    m_statusLabel->setText("模拟运行中...");
}

void MainWindow::pauseSimulation()
{
    m_isSimulating = false;
    m_simulationTimer->stop();
    
    m_startBtn->setEnabled(true);
    m_pauseBtn->setEnabled(false);
    m_stopBtn->setEnabled(true);
    
    m_statusLabel->setText("模拟已暂停");
}

void MainWindow::stopSimulation()
{
    m_isSimulating = false;
    m_simulationTimer->stop();
    m_currentMessageIndex = 0;
    
    m_startBtn->setEnabled(!m_nmeaMessages.empty());
    m_pauseBtn->setEnabled(false);
    m_stopBtn->setEnabled(false);
    
    resetViews();
    m_statusLabel->setText("模拟已停止");
}

void MainWindow::processNextMessage()
{
    if (m_currentMessageIndex >= static_cast<int>(m_nmeaMessages.size())) {
        stopSimulation();
        return;
    }
    
    if (m_currentMessageIndex < static_cast<int>(m_nmeaMessages.size())) {
        auto message = m_nmeaMessages[m_currentMessageIndex];
        
        if (m_nmeaView) {
            std::vector<std::shared_ptr<NMEAMessage>> singleMessage = {message};
            m_nmeaView->updateData(singleMessage);
        }
        
        if (m_messageView) {
            m_messageView->addMessage(message);
        }
        
        // 根据消息类型更新相应视图
        if (message->type == NMEAMessageType::GGA && m_basicView) {
            auto gga = std::static_pointer_cast<GGAMessage>(message);
            m_basicView->updateGGA(gga);
        }
        
        if (message->type == NMEAMessageType::GSV && m_starPositionView && m_signalStrengthView) {
            auto gsv = std::static_pointer_cast<GSVMessage>(message);
            m_starPositionView->updateData(gsv);
            m_signalStrengthView->updateData(gsv);
        }
        
        m_currentMessageIndex++;
        m_statusLabel->setText(QString("正在播放: %1/%2")
            .arg(m_currentMessageIndex).arg(m_nmeaMessages.size()));
    }
}

void MainWindow::updateAllViews()
{
    if (m_nmeaMessages.empty()) return;
    
    try {
        if (m_nmeaView) {
            m_nmeaView->updateData(m_nmeaMessages);
        }
        
        if (m_messageView) {
            m_messageView->updateData(m_nmeaMessages);
        }
        
        // 查找最新的GGA消息
        for (auto it = m_nmeaMessages.rbegin(); it != m_nmeaMessages.rend(); ++it) {
            if ((*it)->type == NMEAMessageType::GGA && m_basicView) {
                auto gga = std::static_pointer_cast<GGAMessage>(*it);
                m_basicView->updateGGA(gga);
                break;
            }
        }
        
        // 查找最新的GSV消息
        for (auto it = m_nmeaMessages.rbegin(); it != m_nmeaMessages.rend(); ++it) {
            if ((*it)->type == NMEAMessageType::GSV) {
                auto gsv = std::static_pointer_cast<GSVMessage>(*it);
                if (m_starPositionView) {
                    m_starPositionView->updateData(gsv);
                }
                if (m_signalStrengthView) {
                    m_signalStrengthView->updateData(gsv);
                }
                break;
            }
        }
    } catch (const std::exception& e) {
        m_statusLabel->setText(QString("更新视图时出错: %1").arg(e.what()));
    }
}

void MainWindow::resetViews()
{
    m_nmeaView->clear();
    m_basicView->clear();
    m_messageView->clear();
    m_starPositionView->clear();
    m_signalStrengthView->clear();
}

void MainWindow::showAbout()
{
    QMessageBox::about(this, "关于", 
        "卫星导航接收机解析软件 v1.0\n\n"
        "功能特性:\n"
        "• 支持NMEA 0183协议解析\n"
        "• 支持GPS、北斗、GLONASS、Galileo多系统\n"
        "• 实时数据模拟显示\n"
        "• 多视图数据分析\n"
        "• 卫星位置和信号强度可视化\n\n"
        "开发: 卫星应用软件开发实习项目");
}

// NMEAViewWidget实现
NMEAViewWidget::NMEAViewWidget(QWidget *parent)
    : QWidget(parent)
{
    m_layout = new QVBoxLayout(this);
    
    m_textEdit = new QTextEdit();
    m_textEdit->setFont(QFont("Consolas", 10));
    m_textEdit->setReadOnly(true);
    
    m_layout->addWidget(m_textEdit);
}

void NMEAViewWidget::updateData(const std::vector<std::shared_ptr<NMEAMessage>>& messages)
{
    m_textEdit->clear();
    for (const auto& msg : messages) {
        m_textEdit->append(QString::fromStdString(msg->raw_data));
    }
}

void NMEAViewWidget::addMessage(std::shared_ptr<NMEAMessage> message)
{
    QString color = message->valid ? "black" : "red";
    m_textEdit->append(QString("<span style='color: %1'>%2</span>")
        .arg(color)
        .arg(QString::fromStdString(message->raw_data)));
    
    // 自动滚动到底部
    QTextCursor cursor = m_textEdit->textCursor();
    cursor.movePosition(QTextCursor::End);
    m_textEdit->setTextCursor(cursor);
}

void NMEAViewWidget::clear()
{
    m_textEdit->clear();
}

// BasicViewWidget实现
BasicViewWidget::BasicViewWidget(QWidget *parent)
    : QWidget(parent)
{
    setupUI();
}

void BasicViewWidget::setupUI()
{
    m_layout = new QGridLayout(this);
    
    // 位置信息组
    QGroupBox* positionGroup = new QGroupBox("位置信息");
    QGridLayout* posLayout = new QGridLayout(positionGroup);
    
    posLayout->addWidget(new QLabel("纬度:"), 0, 0);
    m_latitudeLabel = new QLabel("--");
    posLayout->addWidget(m_latitudeLabel, 0, 1);
    
    posLayout->addWidget(new QLabel("经度:"), 1, 0);
    m_longitudeLabel = new QLabel("--");
    posLayout->addWidget(m_longitudeLabel, 1, 1);
    
    posLayout->addWidget(new QLabel("海拔:"), 2, 0);
    m_altitudeLabel = new QLabel("--");
    posLayout->addWidget(m_altitudeLabel, 2, 1);
    
    // 时间信息组
    QGroupBox* timeGroup = new QGroupBox("时间信息");
    QGridLayout* timeLayout = new QGridLayout(timeGroup);
    
    timeLayout->addWidget(new QLabel("UTC时间:"), 0, 0);
    m_timeLabel = new QLabel("--");
    timeLayout->addWidget(m_timeLabel, 0, 1);
    
    timeLayout->addWidget(new QLabel("日期:"), 1, 0);
    m_dateLabel = new QLabel("--");
    timeLayout->addWidget(m_dateLabel, 1, 1);
    
    // 定位信息组
    QGroupBox* fixGroup = new QGroupBox("定位信息");
    QGridLayout* fixLayout = new QGridLayout(fixGroup);
    
    fixLayout->addWidget(new QLabel("定位质量:"), 0, 0);
    m_fixQualityLabel = new QLabel("--");
    fixLayout->addWidget(m_fixQualityLabel, 0, 1);
    
    fixLayout->addWidget(new QLabel("卫星数量:"), 1, 0);
    m_numSatellitesLabel = new QLabel("--");
    fixLayout->addWidget(m_numSatellitesLabel, 1, 1);
    
    fixLayout->addWidget(new QLabel("水平精度:"), 2, 0);
    m_hdopLabel = new QLabel("--");
    fixLayout->addWidget(m_hdopLabel, 2, 1);
    
    // 运动信息组
    QGroupBox* motionGroup = new QGroupBox("运动信息");
    QGridLayout* motionLayout = new QGridLayout(motionGroup);
    
    motionLayout->addWidget(new QLabel("速度:"), 0, 0);
    m_speedLabel = new QLabel("--");
    motionLayout->addWidget(m_speedLabel, 0, 1);
    
    motionLayout->addWidget(new QLabel("航向:"), 1, 0);
    m_courseLabel = new QLabel("--");
    motionLayout->addWidget(m_courseLabel, 1, 1);
    
    // 状态信息组
    QGroupBox* statusGroup = new QGroupBox("状态信息");
    QGridLayout* statusLayout = new QGridLayout(statusGroup);
    
    statusLayout->addWidget(new QLabel("状态:"), 0, 0);
    m_statusLabel = new QLabel("--");
    statusLayout->addWidget(m_statusLabel, 0, 1);
    
    // 布局
    m_layout->addWidget(positionGroup, 0, 0);
    m_layout->addWidget(timeGroup, 0, 1);
    m_layout->addWidget(fixGroup, 1, 0);
    m_layout->addWidget(motionGroup, 1, 1);
    m_layout->addWidget(statusGroup, 2, 0, 1, 2);
}

void BasicViewWidget::updateGGA(std::shared_ptr<GGAMessage> gga)
{
    if (!gga->valid) return;
    
    m_latitudeLabel->setText(QString("%1° %2").arg(gga->latitude, 0, 'f', 6).arg(gga->lat_hemisphere));
    m_longitudeLabel->setText(QString("%1° %2").arg(gga->longitude, 0, 'f', 6).arg(gga->lon_hemisphere));
    m_altitudeLabel->setText(QString("%1 %2").arg(gga->altitude, 0, 'f', 1).arg(gga->altitude_unit));
    m_timeLabel->setText(QString::fromStdString(gga->utc_time));
    
    QString fixQuality;
    switch (gga->fix_quality) {
        case 0: fixQuality = "无定位"; break;
        case 1: fixQuality = "GPS定位"; break;
        case 2: fixQuality = "差分GPS"; break;
        case 3: fixQuality = "PPS定位"; break;
        case 4: fixQuality = "RTK固定解"; break;
        case 5: fixQuality = "RTK浮点解"; break;
        case 6: fixQuality = "估算定位"; break;
        case 7: fixQuality = "手动输入"; break;
        case 8: fixQuality = "模拟定位"; break;
        default: fixQuality = "未知"; break;
    }
    
    m_fixQualityLabel->setText(fixQuality);
    m_numSatellitesLabel->setText(QString::number(gga->num_satellites));
    m_hdopLabel->setText(QString::number(gga->hdop, 'f', 2));
}

void BasicViewWidget::clear()
{
    m_latitudeLabel->setText("--");
    m_longitudeLabel->setText("--");
    m_altitudeLabel->setText("--");
    m_timeLabel->setText("--");
    m_dateLabel->setText("--");
    m_fixQualityLabel->setText("--");
    m_numSatellitesLabel->setText("--");
    m_hdopLabel->setText("--");
    m_speedLabel->setText("--");
    m_courseLabel->setText("--");
    m_statusLabel->setText("--");
}

// MessageViewWidget实现
MessageViewWidget::MessageViewWidget(QWidget *parent)
    : QWidget(parent), m_totalMessages(0), m_validMessages(0)
{
    setupUI();
}

void MessageViewWidget::setupUI()
{
    m_layout = new QVBoxLayout(this);
    
    // 统计信息组
    m_statisticsGroup = new QGroupBox("消息统计");
    QGridLayout* statsLayout = new QGridLayout(m_statisticsGroup);
    
    statsLayout->addWidget(new QLabel("总消息数:"), 0, 0);
    m_totalMessagesLabel = new QLabel("0");
    statsLayout->addWidget(m_totalMessagesLabel, 0, 1);
    
    statsLayout->addWidget(new QLabel("有效消息:"), 0, 2);
    m_validMessagesLabel = new QLabel("0");
    statsLayout->addWidget(m_validMessagesLabel, 0, 3);
    
    statsLayout->addWidget(new QLabel("GGA消息:"), 1, 0);
    m_ggaCountLabel = new QLabel("0");
    statsLayout->addWidget(m_ggaCountLabel, 1, 1);
    
    statsLayout->addWidget(new QLabel("RMC消息:"), 1, 2);
    m_rmcCountLabel = new QLabel("0");
    statsLayout->addWidget(m_rmcCountLabel, 1, 3);
    
    statsLayout->addWidget(new QLabel("GSV消息:"), 2, 0);
    m_gsvCountLabel = new QLabel("0");
    statsLayout->addWidget(m_gsvCountLabel, 2, 1);
    
    statsLayout->addWidget(new QLabel("GSA消息:"), 2, 2);
    m_gsaCountLabel = new QLabel("0");
    statsLayout->addWidget(m_gsaCountLabel, 2, 3);
    
    m_layout->addWidget(m_statisticsGroup);
    
    // 消息详情表格
    m_messageTable = new QTableWidget();
    m_messageTable->setColumnCount(6);
    QStringList headers;
    headers << "序号" << "接收时间" << "消息类型" << "卫星系统" << "数据状态" << "原始NMEA数据";
    m_messageTable->setHorizontalHeaderLabels(headers);
    
    // 设置表格属性
    m_messageTable->horizontalHeader()->setStretchLastSection(true);
    m_messageTable->setAlternatingRowColors(true);
    m_messageTable->setSelectionBehavior(QAbstractItemView::SelectRows);
    m_messageTable->setEditTriggers(QAbstractItemView::NoEditTriggers);
    
    m_layout->addWidget(m_messageTable);
}

void MessageViewWidget::updateData(const std::vector<std::shared_ptr<NMEAMessage>>& messages)
{
    clear();
    for (const auto& msg : messages) {
        addMessage(msg);
    }
}

void MessageViewWidget::addMessage(std::shared_ptr<NMEAMessage> message)
{
    // 更新统计
    m_totalMessages++;
    if (message->valid) {
        m_validMessages++;
    }
    m_messageCounts[message->type]++;
    
    // 添加到表格
    int row = m_messageTable->rowCount();
    m_messageTable->insertRow(row);
    
    m_messageTable->setItem(row, 0, new QTableWidgetItem(QString::number(m_totalMessages)));
    
    // 提取时间信息
    QString timeStr = "--";
    if (message->type == NMEAMessageType::GGA) {
        auto gga = std::static_pointer_cast<GGAMessage>(message);
        timeStr = QString::fromStdString(gga->utc_time);
    } else if (message->type == NMEAMessageType::RMC) {
        auto rmc = std::static_pointer_cast<RMCMessage>(message);
        timeStr = QString::fromStdString(rmc->utc_time);
    }
    m_messageTable->setItem(row, 1, new QTableWidgetItem(timeStr));
    
    // 消息类型
    QString typeStr;
    switch (message->type) {
        case NMEAMessageType::GGA: typeStr = "GGA"; break;
        case NMEAMessageType::RMC: typeStr = "RMC"; break;
        case NMEAMessageType::GSV: typeStr = "GSV"; break;
        case NMEAMessageType::GSA: typeStr = "GSA"; break;
        case NMEAMessageType::GLL: typeStr = "GLL"; break;
        case NMEAMessageType::VTG: typeStr = "VTG"; break;
        case NMEAMessageType::GST: typeStr = "GST"; break;
        case NMEAMessageType::ZDA: typeStr = "ZDA"; break;
        default: typeStr = "UNKNOWN"; break;
    }
    m_messageTable->setItem(row, 2, new QTableWidgetItem(typeStr));
    
    // 卫星系统
    QString systemStr;
    switch (message->system) {
        case SatelliteSystem::GPS: systemStr = "GPS"; break;
        case SatelliteSystem::BDS: systemStr = "北斗"; break;
        case SatelliteSystem::GLONASS: systemStr = "GLONASS"; break;
        case SatelliteSystem::GALILEO: systemStr = "Galileo"; break;
        case SatelliteSystem::GNSS: systemStr = "GNSS"; break;
        default: systemStr = "未知"; break;
    }
    m_messageTable->setItem(row, 3, new QTableWidgetItem(systemStr));
    
    // 状态
    QString statusStr = message->valid ? "有效" : "无效";
    QTableWidgetItem* statusItem = new QTableWidgetItem(statusStr);
    if (!message->valid) {
        statusItem->setBackground(QBrush(QColor(255, 200, 200)));
    }
    m_messageTable->setItem(row, 4, statusItem);
    
    // 原始数据
    m_messageTable->setItem(row, 5, new QTableWidgetItem(QString::fromStdString(message->raw_data)));
    
    updateStatistics();
    
    // 自动滚动到最新消息
    m_messageTable->scrollToBottom();
}

void MessageViewWidget::updateStatistics()
{
    m_totalMessagesLabel->setText(QString::number(m_totalMessages));
    m_validMessagesLabel->setText(QString::number(m_validMessages));
    m_ggaCountLabel->setText(QString::number(m_messageCounts[NMEAMessageType::GGA]));
    m_rmcCountLabel->setText(QString::number(m_messageCounts[NMEAMessageType::RMC]));
    m_gsvCountLabel->setText(QString::number(m_messageCounts[NMEAMessageType::GSV]));
    m_gsaCountLabel->setText(QString::number(m_messageCounts[NMEAMessageType::GSA]));
}

void MessageViewWidget::clear()
{
    m_messageTable->setRowCount(0);
    m_messageCounts.clear();
    m_totalMessages = 0;
    m_validMessages = 0;
    updateStatistics();
}

// StarPositionWidget实现
StarPositionWidget::StarPositionWidget(QWidget *parent)
    : QWidget(parent)
{
    setupUI();
}

void StarPositionWidget::setupUI()
{
    m_layout = new QVBoxLayout(this);
    
    // 卫星列表
    QGroupBox* listGroup = new QGroupBox("卫星列表");
    QVBoxLayout* listLayout = new QVBoxLayout(listGroup);
    
    m_satelliteList = new QListWidget();
    listLayout->addWidget(m_satelliteList);
    
    m_layout->addWidget(listGroup);
    
    // 天空图将在paintEvent中绘制
    setMinimumHeight(400);
}

void StarPositionWidget::updateData(std::shared_ptr<GSVMessage> gsv)
{
    if (!gsv || !gsv->valid) return;
    
    // 更新卫星数据
    for (const auto& sat : gsv->satellites) {
        // 查找是否已存在该卫星
        bool found = false;
        for (auto& existing : m_satellites) {
            if (existing.prn == sat.prn) {
                existing = sat; // 更新数据
                found = true;
                break;
            }
        }
        if (!found) {
            m_satellites.push_back(sat);
        }
    }
    
    // 按卫星系统分组
    m_satellitesBySystem.clear();
    for (const auto& sat : m_satellites) {
        SatelliteSystem system = SatelliteSystem::GPS; // 默认GPS
        if (sat.prn >= 1 && sat.prn <= 32) {
            system = SatelliteSystem::GPS;
        } else if (sat.prn >= 33 && sat.prn <= 64) {
            system = SatelliteSystem::GLONASS;
        } else if (sat.prn >= 65 && sat.prn <= 96) {
            system = SatelliteSystem::GALILEO;
        } else if (sat.prn >= 201 && sat.prn <= 237) {
            system = SatelliteSystem::BDS;
        }
        m_satellitesBySystem[system].push_back(sat);
    }
    
    // 更新卫星列表
    m_satelliteList->clear();
    for (const auto& sat : m_satellites) {
        if (sat.snr > 0) { // 只显示有信号的卫星
            QString systemName;
            if (sat.prn >= 1 && sat.prn <= 32) systemName = "GPS";
            else if (sat.prn >= 33 && sat.prn <= 64) systemName = "GLONASS";
            else if (sat.prn >= 65 && sat.prn <= 96) systemName = "Galileo";
            else if (sat.prn >= 201 && sat.prn <= 237) systemName = "北斗";
            else systemName = "未知";
            
            QString itemText = QString("PRN %1 (%2) - 仰角:%3° 方位:%4° 信噪比:%5 dB")
                .arg(sat.prn)
                .arg(systemName)
                .arg(sat.elevation)
                .arg(sat.azimuth)
                .arg(sat.snr);
            m_satelliteList->addItem(itemText);
        }
    }
    
    update(); // 触发重绘
}

void StarPositionWidget::paintEvent(QPaintEvent* event)
{
    QWidget::paintEvent(event);
    
    if (m_satellites.empty()) return;
    
    QPainter painter(this);
    painter.setRenderHint(QPainter::Antialiasing);
    
    drawSkyPlot(painter);
}

void StarPositionWidget::drawSkyPlot(QPainter& painter)
{
    // 计算天空图区域
    int margin = 50;
    int plotSize = qMin(width() - 2 * margin, height() / 2 - margin);
    int centerX = width() / 2;
    int centerY = height() / 2 + 50;
    int radius = plotSize / 2;
    
    if (radius < 50) return; // 太小不绘制
    
    // 绘制天空图背景
    painter.setBrush(QBrush(QColor(240, 248, 255))); // 淡蓝色背景
    painter.setPen(QPen(Qt::black, 2));
    painter.drawEllipse(centerX - radius, centerY - radius, 2 * radius, 2 * radius);
    
    // 绘制同心圆（仰角线）
    painter.setPen(QPen(Qt::gray, 1, Qt::DashLine));
    for (int angle = 30; angle < 90; angle += 30) {
        int r = radius * (90 - angle) / 90;
        painter.drawEllipse(centerX - r, centerY - r, 2 * r, 2 * r);
        
        // 标注仰角
        painter.setPen(QPen(Qt::black));
        painter.drawText(centerX + r + 5, centerY, QString("%1°").arg(angle));
        painter.setPen(QPen(Qt::gray, 1, Qt::DashLine));
    }
    
    // 绘制方位角线
    painter.setPen(QPen(Qt::gray, 1, Qt::DashLine));
    for (int azimuth = 0; azimuth < 360; azimuth += 45) {
        double rad = azimuth * M_PI / 180.0;
        int x2 = centerX + radius * sin(rad);
        int y2 = centerY - radius * cos(rad);
        painter.drawLine(centerX, centerY, x2, y2);
        
        // 标注方位角
        painter.setPen(QPen(Qt::black));
        int textX = centerX + (radius + 15) * sin(rad) - 10;
        int textY = centerY - (radius + 15) * cos(rad) + 5;
        painter.drawText(textX, textY, QString("%1°").arg(azimuth));
        painter.setPen(QPen(Qt::gray, 1, Qt::DashLine));
    }
    
    // 绘制卫星
    for (const auto& sat : m_satellites) {
        if (sat.snr > 0 && sat.elevation >= 0) {
            drawSatellite(painter, sat);
        }
    }
    
    // 绘制图例
    painter.setPen(QPen(Qt::black));
    painter.drawText(10, height() - 80, "图例:");
    painter.drawText(10, height() - 60, "● GPS (红色)");
    painter.drawText(10, height() - 40, "● 北斗 (蓝色)");
    painter.drawText(10, height() - 20, "● GLONASS (绿色)");
    painter.drawText(150, height() - 40, "● Galileo (橙色)");
}

void StarPositionWidget::drawSatellite(QPainter& painter, const SatelliteInfo& sat)
{
    int margin = 50;
    int plotSize = qMin(width() - 2 * margin, height() / 2 - margin);
    int centerX = width() / 2;
    int centerY = height() / 2 + 50;
    int radius = plotSize / 2;
    
    // 计算卫星在天空图中的位置
    double elevationRad = sat.elevation * M_PI / 180.0;
    double azimuthRad = sat.azimuth * M_PI / 180.0;
    
    int r = radius * (90 - sat.elevation) / 90;
    int x = centerX + r * sin(azimuthRad);
    int y = centerY - r * cos(azimuthRad);
    
    // 根据卫星系统选择颜色
    QColor color = Qt::red; // 默认GPS红色
    if (sat.prn >= 1 && sat.prn <= 32) {
        color = Qt::red; // GPS
    } else if (sat.prn >= 33 && sat.prn <= 64) {
        color = Qt::green; // GLONASS
    } else if (sat.prn >= 65 && sat.prn <= 96) {
        color = QColor(255, 165, 0); // Galileo橙色
    } else if (sat.prn >= 201 && sat.prn <= 237) {
        color = Qt::blue; // 北斗
    }
    
    // 根据信噪比调整大小
    int size = 6 + (sat.snr / 10); // 基础大小6，根据信噪比增加
    size = qMax(4, qMin(size, 16)); // 限制在4-16之间
    
    painter.setBrush(QBrush(color));
    painter.setPen(QPen(Qt::black, 1));
    painter.drawEllipse(x - size/2, y - size/2, size, size);
    
    // 绘制PRN号
    painter.setPen(QPen(Qt::black));
    painter.drawText(x + size/2 + 2, y + 4, QString::number(sat.prn));
}

void StarPositionWidget::clear()
{
    m_satellites.clear();
    m_satellitesBySystem.clear();
    m_satelliteList->clear();
    update();
}

// SignalStrengthWidget实现
SignalStrengthWidget::SignalStrengthWidget(QWidget *parent)
    : QWidget(parent)
{
    setupUI();
}

void SignalStrengthWidget::setupUI()
{
    m_layout = new QVBoxLayout(this);
    
    m_signalTable = new QTableWidget();
    m_signalTable->setColumnCount(5);
    QStringList headers;
    headers << "卫星编号" << "卫星系统" << "仰角(°)" << "方位角(°)" << "载噪比(dB-Hz)";
    m_signalTable->setHorizontalHeaderLabels(headers);
    
    m_signalTable->horizontalHeader()->setStretchLastSection(false);
    m_signalTable->setAlternatingRowColors(true);
    m_signalTable->setSelectionBehavior(QAbstractItemView::SelectRows);
    m_signalTable->setEditTriggers(QAbstractItemView::NoEditTriggers);
    
    // 设置列宽
    m_signalTable->setColumnWidth(0, 60);  // 卫星编号
    m_signalTable->setColumnWidth(1, 100); // 卫星系统
    m_signalTable->setColumnWidth(2, 80);  // 仰角
    m_signalTable->setColumnWidth(3, 80);  // 方位角
    m_signalTable->setColumnWidth(4, 100); // 载噪比
    
    m_layout->addWidget(m_signalTable);
    
    setMinimumHeight(300);
}

void SignalStrengthWidget::updateData(std::shared_ptr<GSVMessage> gsv)
{
    if (!gsv || !gsv->valid) return;
    
    // 更新卫星数据
    for (const auto& sat : gsv->satellites) {
        if (sat.snr > 0) { // 只记录有信号的卫星
            m_signalStrengths[sat.prn] = sat.snr;
            
            // 查找是否已存在该卫星
            bool found = false;
            for (auto& existing : m_satellites) {
                if (existing.prn == sat.prn) {
                    existing = sat;
                    found = true;
                    break;
                }
            }
            if (!found) {
                m_satellites.push_back(sat);
            }
        }
    }
    
    // 更新表格
    m_signalTable->setRowCount(0);
    
    // 按信噪比排序
    std::sort(m_satellites.begin(), m_satellites.end(), 
        [](const SatelliteInfo& a, const SatelliteInfo& b) {
            return a.snr > b.snr;
        });
    
    for (const auto& sat : m_satellites) {
        if (sat.snr > 0) {
            int row = m_signalTable->rowCount();
            m_signalTable->insertRow(row);
            
            // 卫星编号
            m_signalTable->setItem(row, 0, new QTableWidgetItem(QString::number(sat.prn)));
            
            // 卫星系统
            QString systemName;
            QColor systemColor;
            if (sat.prn >= 1 && sat.prn <= 32) {
                systemName = "GPS";
                systemColor = QColor(255, 200, 200);
            } else if (sat.prn >= 33 && sat.prn <= 64) {
                systemName = "GLONASS";
                systemColor = QColor(200, 255, 200);
            } else if (sat.prn >= 65 && sat.prn <= 96) {
                systemName = "Galileo";
                systemColor = QColor(255, 230, 200);
            } else if (sat.prn >= 201 && sat.prn <= 237) {
                systemName = "北斗";
                systemColor = QColor(200, 200, 255);
            } else {
                systemName = "未知";
                systemColor = QColor(240, 240, 240);
            }
            
            QTableWidgetItem* systemItem = new QTableWidgetItem(systemName);
            systemItem->setBackground(QBrush(systemColor));
            m_signalTable->setItem(row, 1, systemItem);
            
            // 仰角
            m_signalTable->setItem(row, 2, new QTableWidgetItem(QString("%1°").arg(sat.elevation)));
            
            // 方位角
            m_signalTable->setItem(row, 3, new QTableWidgetItem(QString("%1°").arg(sat.azimuth)));
            
            // 载噪比
            QTableWidgetItem* snrItem = new QTableWidgetItem(QString("%1").arg(sat.snr));
            
            // 根据信噪比设置背景色
            QColor snrColor;
            if (sat.snr >= 40) {
                snrColor = QColor(144, 238, 144); // 浅绿色 - 信号强
            } else if (sat.snr >= 30) {
                snrColor = QColor(255, 255, 144); // 浅黄色 - 信号中等
            } else if (sat.snr >= 20) {
                snrColor = QColor(255, 200, 144); // 浅橙色 - 信号弱
            } else {
                snrColor = QColor(255, 144, 144); // 浅红色 - 信号很弱
            }
            snrItem->setBackground(QBrush(snrColor));
            m_signalTable->setItem(row, 4, snrItem);
        }
    }
    
    update(); // 触发重绘柱状图
}

void SignalStrengthWidget::paintEvent(QPaintEvent* event)
{
    QWidget::paintEvent(event);
    
    if (m_satellites.empty()) return;
    
    QPainter painter(this);
    painter.setRenderHint(QPainter::Antialiasing);
    
    drawSignalBars(painter);
}

void SignalStrengthWidget::drawSignalBars(QPainter& painter)
{
    // 在表格下方绘制信号强度柱状图
    int tableHeight = m_signalTable->height();
    int chartTop = tableHeight + 20;
    int chartHeight = height() - chartTop - 50;
    
    if (chartHeight < 100) return; // 空间太小不绘制
    
    int margin = 50;
    int chartWidth = width() - 2 * margin;
    int barWidth = chartWidth / qMax(1, (int)m_satellites.size()) - 2;
    barWidth = qMax(10, qMin(barWidth, 50)); // 限制柱宽
    
    // 绘制坐标轴
    painter.setPen(QPen(Qt::black, 2));
    painter.drawLine(margin, chartTop + chartHeight, margin + chartWidth, chartTop + chartHeight); // X轴
    painter.drawLine(margin, chartTop, margin, chartTop + chartHeight); // Y轴
    
    // 绘制Y轴刻度
    painter.setPen(QPen(Qt::gray));
    for (int snr = 0; snr <= 50; snr += 10) {
        int y = chartTop + chartHeight - (snr * chartHeight / 50);
        painter.drawLine(margin - 5, y, margin + chartWidth, y);
        painter.drawText(margin - 30, y + 5, QString("%1").arg(snr));
    }
    
    // 绘制柱状图
    int x = margin + 10;
    for (const auto& sat : m_satellites) {
        if (sat.snr > 0) {
            int barHeight = (sat.snr * chartHeight) / 50;
            
            // 根据卫星系统选择颜色
            QColor color;
            if (sat.prn >= 1 && sat.prn <= 32) {
                color = Qt::red; // GPS
            } else if (sat.prn >= 33 && sat.prn <= 64) {
                color = Qt::green; // GLONASS
            } else if (sat.prn >= 65 && sat.prn <= 96) {
                color = QColor(255, 165, 0); // Galileo
            } else if (sat.prn >= 201 && sat.prn <= 237) {
                color = Qt::blue; // 北斗
            } else {
                color = Qt::gray;
            }
            
            painter.setBrush(QBrush(color));
            painter.setPen(QPen(Qt::black, 1));
            painter.drawRect(x, chartTop + chartHeight - barHeight, barWidth, barHeight);
            
            // 绘制PRN标签
            painter.setPen(QPen(Qt::black));
            painter.drawText(x, chartTop + chartHeight + 15, QString::number(sat.prn));
            
            // 绘制信噪比数值
            if (barHeight > 20) {
                painter.drawText(x + 2, chartTop + chartHeight - barHeight + 15, QString::number(sat.snr));
            }
            
            x += barWidth + 2;
        }
    }
    
    // 绘制标题和标签
    painter.setPen(QPen(Qt::black));
    painter.drawText(margin, chartTop - 5, "载噪比柱状图 (dB-Hz)");
    painter.drawText(width() / 2 - 30, height() - 10, "卫星编号");
}

void SignalStrengthWidget::clear()
{
    m_satellites.clear();
    m_signalStrengths.clear();
    m_signalTable->setRowCount(0);
    update();
}

#include "main_window.moc"
