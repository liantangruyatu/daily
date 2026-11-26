import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.ArrayList;
import java.util.List;

public class BookManagementPanel extends JPanel {
    private JTable bookTable;
    private DefaultTableModel tableModel;
    private JTextField searchField;
    private JComboBox<String> filterComboBox;
    private JButton addButton;
    private JButton deleteButton;
    private JButton editButton;
    private List<Book> books;
    
    public BookManagementPanel() {
        initializeComponents();
        setupLayout();
        setupEventHandlers();
        loadSampleData();
    }

    private void initializeComponents() {
        // 初始化图书列表
        books = new ArrayList<>();
        
        // 创建表格模型
        String[] columnNames = {"ID", "书名", "作者", "ISBN", "出版社", "出版日期", "库存数量", "价格"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 表格不可编辑
            }
        };
        
        bookTable = new JTable(tableModel);
        bookTable.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        
        // 设置列宽
        bookTable.getColumnModel().getColumn(0).setPreferredWidth(50);  // ID
        bookTable.getColumnModel().getColumn(1).setPreferredWidth(200); // 书名
        bookTable.getColumnModel().getColumn(2).setPreferredWidth(120); // 作者
        bookTable.getColumnModel().getColumn(3).setPreferredWidth(120); // ISBN
        bookTable.getColumnModel().getColumn(4).setPreferredWidth(150); // 出版社
        bookTable.getColumnModel().getColumn(5).setPreferredWidth(100); // 出版日期
        bookTable.getColumnModel().getColumn(6).setPreferredWidth(80);  // 库存数量
        bookTable.getColumnModel().getColumn(7).setPreferredWidth(80);  // 价格
        
        // 搜索框和筛选条件
        searchField = new JTextField(15);
        String[] filterOptions = {"全部", "书名", "作者", "ISBN", "出版社"};
        filterComboBox = new JComboBox<>(filterOptions);
        
