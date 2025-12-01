#ifndef MAIN_WINDOW_H
#define MAIN_WINDOW_H

#include <QtWidgets/QMainWindow>
#include <QtWidgets/QMenuBar>
#include <QtWidgets/QStatusBar>
#include <QtWidgets/QTabWidget>
#include <QtWidgets/QVBoxLayout>
#include <QtWidgets/QHBoxLayout>
#include <QtWidgets/QGridLayout>
#include <QtWidgets/QLabel>
#include <QtWidgets/QPushButton>
#include <QtWidgets/QTextEdit>
#include <QtWidgets/QTableWidget>
#include <QtWidgets/QProgressBar>
#include <QtWidgets/QFileDialog>
#include <QtWidgets/QMessageBox>
#include <QtWidgets/QTimer>
#include <QtWidgets/QGroupBox>
#include <QtWidgets/QListWidget>
#include <QtCore/QTimer>
#include <memory>
#include "nmea_parser.h"

class NMEAViewWidget;
class BasicViewWidget;
class MessageViewWidget;
class StarPositionWidget;
class SignalStrengthWidget;

class MainWindow : public QMainWindow
{
    Q_OBJECT

public:
    MainWindow(QWidget *parent = nullptr);
    ~MainWindow();

private slots:
    void openFile();
    void startSimulation();
    void stopSimulation();
    void pauseSimulation();
    void onTimerUpdate();
    void showAbout();

private:
    void setupUI();
    void setupMenuBar();
    void setupStatusBar();
    void setupCentralWidget();
    void loadNMEAData(const QString& filename);
    void updateViews();
    void resetViews();

    // UI组件
    QTabWidget* m_tabWidget;
    QMenuBar* m_menuBar;
    QStatusBar* m_statusBar;
    
    // 视图组件
    NMEAViewWidget* m_nmeaView;
    BasicViewWidget* m_basicView;
    MessageViewWidget* m_messageView;
    StarPositionWidget* m_starPositionView;
    SignalStrengthWidget* m_signalStrengthView;
    
    // 控制组件
    QPushButton* m_openFileBtn;
    QPushButton* m_startBtn;
    QPushButton* m_pauseBtn;
    QPushButton* m_stopBtn;
    QLabel* m_statusLabel;
    QProgressBar* m_progressBar;
    
    // 数据和控制
    NMEAParser m_parser;
    std::vector<std::shared_ptr<NMEAMessage>> m_nmeaData;
    QTimer* m_simulationTimer;
    int m_currentMessageIndex;
    bool m_isSimulating;
    QString m_currentFileName;
};

// NMEA数据视图组件
class NMEAViewWidget : public QWidget
{
    Q_OBJECT

public:
    explicit NMEAViewWidget(QWidget *parent = nullptr);
    void updateData(const std::vector<std::shared_ptr<NMEAMessage>>& messages);
    void addMessage(std::shared_ptr<NMEAMessage> message);
    void clear();

private:
    QTextEdit* m_textEdit;
    QVBoxLayout* m_layout;
};

// 基本信息视图组件
class BasicViewWidget : public QWidget
{
    Q_OBJECT

public:
    explicit BasicViewWidget(QWidget *parent = nullptr);
    void updateData(std::shared_ptr<NMEAMessage> message);
    void clear();

private:
    void setupUI();
    void updateGGAData(std::shared_ptr<GGAMessage> gga);
    void updateRMCData(std::shared_ptr<RMCMessage> rmc);

    QGridLayout* m_layout;
    
    // 位置信息
    QLabel* m_latitudeLabel;
    QLabel* m_longitudeLabel;
    QLabel* m_altitudeLabel;
    QLabel* m_timeLabel;
    QLabel* m_dateLabel;
    
    // 定位信息
    QLabel* m_fixQualityLabel;
    QLabel* m_numSatellitesLabel;
    QLabel* m_hdopLabel;
    QLabel* m_speedLabel;
    QLabel* m_courseLabel;
    
    // 状态信息
    QLabel* m_statusLabel;
};

// 消息分析视图组件
class MessageViewWidget : public QWidget
{
    Q_OBJECT

public:
    explicit MessageViewWidget(QWidget *parent = nullptr);
    void updateData(const std::vector<std::shared_ptr<NMEAMessage>>& messages);
    void addMessage(std::shared_ptr<NMEAMessage> message);
    void clear();

private:
    void setupUI();
    void updateStatistics();

    QVBoxLayout* m_layout;
    QTableWidget* m_messageTable;
    QGroupBox* m_statisticsGroup;
    
    // 统计信息标签
    QLabel* m_totalMessagesLabel;
    QLabel* m_ggaCountLabel;
    QLabel* m_rmcCountLabel;
    QLabel* m_gsvCountLabel;
    QLabel* m_gsaCountLabel;
    QLabel* m_validMessagesLabel;
    
    std::map<NMEAMessageType, int> m_messageCounts;
    int m_totalMessages;
    int m_validMessages;
};

// 卫星位置视图组件
class StarPositionWidget : public QWidget
{
    Q_OBJECT

public:
    explicit StarPositionWidget(QWidget *parent = nullptr);
    void updateData(std::shared_ptr<GSVMessage> gsv);
    void clear();

protected:
    void paintEvent(QPaintEvent* event) override;

private:
    void setupUI();
    void drawSkyPlot(QPainter& painter);
    void drawSatellite(QPainter& painter, const SatelliteInfo& sat);

    QVBoxLayout* m_layout;
    QListWidget* m_satelliteList;
    
    std::vector<SatelliteInfo> m_satellites;
    std::map<SatelliteSystem, std::vector<SatelliteInfo>> m_satellitesBySystem;
};

// 载噪比视图组件
class SignalStrengthWidget : public QWidget
{
    Q_OBJECT

public:
    explicit SignalStrengthWidget(QWidget *parent = nullptr);
    void updateData(std::shared_ptr<GSVMessage> gsv);
    void clear();

protected:
    void paintEvent(QPaintEvent* event) override;

private:
    void setupUI();
    void drawSignalBars(QPainter& painter);

    QVBoxLayout* m_layout;
    QTableWidget* m_signalTable;
    
    std::vector<SatelliteInfo> m_satellites;
    std::map<int, int> m_signalStrengths; // PRN -> SNR
};

#endif // MAIN_WINDOW_H
