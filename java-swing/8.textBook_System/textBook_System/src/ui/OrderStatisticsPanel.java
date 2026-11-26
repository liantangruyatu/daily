package ui;

import entity.TextBook;
import manager.OrderManager;
import manager.TextBookManager;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.util.List;

public class OrderStatisticsPanel extends JPanel {
    private OrderManager orderManager;
    private TextBookManager textBookManager;
    private JTable statisticsTable;
    private DefaultTableModel tableModel;

    public OrderStatisticsPanel(OrderManager orderManager, TextBookManager textBookManager) {
        this.orderManager = orderManager;
        this.textBookManager = textBookManager;
        initializeComponents();
        loadStatistics();
    }

    private void initializeComponents() {
        setLayout(new BorderLayout());

        // 表格部分
        String[] columnNames = {"ISBN", "教材名称", "作者", "订购总数", "剩余库存", "状态"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 表格不可编辑
            }
        };
        statisticsTable = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(statisticsTable);
        add(scrollPane, BorderLayout.CENTER);

        // 标题
        JLabel titleLabel = new JLabel("订单统计", JLabel.CENTER);
        titleLabel.setFont(new Font("宋体", Font.BOLD, 18));
        add(titleLabel, BorderLayout.NORTH);

        // 刷新按钮
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton refreshButton = new JButton("刷新统计");
        refreshButton.addActionListener(e -> loadStatistics());
        buttonPanel.add(refreshButton);
        add(buttonPanel, BorderLayout.SOUTH);
    }

    private void loadStatistics() {
        tableModel.setRowCount(0); // 清空表格
        
        List<TextBook> textBooks = textBookManager.getAllTextBooks();
        for (TextBook book : textBooks) {
            int totalOrdered = orderManager.getTotalOrderedQuantityByIsbn(book.getIsbn());
            int currentStock = book.getStock();
            String status = currentStock >= totalOrdered ? "充足" : "不足";
            
            Object[] row = {
                book.getIsbn(),
                book.getTitle(),
                book.getAuthor(),
                totalOrdered,
                currentStock,
                status
            };
            tableModel.addRow(row);
        }
    }
}