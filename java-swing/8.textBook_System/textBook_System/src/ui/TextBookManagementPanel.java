package ui;

import entity.TextBook;
import manager.CourseManager;
import manager.TextBookManager;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.util.List;

public class TextBookManagementPanel extends JPanel {
    private TextBookManager textBookManager;
    private CourseManager courseManager;
    private JTable textBookTable;
    private DefaultTableModel tableModel;
    private JTextField isbnField, titleField, authorField, publisherField, editionField, priceField, stockField;

    public TextBookManagementPanel(TextBookManager textBookManager, CourseManager courseManager) {
        this.textBookManager = textBookManager;
        this.courseManager = courseManager;
        initializeComponents();
        loadTextBooks();
    }

    private void initializeComponents() {
        setLayout(new BorderLayout());

        // 表格部分
        String[] columnNames = {"ISBN", "书名", "作者", "出版社", "版次", "价格", "库存"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 表格不可编辑
            }
        };
        textBookTable = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(textBookTable);
        add(scrollPane, BorderLayout.CENTER);

        // 输入表单部分
        JPanel inputPanel = new JPanel(new GridBagLayout());
        inputPanel.setBorder(BorderFactory.createTitledBorder("教材信息"));
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);

        gbc.gridx = 0; gbc.gridy = 0; inputPanel.add(new JLabel("ISBN:"), gbc);
        gbc.gridx = 1; isbnField = new JTextField(15); inputPanel.add(isbnField, gbc);

        gbc.gridx = 0; gbc.gridy = 1; inputPanel.add(new JLabel("书名:"), gbc);
        gbc.gridx = 1; titleField = new JTextField(15); inputPanel.add(titleField, gbc);

        gbc.gridx = 0; gbc.gridy = 2; inputPanel.add(new JLabel("作者:"), gbc);
        gbc.gridx = 1; authorField = new JTextField(15); inputPanel.add(authorField, gbc);

        gbc.gridx = 2; gbc.gridy = 0; inputPanel.add(new JLabel("出版社:"), gbc);
        gbc.gridx = 3; publisherField = new JTextField(15); inputPanel.add(publisherField, gbc);

        gbc.gridx = 2; gbc.gridy = 1; inputPanel.add(new JLabel("版次:"), gbc);
        gbc.gridx = 3; editionField = new JTextField(15); inputPanel.add(editionField, gbc);

        gbc.gridx = 2; gbc.gridy = 2; inputPanel.add(new JLabel("价格:"), gbc);
        gbc.gridx = 3; priceField = new JTextField(15); inputPanel.add(priceField, gbc);

        gbc.gridx = 4; gbc.gridy = 0; inputPanel.add(new JLabel("库存:"), gbc);
        gbc.gridx = 5; stockField = new JTextField(15); inputPanel.add(stockField, gbc);

        // 按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton addButton = new JButton("添加");
        JButton updateButton = new JButton("修改");
        JButton deleteButton = new JButton("删除");
        JButton searchButton = new JButton("搜索");
        JTextField searchField = new JTextField(15);
        JButton refreshButton = new JButton("刷新");

        buttonPanel.add(addButton);
        buttonPanel.add(updateButton);
        buttonPanel.add(deleteButton);
        buttonPanel.add(Box.createHorizontalStrut(20));
        buttonPanel.add(new JLabel("搜索:"));
        buttonPanel.add(searchField);
        buttonPanel.add(searchButton);
        buttonPanel.add(refreshButton);

        inputPanel.add(buttonPanel, gbc);

        add(inputPanel, BorderLayout.SOUTH);

        // 添加事件监听器
        addButton.addActionListener(e -> addTextBook());
        updateButton.addActionListener(e -> updateTextBook());
        deleteButton.addActionListener(e -> deleteTextBook());
        searchButton.addActionListener(e -> searchTextBooks(searchField.getText()));
        refreshButton.addActionListener(e -> loadTextBooks());
        
        // 表格选择事件
        textBookTable.getSelectionModel().addListSelectionListener(e -> {
            if (!e.getValueIsAdjusting()) {
                int selectedRow = textBookTable.getSelectedRow();
                if (selectedRow != -1) {
                    // 填充表单字段
                    isbnField.setText((String) tableModel.getValueAt(selectedRow, 0));
                    titleField.setText((String) tableModel.getValueAt(selectedRow, 1));
                    authorField.setText((String) tableModel.getValueAt(selectedRow, 2));
                    publisherField.setText((String) tableModel.getValueAt(selectedRow, 3));
                    editionField.setText((String) tableModel.getValueAt(selectedRow, 4));
                    priceField.setText(tableModel.getValueAt(selectedRow, 5).toString());
                    stockField.setText(tableModel.getValueAt(selectedRow, 6).toString());
                }
            }
        });
    }

    private void addTextBook() {
        try {
            String isbn = isbnField.getText().trim();
            String title = titleField.getText().trim();
            String author = authorField.getText().trim();
            String publisher = publisherField.getText().trim();
            String edition = editionField.getText().trim();
            double price = Double.parseDouble(priceField.getText().trim());
            int stock = Integer.parseInt(stockField.getText().trim());

            if (isbn.isEmpty() || title.isEmpty()) {
                JOptionPane.showMessageDialog(this, "ISBN和书名不能为空！", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }

            TextBook newTextBook = new TextBook(isbn, title, author, publisher, edition, price, stock);
            textBookManager.addTextBook(newTextBook);
            loadTextBooks();
            clearFields();
            JOptionPane.showMessageDialog(this, "教材添加成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (NumberFormatException ex) {
            JOptionPane.showMessageDialog(this, "价格和库存必须为数字！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }

    private void updateTextBook() {
        try {
            int selectedRow = textBookTable.getSelectedRow();
            if (selectedRow == -1) {
                JOptionPane.showMessageDialog(this, "请先选择要修改的教材！", "提示", JOptionPane.WARNING_MESSAGE);
                return;
            }

            String isbn = isbnField.getText().trim();
            String title = titleField.getText().trim();
            String author = authorField.getText().trim();
            String publisher = publisherField.getText().trim();
            String edition = editionField.getText().trim();
            double price = Double.parseDouble(priceField.getText().trim());
            int stock = Integer.parseInt(stockField.getText().trim());

            if (isbn.isEmpty() || title.isEmpty()) {
                JOptionPane.showMessageDialog(this, "ISBN和书名不能为空！", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }

            TextBook updatedBook = new TextBook(isbn, title, author, publisher, edition, price, stock);
            textBookManager.updateTextBook(updatedBook);
            loadTextBooks();
            clearFields();
            JOptionPane.showMessageDialog(this, "教材修改成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (NumberFormatException ex) {
            JOptionPane.showMessageDialog(this, "价格和库存必须为数字！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }

    private void deleteTextBook() {
        int selectedRow = textBookTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请先选择要删除的教材！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }

        String isbn = (String) tableModel.getValueAt(selectedRow, 0);
        int result = JOptionPane.showConfirmDialog(this, 
            "确定要删除ISBN为 " + isbn + " 的教材吗？", 
            "确认删除", 
            JOptionPane.YES_NO_OPTION);

        if (result == JOptionPane.YES_OPTION) {
            textBookManager.removeTextBook(isbn);
            loadTextBooks();
            clearFields();
            JOptionPane.showMessageDialog(this, "教材删除成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void loadTextBooks() {
        tableModel.setRowCount(0); // 清空表格
        List<TextBook> textBooks = textBookManager.getAllTextBooks();
        for (TextBook book : textBooks) {
            Object[] row = {
                book.getIsbn(),
                book.getTitle(),
                book.getAuthor(),
                book.getPublisher(),
                book.getEdition(),
                book.getPrice(),
                book.getStock()
            };
            tableModel.addRow(row);
        }
    }

    private void searchTextBooks(String keyword) {
        tableModel.setRowCount(0); // 清空表格
        List<TextBook> textBooks = textBookManager.searchTextBooks(keyword);
        for (TextBook book : textBooks) {
            Object[] row = {
                book.getIsbn(),
                book.getTitle(),
                book.getAuthor(),
                book.getPublisher(),
                book.getEdition(),
                book.getPrice(),
                book.getStock()
            };
            tableModel.addRow(row);
        }
    }

    private void clearFields() {
        isbnField.setText("");
        titleField.setText("");
        authorField.setText("");
        publisherField.setText("");
        editionField.setText("");
        priceField.setText("");
        stockField.setText("");
    }
}