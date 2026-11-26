import manager.ClazzManager;
import manager.CourseManager;
import manager.OrderManager;
import manager.TextBookManager;
import ui.ClassOrderManagementPanel;
import ui.CourseManagementPanel;
import ui.OrderStatisticsPanel;
import ui.TextBookManagementPanel;

import javax.swing.*;
import java.awt.*;

public class TextBookSystem {
    private TextBookManager textBookManager;
    private CourseManager courseManager;
    private ClazzManager clazzManager;
    private OrderManager orderManager;
    
    public TextBookSystem() {
        this.textBookManager = new TextBookManager();
        this.courseManager = new CourseManager();
        this.clazzManager = new ClazzManager();
        this.orderManager = new OrderManager();
    }

    public void start() {
        SwingUtilities.invokeLater(() -> {
            JFrame frame = new JFrame("教材管理系统");
            frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            frame.setSize(800, 600);
            frame.setLocationRelativeTo(null);

            // 创建主菜单面板
            JPanel mainPanel = createMainMenuPanel();
            frame.add(mainPanel);

            frame.setVisible(true);
        });
    }

    private JPanel createMainMenuPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(10, 10, 10, 10);

        JLabel titleLabel = new JLabel("教材管理系统");
        titleLabel.setFont(new Font("宋体", Font.BOLD, 24));
        gbc.gridx = 0;
        gbc.gridy = 0;
        panel.add(titleLabel, gbc);

        // 教材管理按钮
        JButton textbookBtn = new JButton("教材管理");
        textbookBtn.setPreferredSize(new Dimension(200, 40));
        gbc.gridx = 0;
        gbc.gridy = 1;
        panel.add(textbookBtn, gbc);
        textbookBtn.addActionListener(e -> showTextBookManagement());

        // 课程管理按钮
        JButton courseBtn = new JButton("课程管理");
        courseBtn.setPreferredSize(new Dimension(200, 40));
        gbc.gridx = 0;
        gbc.gridy = 2;
        panel.add(courseBtn, gbc);
        courseBtn.addActionListener(e -> showCourseManagement());

        // 班级订购按钮
        JButton classOrderBtn = new JButton("班级订购");
        classOrderBtn.setPreferredSize(new Dimension(200, 40));
        gbc.gridx = 0;
        gbc.gridy = 3;
        panel.add(classOrderBtn, gbc);
        classOrderBtn.addActionListener(e -> showClassOrderManagement());
        
        // 订单统计按钮
        JButton statisticsBtn = new JButton("订单统计");
        statisticsBtn.setPreferredSize(new Dimension(200, 40));
        gbc.gridx = 0;
        gbc.gridy = 4;
        panel.add(statisticsBtn, gbc);
        statisticsBtn.addActionListener(e -> showOrderStatistics());

        return panel;
    }

    private void showTextBookManagement() {
        JFrame frame = new JFrame("教材管理");
        frame.setSize(900, 600);
        frame.setLocationRelativeTo(null);
        
        TextBookManagementPanel textbookPanel = new TextBookManagementPanel(textBookManager, courseManager);
        frame.add(textbookPanel);
        
        frame.setVisible(true);
    }

    private void showCourseManagement() {
        JFrame frame = new JFrame("课程管理");
        frame.setSize(900, 600);
        frame.setLocationRelativeTo(null);
        
        CourseManagementPanel coursePanel = new CourseManagementPanel(courseManager, textBookManager);
        frame.add(coursePanel);
        
        frame.setVisible(true);
    }

    private void showClassOrderManagement() {
        JFrame frame = new JFrame("班级订购管理");
        frame.setSize(900, 600);
        frame.setLocationRelativeTo(null);
        
        ClassOrderManagementPanel classOrderPanel = new ClassOrderManagementPanel(
            clazzManager, textBookManager, orderManager);
        frame.add(classOrderPanel);
        
        frame.setVisible(true);
    }
    
    private void showOrderStatistics() {
        JFrame frame = new JFrame("订单统计");
        frame.setSize(900, 600);
        frame.setLocationRelativeTo(null);
        
        OrderStatisticsPanel statisticsPanel = new OrderStatisticsPanel(orderManager, textBookManager);
        frame.add(statisticsPanel);
        
        frame.setVisible(true);
    }

    public static void main(String[] args) {
        new TextBookSystem().start();
    }
}