package ui;

import entity.Clazz;
import entity.Order;
import entity.TextBook;
import manager.ClazzManager;
import manager.OrderManager;
import manager.TextBookManager;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.util.List;

public class ClassOrderManagementPanel extends JPanel {
    private ClazzManager clazzManager;
    private TextBookManager textBookManager;
    private OrderManager orderManager;
    private JTable orderTable;
    private DefaultTableModel tableModel;
    private JComboBox<String> classComboBox, textbookComboBox;
    private JTextField quantityField, orderIdField;
    private JComboBox<String> orderTypeComboBox, statusComboBox;

    public ClassOrderManagementPanel(ClazzManager clazzManager, TextBookManager textBookManager, OrderManager orderManager) {
        this.clazzManager = clazzManager;
        this.textBookManager = textBookManager;
        this.orderManager = orderManager;
        initializeComponents();
        loadOrders();
    }

    private void initializeComponents() {
        setLayout(new BorderLayout());

        // 表格部分
        String[] columnNames = {"订单ID", "班级", "教材ISBN", "教材名称", "数量", "订单类型", "状态"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 表格不可编辑
            }
        };
        orderTable = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(orderTable);
        add(scrollPane, BorderLayout.CENTER);

        // 输入表单部分
        JPanel inputPanel = new JPanel(new GridBagLayout());
        inputPanel.setBorder(BorderFactory.createTitledBorder("订购信息"));
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);

        gbc.gridx = 0; gbc.gridy = 0; inputPanel.add(new JLabel("订单ID:"), gbc);
        gbc.gridx = 1; orderIdField = new JTextField(15); orderIdField.setEditable(false); inputPanel.add(orderIdField, gbc);

        gbc.gridx = 0; gbc.gridy = 1; inputPanel.add(new JLabel("班级:"), gbc);
        gbc.gridx = 1; classComboBox = new JComboBox<>(); updateClassComboBox(); inputPanel.add(classComboBox, gbc);

        gbc.gridx = 2; gbc.gridy = 0; inputPanel.add(new JLabel("教材:"), gbc);
        gbc.gridx = 3; textbookComboBox = new JComboBox<>(); updateTextbookComboBox(); inputPanel.add(textbookComboBox, gbc);

        gbc.gridx = 2; gbc.gridy = 1; inputPanel.add(new JLabel("数量:"), gbc);
        gbc.gridx = 3; quantityField = new JTextField(15); inputPanel.add(quantityField, gbc);

        gbc.gridx = 4; gbc.gridy = 0; inputPanel.add(new JLabel("订单类型:"), gbc);
        gbc.gridx = 5; orderTypeComboBox = new JComboBox<>(); orderTypeComboBox.addItem("班级订购"); orderTypeComboBox.addItem("个人订购"); inputPanel.add(orderTypeComboBox, gbc);

        gbc.gridx = 4; gbc.gridy = 1; inputPanel.add(new JLabel("状态:"), gbc);
        gbc.gridx = 5; statusComboBox = new JComboBox<>(); statusComboBox.addItem("待处理"); statusComboBox.addItem("已确认"); statusComboBox.addItem("已取消"); inputPanel.add(statusComboBox, gbc);

        // 按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton addButton = new JButton("添加订单");
        JButton updateButton = new JButton("修改");
        JButton deleteButton = new JButton("删除");
        JButton confirmButton = new JButton("确认");
        JButton cancelButton = new JButton("取消");
        JButton refreshButton = new JButton("刷新");

        buttonPanel.add(addButton);
        buttonPanel.add(updateButton);
        buttonPanel.add(deleteButton);
        buttonPanel.add(confirmButton);
        buttonPanel.add(cancelButton);
        buttonPanel.add(refreshButton);

        inputPanel.add(buttonPanel, gbc);

        add(inputPanel, BorderLayout.SOUTH);

        // 添加事件监听器
        addButton.addActionListener(e -> addOrder());
        updateButton.addActionListener(e -> updateOrder());
        deleteButton.addActionListener(e -> deleteOrder());
        confirmButton.addActionListener(e -> confirmOrder());
        cancelButton.addActionListener(e -> cancelOrder());
        refreshButton.addActionListener(e -> loadOrders());
        
        // 表格选择事件
        orderTable.getSelectionModel().addListSelectionListener(e -> {
            if (!e.getValueIsAdjusting()) {
                int selectedRow = orderTable.getSelectedRow();
                if (selectedRow != -1) {
                    // 填充表单字段
                    orderIdField.setText((String) tableModel.getValueAt(selectedRow, 0));
                    classComboBox.setSelectedItem(tableModel.getValueAt(selectedRow, 1));
                    textbookComboBox.setSelectedItem(tableModel.getValueAt(selectedRow, 2));
                    quantityField.setText(tableModel.getValueAt(selectedRow, 4).toString());
                    orderTypeComboBox.setSelectedItem(tableModel.getValueAt(selectedRow, 5));
                    statusComboBox.setSelectedItem(tableModel.getValueAt(selectedRow, 6));
                }
            }
        });
    }

    private void updateClassComboBox() {
        classComboBox.removeAllItems();
        List<Clazz> classes = clazzManager.getAllClasses();
        for (Clazz clazz : classes) {
            classComboBox.addItem(clazz.getClassId());
        }
    }

    private void updateTextbookComboBox() {
        textbookComboBox.removeAllItems();
        List<TextBook> textBooks = textBookManager.getAllTextBooks();
        for (TextBook book : textBooks) {
            textbookComboBox.addItem(book.getIsbn());
        }
    }

    private void addOrder() {
        try {
            String classId = (String) classComboBox.getSelectedItem();
            String isbn = (String) textbookComboBox.getSelectedItem();
            int quantity = Integer.parseInt(quantityField.getText().trim());
            String orderType = (String) orderTypeComboBox.getSelectedItem();
            String status = (String) statusComboBox.getSelectedItem();

            if (classId == null || isbn == null || quantity <= 0) {
                JOptionPane.showMessageDialog(this, "请填写完整的订单信息！", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }

            // 检查库存是否足够
            TextBook textbook = textBookManager.findTextBookByIsbn(isbn);
            if (textbook == null) {
                JOptionPane.showMessageDialog(this, "未找到指定的教材！", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }
            
            if ("班级订购".equals(orderType) && textbook.getStock() < quantity) {
                JOptionPane.showMessageDialog(this, "库存不足！当前库存：" + textbook.getStock(), "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }

            String orderId = orderManager.generateOrderId();
            Order newOrder = new Order(orderId, classId, isbn, quantity, orderType, status, null);
            orderManager.addOrder(newOrder);
            
            // 如果是班级订购且状态为已确认，减少库存
            if ("班级订购".equals(orderType) && "已确认".equals(status)) {
                textBookManager.reduceStock(isbn, quantity);
            }
            
            loadOrders();
            clearFields();
            JOptionPane.showMessageDialog(this, "订单添加成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (NumberFormatException ex) {
            JOptionPane.showMessageDialog(this, "数量必须为数字！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }

    private void updateOrder() {
        try {
            int selectedRow = orderTable.getSelectedRow();
            if (selectedRow == -1) {
                JOptionPane.showMessageDialog(this, "请先选择要修改的订单！", "提示", JOptionPane.WARNING_MESSAGE);
                return;
            }

            String orderId = orderIdField.getText().trim();
            String classId = (String) classComboBox.getSelectedItem();
            String isbn = (String) textbookComboBox.getSelectedItem();
            int quantity = Integer.parseInt(quantityField.getText().trim());
            String orderType = (String) orderTypeComboBox.getSelectedItem();
            String status = (String) statusComboBox.getSelectedItem();

            if (orderId.isEmpty() || classId == null || isbn == null || quantity <= 0) {
                JOptionPane.showMessageDialog(this, "请填写完整的订单信息！", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }

            Order updatedOrder = new Order(orderId, classId, isbn, quantity, orderType, status, null);
            orderManager.updateOrder(updatedOrder);
            loadOrders();
            clearFields();
            JOptionPane.showMessageDialog(this, "订单修改成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (NumberFormatException ex) {
            JOptionPane.showMessageDialog(this, "数量必须为数字！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }

    private void deleteOrder() {
        int selectedRow = orderTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请先选择要删除的订单！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }

        String orderId = (String) tableModel.getValueAt(selectedRow, 0);
        int result = JOptionPane.showConfirmDialog(this, 
            "确定要删除订单ID为 " + orderId + " 的订单吗？", 
            "确认删除", 
            JOptionPane.YES_NO_OPTION);

        if (result == JOptionPane.YES_OPTION) {
            orderManager.removeOrder(orderId);
            loadOrders();
            clearFields();
            JOptionPane.showMessageDialog(this, "订单删除成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void confirmOrder() {
        int selectedRow = orderTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请先选择要确认的订单！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }

        String orderId = (String) tableModel.getValueAt(selectedRow, 0);
        String isbn = (String) tableModel.getValueAt(selectedRow, 2);
        int quantity = (int) tableModel.getValueAt(selectedRow, 4);
        String orderType = (String) tableModel.getValueAt(selectedRow, 5);

        // 检查库存
        TextBook textbook = textBookManager.findTextBookByIsbn(isbn);
        if ("班级订购".equals(orderType) && textbook.getStock() < quantity) {
            JOptionPane.showMessageDialog(this, "库存不足！当前库存：" + textbook.getStock(), "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }

        orderManager.confirmOrder(orderId);
        if ("班级订购".equals(orderType)) {
            textBookManager.reduceStock(isbn, quantity);
        }
        loadOrders();
        JOptionPane.showMessageDialog(this, "订单确认成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
    }

    private void cancelOrder() {
        int selectedRow = orderTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请先选择要取消的订单！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }

        String orderId = (String) tableModel.getValueAt(selectedRow, 0);
        int result = JOptionPane.showConfirmDialog(this, 
            "确定要取消订单ID为 " + orderId + " 的订单吗？", 
            "确认取消", 
            JOptionPane.YES_NO_OPTION);

        if (result == JOptionPane.YES_OPTION) {
            orderManager.cancelOrder(orderId);
            loadOrders();
            JOptionPane.showMessageDialog(this, "订单取消成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void loadOrders() {
        tableModel.setRowCount(0); // 清空表格
        List<Order> orders = orderManager.getAllOrders();
        for (Order order : orders) {
            String className = "";
            Clazz clazz = clazzManager.findClassById(order.getClassId());
            if (clazz != null) {
                className = clazz.getMajor() + " " + clazz.getClassId();
            }
            
            String textbookName = "";
            TextBook textbook = textBookManager.findTextBookByIsbn(order.getIsbn());
            if (textbook != null) {
                textbookName = textbook.getTitle();
            }
            
            Object[] row = {
                order.getOrderId(),
                className,
                order.getIsbn(),
                textbookName,
                order.getQuantity(),
                order.getOrderType(),
                order.getStatus()
            };
            tableModel.addRow(row);
        }
    }

    private void clearFields() {
        orderIdField.setText(orderManager.generateOrderId());
        classComboBox.setSelectedIndex(-1);
        textbookComboBox.setSelectedIndex(-1);
        quantityField.setText("");
        orderTypeComboBox.setSelectedIndex(0);
        statusComboBox.setSelectedIndex(0);
    }
}