        // 按钮
        addButton = new JButton("添加图书");
        deleteButton = new JButton("删除图书");
        editButton = new JButton("编辑图书");
    }

    private void setupLayout() {
        setLayout(new BorderLayout());
        
        // 搜索面板
        JPanel searchPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        searchPanel.add(new JLabel("搜索: "));
        searchPanel.add(searchField);
        searchPanel.add(new JLabel("筛选: "));
        searchPanel.add(filterComboBox);
        searchPanel.setBorder(BorderFactory.createTitledBorder("搜索与筛选"));
        
        // 按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        buttonPanel.add(addButton);
        buttonPanel.add(deleteButton);
        buttonPanel.add(editButton);
        buttonPanel.setBorder(BorderFactory.createEmptyBorder(5, 5, 5, 5));
        
        // 组合搜索和按钮面板
        JPanel topPanel = new JPanel(new BorderLayout());
        topPanel.add(searchPanel, BorderLayout.CENTER);
        topPanel.add(buttonPanel, BorderLayout.SOUTH);
        
        add(topPanel, BorderLayout.NORTH);
        
        // 表格面板
        JScrollPane scrollPane = new JScrollPane(bookTable);
        add(scrollPane, BorderLayout.CENTER);
    }

    private void setupEventHandlers() {
        // 添加按钮事件
        addButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                showAddBookDialog();
            }
        });
        
        // 删除按钮事件
        deleteButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                deleteSelectedBook();
            }
        });
        
        // 编辑按钮事件
        editButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                editSelectedBook();
            }
        });
        
        // 双击表格行编辑
        bookTable.addMouseListener(new java.awt.event.MouseAdapter() {
            @Override
            public void mouseClicked(java.awt.event.MouseEvent e) {
                if (e.getClickCount() == 2) { // 双击
                    editSelectedBook();
                }
            }
        });
        
        // 搜索功能
        searchField.addActionListener(e -> performSearch());
    }

    private void loadSampleData() {
        // 添加示例数据
        books.add(new Book(1, "Java编程思想", "Bruce Eckel", "978-0131872486", "机械工业出版社", "2020-01-01", 10, 89.0));
        books.add(new Book(2, "Effective Java", "Joshua Bloch", "978-0134685991", "机械工业出版社", "2018-01-01", 5, 79.0));
        books.add(new Book(3, "Spring实战", "Craig Walls", "978-7115429400", "人民邮电出版社", "2016-01-01", 8, 69.0));
        books.add(new Book(4, "设计模式", "Gang of Four", "978-7111261314", "机械工业出版社", "2009-01-01", 12, 59.0));
        books.add(new Book(5, "算法导论", "Thomas H.Cormen", "978-7111407010", "机械工业出版社", "2013-01-01", 3, 128.0));
        
        refreshTable();
    }

    private void refreshTable() {
        // 清空表格
        tableModel.setRowCount(0);
        
        // 添加数据到表格
        for (Book book : books) {
            Object[] rowData = {
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getIsbn(),
                book.getPublisher(),
                book.getPublicationDate(),
                book.getStockQuantity(),
                book.getPrice()
            };
            tableModel.addRow(rowData);
        }
    }

    private void showAddBookDialog() {
        BookDialog dialog = new BookDialog((JFrame) SwingUtilities.getWindowAncestor(this), "添加图书", null);
        dialog.setVisible(true);
        
        if (dialog.isConfirmed()) {
            Book newBook = dialog.getBook();
            newBook.setId(generateNewId());
            books.add(newBook);
            refreshTable();
        }
    }

    private void editSelectedBook() {
        int selectedRow = bookTable.getSelectedRow();
        if (selectedRow >= 0) {
            int bookId = (Integer) tableModel.getValueAt(selectedRow, 0);
            Book bookToEdit = findBookById(bookId);
            
            if (bookToEdit != null) {
                BookDialog dialog = new BookDialog((JFrame) SwingUtilities.getWindowAncestor(this), "编辑图书", bookToEdit);
                dialog.setVisible(true);
                
                if (dialog.isConfirmed()) {
                    Book updatedBook = dialog.getBook();
                    // 更新书籍信息
                    bookToEdit.setTitle(updatedBook.getTitle());
                    bookToEdit.setAuthor(updatedBook.getAuthor());
                    bookToEdit.setIsbn(updatedBook.getIsbn());
                    bookToEdit.setPublisher(updatedBook.getPublisher());
                    bookToEdit.setPublicationDate(updatedBook.getPublicationDate());
                    bookToEdit.setStockQuantity(updatedBook.getStockQuantity());
                    bookToEdit.setPrice(updatedBook.getPrice());
                    
                    refreshTable();
                }
            }
        } else {
            JOptionPane.showMessageDialog(this, "请选择要编辑的图书！", "提示", JOptionPane.WARNING_MESSAGE);
        }
    }

    private void deleteSelectedBook() {
        int selectedRow = bookTable.getSelectedRow();
        if (selectedRow >= 0) {
            int result = JOptionPane.showConfirmDialog(this,
                "确定要删除选中的图书吗？",
                "确认删除",
                JOptionPane.YES_NO_OPTION);
            
            if (result == JOptionPane.YES_OPTION) {
                int bookId = (Integer) tableModel.getValueAt(selectedRow, 0);
                books.removeIf(book -> book.getId() == bookId);
                refreshTable();
            }
        } else {
            JOptionPane.showMessageDialog(this, "请选择要删除的图书！", "提示", JOptionPane.WARNING_MESSAGE);
        }
    }

    private void performSearch() {
        String searchTerm = searchField.getText().toLowerCase().trim();
        String filterType = (String) filterComboBox.getSelectedItem();
        
        if (searchTerm.isEmpty()) {
            refreshTable(); // 显示所有图书
            return;
        }
        
        // 清空表格
        tableModel.setRowCount(0);
        
        for (Book book : books) {
            boolean matches = false;
            
            switch (filterType) {
                case "书名":
                    matches = book.getTitle().toLowerCase().contains(searchTerm);
                    break;
                case "作者":
                    matches = book.getAuthor().toLowerCase().contains(searchTerm);
                    break;
                case "ISBN":
                    matches = book.getIsbn().toLowerCase().contains(searchTerm);
                    break;
                case "出版社":
                    matches = book.getPublisher().toLowerCase().contains(searchTerm);
                    break;
                case "全部":
                    matches = book.getTitle().toLowerCase().contains(searchTerm) ||
                             book.getAuthor().toLowerCase().contains(searchTerm) ||
                             book.getIsbn().toLowerCase().contains(searchTerm) ||
                             book.getPublisher().toLowerCase().contains(searchTerm);
                    break;
            }
            
            if (matches) {
                Object[] rowData = {
                    book.getId(),
                    book.getTitle(),
                    book.getAuthor(),
                    book.getIsbn(),
                    book.getPublisher(),
                    book.getPublicationDate(),
                    book.getStockQuantity(),
                    book.getPrice()
                };
                tableModel.addRow(rowData);
            }
        }
    }

    private int generateNewId() {
        int maxId = 0;
        for (Book book : books) {
            if (book.getId() > maxId) {
                maxId = book.getId();
            }
        }
        return maxId + 1;
    }

    private Book findBookById(int id) {
        for (Book book : books) {
            if (book.getId() == id) {
                return book;
            }
        }
        return null;
    }
}