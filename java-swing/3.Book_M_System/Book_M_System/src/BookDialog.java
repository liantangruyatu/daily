import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class BookDialog extends JDialog {
    private JTextField idField;
    private JTextField titleField;
    private JTextField authorField;
    private JTextField isbnField;
    private JTextField publisherField;
    private JTextField publicationDateField;
    private JTextField stockQuantityField;
    private JTextField priceField;
    private JButton okButton;
    private JButton cancelButton;
    private boolean confirmed = false;
    private Book book;
    private String dialogTitle;

    public BookDialog(JFrame parent, String title, Book book) {
        super(parent, title, true); // 模态对话框
        this.dialogTitle = title;
        this.book = book;
        initializeComponents();
        setupLayout();
        setupEventHandlers();
        populateFields();
        setSize(400, 350);
        setLocationRelativeTo(parent);
    }

    private void initializeComponents() {
        idField = new JTextField(10);
        titleField = new JTextField(20);
        authorField = new JTextField(20);
        isbnField = new JTextField(20);
        publisherField = new JTextField(20);
        publicationDateField = new JTextField(10);
        stockQuantityField = new JTextField(10);
        priceField = new JTextField(10);
        
        okButton = new JButton("确定");
        cancelButton = new JButton("取消");
    }

    private void setupLayout() {
        setLayout(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);

        // ID (只读，编辑时显示)
        gbc.gridx = 0; gbc.gridy = 0;
        gbc.anchor = GridBagConstraints.EAST;
        add(new JLabel("ID:"), gbc);
        
        gbc.gridx = 1; gbc.gridy = 0;
        gbc.anchor = GridBagConstraints.WEST;
        add(idField, gbc);
        idField.setEditable(false);

        // 书名
        gbc.gridx = 0; gbc.gridy = 1;
        gbc.anchor = GridBagConstraints.EAST;
        add(new JLabel("书名*:"), gbc);
        
        gbc.gridx = 1; gbc.gridy = 1;
        gbc.anchor = GridBagConstraints.WEST;
        add(titleField, gbc);

        // 作者
        gbc.gridx = 0; gbc.gridy = 2;
        gbc.anchor = GridBagConstraints.EAST;
        add(new JLabel("作者*:"), gbc);
        
        gbc.gridx = 1; gbc.gridy = 2;
        gbc.anchor = GridBagConstraints.WEST;
        add(authorField, gbc);

        // ISBN
        gbc.gridx = 0; gbc.gridy = 3;
        gbc.anchor = GridBagConstraints.EAST;
        add(new JLabel("ISBN:"), gbc);
        
        gbc.gridx = 1; gbc.gridy = 3;
        gbc.anchor = GridBagConstraints.WEST;
        add(isbnField, gbc);

        // 出版社
        gbc.gridx = 0; gbc.gridy = 4;
        gbc.anchor = GridBagConstraints.EAST;
        add(new JLabel("出版社:"), gbc);
        
        gbc.gridx = 1; gbc.gridy = 4;
        gbc.anchor = GridBagConstraints.WEST;
        add(publisherField, gbc);

        // 出版日期
        gbc.gridx = 0; gbc.gridy = 5;
        gbc.anchor = GridBagConstraints.EAST;
        add(new JLabel("出版日期:"), gbc);
        
        gbc.gridx = 1; gbc.gridy = 5;
        gbc.anchor = GridBagConstraints.WEST;
        add(publicationDateField, gbc);

        // 库存数量
        gbc.gridx = 0; gbc.gridy = 6;
        gbc.anchor = GridBagConstraints.EAST;
        add(new JLabel("库存数量:"), gbc);
        
        gbc.gridx = 1; gbc.gridy = 6;
        gbc.anchor = GridBagConstraints.WEST;
        add(stockQuantityField, gbc);

        // 价格
        gbc.gridx = 0; gbc.gridy = 7;
        gbc.anchor = GridBagConstraints.EAST;
        add(new JLabel("价格:"), gbc);
        
        gbc.gridx = 1; gbc.gridy = 7;
        gbc.anchor = GridBagConstraints.WEST;
        add(priceField, gbc);

        // 按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        buttonPanel.add(okButton);
        buttonPanel.add(cancelButton);
        
        gbc.gridx = 0; gbc.gridy = 8; gbc.gridwidth = 2;
        gbc.anchor = GridBagConstraints.CENTER;
        add(buttonPanel, gbc);
    }

    private void setupEventHandlers() {
        okButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                if (validateInput()) {
                    saveBook();
                    confirmed = true;
                    dispose();
                }
            }
        });

        cancelButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                confirmed = false;
                dispose();
            }
        });

        // 回车键确认
        ActionListener enterAction = e -> {
            if (validateInput()) {
                saveBook();
                confirmed = true;
                dispose();
            }
        };
        titleField.addActionListener(enterAction);
        authorField.addActionListener(enterAction);
    }

    private void populateFields() {
        if (book != null) {
            idField.setText(String.valueOf(book.getId()));
            titleField.setText(book.getTitle());
            authorField.setText(book.getAuthor());
            isbnField.setText(book.getIsbn());
            publisherField.setText(book.getPublisher());
            publicationDateField.setText(book.getPublicationDate());
            stockQuantityField.setText(String.valueOf(book.getStockQuantity()));
            priceField.setText(String.valueOf(book.getPrice()));
        } else {
            // 添加新图书时，ID字段隐藏或清空
            idField.setText("");
        }
    }

    private boolean validateInput() {
        if (titleField.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, "书名不能为空！", "输入错误", JOptionPane.ERROR_MESSAGE);
            titleField.requestFocus();
            return false;
        }

        if (authorField.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, "作者不能为空！", "输入错误", JOptionPane.ERROR_MESSAGE);
            authorField.requestFocus();
            return false;
        }

        // 验证库存数量
        if (!stockQuantityField.getText().trim().isEmpty()) {
            try {
                int quantity = Integer.parseInt(stockQuantityField.getText().trim());
                if (quantity < 0) {
                    JOptionPane.showMessageDialog(this, "库存数量不能为负数！", "输入错误", JOptionPane.ERROR_MESSAGE);
                    stockQuantityField.requestFocus();
                    return false;
                }
            } catch (NumberFormatException e) {
                JOptionPane.showMessageDialog(this, "库存数量必须是数字！", "输入错误", JOptionPane.ERROR_MESSAGE);
                stockQuantityField.requestFocus();
                return false;
            }
        }

        // 验证价格
        if (!priceField.getText().trim().isEmpty()) {
            try {
                double price = Double.parseDouble(priceField.getText().trim());
                if (price < 0) {
                    JOptionPane.showMessageDialog(this, "价格不能为负数！", "输入错误", JOptionPane.ERROR_MESSAGE);
                    priceField.requestFocus();
                    return false;
                }
            } catch (NumberFormatException e) {
                JOptionPane.showMessageDialog(this, "价格必须是数字！", "输入错误", JOptionPane.ERROR_MESSAGE);
                priceField.requestFocus();
                return false;
            }
        }

        return true;
    }

    private void saveBook() {
        if (book == null) {
            book = new Book();
        }
        
        book.setTitle(titleField.getText().trim());
        book.setAuthor(authorField.getText().trim());
        book.setIsbn(isbnField.getText().trim());
        book.setPublisher(publisherField.getText().trim());
        book.setPublicationDate(publicationDateField.getText().trim());
        
        if (!stockQuantityField.getText().trim().isEmpty()) {
            book.setStockQuantity(Integer.parseInt(stockQuantityField.getText().trim()));
        } else {
            book.setStockQuantity(0);
        }
        
        if (!priceField.getText().trim().isEmpty()) {
            book.setPrice(Double.parseDouble(priceField.getText().trim()));
        } else {
            book.setPrice(0.0);
        }
    }

    public boolean isConfirmed() {
        return confirmed;
    }

    public Book getBook() {
        return book;
    }
}