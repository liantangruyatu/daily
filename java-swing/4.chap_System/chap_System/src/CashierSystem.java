import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.time.LocalDate;
import java.util.*;
import java.util.List;

public class CashierSystem {
    private JFrame mainFrame;
    private JPanel productPanel;
    private JPanel cartPanel;
    private JPanel paymentPanel;
    private JPanel operationPanel;
    
    private JList<Product> productList;
    private DefaultListModel<Product> productListModel;
    private JList<CartItem> cartList;
    private DefaultListModel<CartItem> cartListModel;
    
    private JTextField barcodeField;
    private JTextField quantityField;
    private JLabel totalLabel;
    private JLabel statusLabel;
    
    private List<Product> products;
    private List<CartItem> cart;
    private List<CartItem> suspendedOrders; // 挂单列表
    
    public CashierSystem() {
        initializeData();
        initializeGUI();
    }
    
    private void initializeData() {
        products = new ArrayList<>();
        cart = new ArrayList<>();
        suspendedOrders = new ArrayList<>();
        
        // 初始化一些示例商品
        products.add(new Product("1234567890123", "可口可乐", "饮料", 3.5, 100));
        products.add(new Product("1234567890124", "薯片", "食品", 8.5, 50));
        products.add(new Product("1234567890125", "洗发水", "日用品", 25.0, 30));
        products.add(new Product("1234567890126", "苹果", "生鲜", 6.8, 200));
        products.add(new Product("1234567890127", "牛奶", "饮料", 12.8, 80));
    }
    
    private void initializeGUI() {
        mainFrame = new JFrame("收银系统");
        mainFrame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        mainFrame.setLayout(new BorderLayout());
        
        // 创建产品面板
        createProductPanel();
        
        // 创建购物车面板
        createCartPanel();
        
        // 创建支付面板
        createPaymentPanel();
        
        // 创建操作面板
        createOperationPanel();
        
        // 组合面板
        JSplitPane leftSplit = new JSplitPane(JSplitPane.VERTICAL_SPLIT, productPanel, cartPanel);
        leftSplit.setDividerLocation(300);
        
        JSplitPane mainSplit = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT, leftSplit, rightPanel());
        mainSplit.setDividerLocation(600);
        
        mainFrame.add(mainSplit, BorderLayout.CENTER);
        mainFrame.add(operationPanel, BorderLayout.SOUTH);
        mainFrame.add(statusLabel, BorderLayout.NORTH);
        
        mainFrame.setSize(1200, 800);
        mainFrame.setLocationRelativeTo(null);
    }
    
    private JPanel rightPanel() {
        JPanel rightPanel = new JPanel(new BorderLayout());
        rightPanel.add(paymentPanel, BorderLayout.CENTER);
        return rightPanel;
    }
    
    private void createProductPanel() {
        productPanel = new JPanel(new BorderLayout());
        productPanel.setBorder(BorderFactory.createTitledBorder("商品列表"));
        
        // 产品列表
        productListModel = new DefaultListModel<>();
        productList = new JList<>(productListModel);
        productList.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        
        // 更新产品列表显示
        updateProductListDisplay();
        
        JScrollPane productScrollPane = new JScrollPane(productList);
        productPanel.add(productScrollPane, BorderLayout.CENTER);
        
        // 搜索和添加商品面板
        JPanel inputPanel = new JPanel(new FlowLayout());
        
        JLabel barcodeLabel = new JLabel("条码:");
        barcodeField = new JTextField(15);
        JLabel quantityLabel = new JLabel("数量:");
        quantityField = new JTextField("1", 5);
        JButton addButton = new JButton("添加到购物车");
        JButton manualInputButton = new JButton("手动输入");
        
        inputPanel.add(barcodeLabel);
        inputPanel.add(barcodeField);
        inputPanel.add(quantityLabel);
        inputPanel.add(quantityField);
        inputPanel.add(addButton);
        inputPanel.add(manualInputButton);
        
        productPanel.add(inputPanel, BorderLayout.SOUTH);
        
        // 添加事件监听器
        addButton.addActionListener(e -> addProductToCart());
        manualInputButton.addActionListener(e -> showManualInputDialog());
        barcodeField.addActionListener(e -> addProductToCart());
    }
    
    private void createCartPanel() {
        cartPanel = new JPanel(new BorderLayout());
        cartPanel.setBorder(BorderFactory.createTitledBorder("购物车"));
        
        cartListModel = new DefaultListModel<>();
        cartList = new JList<>(cartListModel);
        cartList.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        
        JScrollPane cartScrollPane = new JScrollPane(cartList);
        cartPanel.add(cartScrollPane, BorderLayout.CENTER);
        
        // 购物车操作按钮
        JPanel cartButtonPanel = new JPanel(new FlowLayout());
        
        JButton removeButton = new JButton("删除选中商品");
        JButton modifyButton = new JButton("修改数量");
        JButton clearButton = new JButton("清空购物车");
        
        removeButton.addActionListener(e -> removeSelectedItem());
        modifyButton.addActionListener(e -> modifyItemQuantity());
        clearButton.addActionListener(e -> clearCart());
        
        cartButtonPanel.add(removeButton);
        cartButtonPanel.add(modifyButton);
        cartButtonPanel.add(clearButton);
        
        cartPanel.add(cartButtonPanel, BorderLayout.SOUTH);
        
        // 总价标签
        totalLabel = new JLabel("总计: ¥0.00", SwingConstants.RIGHT);
        totalLabel.setFont(new Font("微软雅黑", Font.BOLD, 16));
        totalLabel.setBorder(BorderFactory.createEmptyBorder(5, 5, 5, 5));
        cartPanel.add(totalLabel, BorderLayout.NORTH);
    }
    
    private void createPaymentPanel() {
        paymentPanel = new JPanel(new BorderLayout());
        paymentPanel.setBorder(BorderFactory.createTitledBorder("支付"));
        
        // 支付方式选择
        JPanel paymentMethodPanel = new JPanel(new GridLayout(2, 2, 5, 5));
        
        ButtonGroup paymentGroup = new ButtonGroup();
        JRadioButton cashButton = new JRadioButton("现金");
        JRadioButton wechatButton = new JRadioButton("微信");
        JRadioButton alipayButton = new JRadioButton("支付宝");
        JRadioButton cardButton = new JRadioButton("银行卡");
        
        paymentGroup.add(cashButton);
        paymentGroup.add(wechatButton);
        paymentGroup.add(alipayButton);
        paymentGroup.add(cardButton);
        
        cashButton.setSelected(true); // 默认选择现金
        
        paymentMethodPanel.add(cashButton);
        paymentMethodPanel.add(wechatButton);
        paymentMethodPanel.add(alipayButton);
        paymentMethodPanel.add(cardButton);
        
        paymentPanel.add(paymentMethodPanel, BorderLayout.NORTH);
        
        // 支付按钮
        JPanel paymentButtonPanel = new JPanel(new FlowLayout());
        
        JButton payButton = new JButton("支付 (F1)");
        JButton suspendButton = new JButton("挂单 (F2)");
        JButton retrieveButton = new JButton("取单 (F3)");
        
        payButton.addActionListener(e -> processPayment());
        suspendButton.addActionListener(e -> suspendOrder());
        retrieveButton.addActionListener(e -> retrieveSuspendedOrder());
        
        paymentButtonPanel.add(payButton);
        paymentButtonPanel.add(suspendButton);
        paymentButtonPanel.add(retrieveButton);
        
        paymentPanel.add(paymentButtonPanel, BorderLayout.SOUTH);
        
        // 现金支付输入框（仅在选择现金支付时显示）
        JPanel cashPanel = new JPanel(new FlowLayout());
        JLabel cashLabel = new JLabel("实收金额:");
        JTextField cashField = new JTextField("0.00", 10);
        JButton confirmCashButton = new JButton("确认支付");
        
        cashPanel.add(cashLabel);
        cashPanel.add(cashField);
        cashPanel.add(confirmCashButton);
        
        paymentPanel.add(cashPanel, BorderLayout.CENTER);
        
        // 为现金支付按钮添加事件
        confirmCashButton.addActionListener(e -> processCashPayment(cashField));
    }
    
    private void createOperationPanel() {
        operationPanel = new JPanel(new FlowLayout());
        operationPanel.setBorder(BorderFactory.createLoweredBevelBorder());
        
        statusLabel = new JLabel("就绪");
        operationPanel.add(statusLabel);
    }
    
    private void updateProductListDisplay() {
        productListModel.clear();
        for (Product product : products) {
            productListModel.addElement(product);
        }
    }
    
    private void addProductToCart() {
        String barcode = barcodeField.getText().trim();
        if (barcode.isEmpty()) {
            JOptionPane.showMessageDialog(mainFrame, "请输入商品条码", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        try {
            int quantity = Integer.parseInt(quantityField.getText().trim());
            if (quantity <= 0) {
                JOptionPane.showMessageDialog(mainFrame, "数量必须大于0", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }
            
            Product product = findProductByBarcode(barcode);
            if (product == null) {
                JOptionPane.showMessageDialog(mainFrame, "未找到商品: " + barcode, "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }
            
            if (product.getStock() < quantity) {
                JOptionPane.showMessageDialog(mainFrame, "库存不足！当前库存: " + product.getStock(), "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }
            
            // 检查购物车中是否已存在该商品
            boolean found = false;
            for (CartItem item : cart) {
                if (item.getProduct().getBarcode().equals(barcode)) {
                    item.setQuantity(item.getQuantity() + quantity);
                    found = true;
                    break;
                }
            }
            
            if (!found) {
                cart.add(new CartItem(product, quantity));
            }
            
            // 更新库存
            product.setStock(product.getStock() - quantity);
            
            updateCartDisplay();
            updateTotal();
            barcodeField.setText("");
            quantityField.setText("1");
            barcodeField.requestFocus();
            statusLabel.setText("已添加商品到购物车: " + product.getName() + " x" + quantity);
            
        } catch (NumberFormatException e) {
            JOptionPane.showMessageDialog(mainFrame, "请输入有效的数量", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void showManualInputDialog() {
        JPanel panel = new JPanel(new GridLayout(5, 2, 5, 5));
        
        JTextField barcodeField = new JTextField(15);
        JTextField nameField = new JTextField(15);
        JTextField priceField = new JTextField(15);
        JTextField stockField = new JTextField(15);
        String[] categories = {"食品", "日用品", "饮料", "生鲜"};
        JComboBox<String> categoryCombo = new JComboBox<>(categories);
        
        panel.add(new JLabel("条码:"));
        panel.add(barcodeField);
        panel.add(new JLabel("名称:"));
        panel.add(nameField);
        panel.add(new JLabel("分类:"));
        panel.add(categoryCombo);
        panel.add(new JLabel("价格:"));
        panel.add(priceField);
        panel.add(new JLabel("库存:"));
        panel.add(stockField);
        
        int result = JOptionPane.showConfirmDialog(mainFrame, panel, "手动输入商品", 
                JOptionPane.OK_CANCEL_OPTION, JOptionPane.PLAIN_MESSAGE);
        
        if (result == JOptionPane.OK_OPTION) {
            try {
                String barcode = barcodeField.getText().trim();
                String name = nameField.getText().trim();
                String category = (String) categoryCombo.getSelectedItem();
                double price = Double.parseDouble(priceField.getText().trim());
                int stock = Integer.parseInt(stockField.getText().trim());
                
                if (barcode.isEmpty() || name.isEmpty()) {
                    JOptionPane.showMessageDialog(mainFrame, "条码和名称不能为空", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                // 检查是否已存在该条码的商品
                if (findProductByBarcode(barcode) != null) {
                    JOptionPane.showMessageDialog(mainFrame, "该条码商品已存在", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                Product newProduct = new Product(barcode, name, category, price, stock);
                products.add(newProduct);
                updateProductListDisplay();
                
                statusLabel.setText("已手动添加商品: " + name);
                
            } catch (NumberFormatException e) {
                JOptionPane.showMessageDialog(mainFrame, "请输入有效的价格和库存", "错误", JOptionPane.ERROR_MESSAGE);
            }
        }
    }
    
    private Product findProductByBarcode(String barcode) {
        for (Product product : products) {
            if (product.getBarcode().equals(barcode)) {
                return product;
            }
        }
        return null;
    }
    
    private void updateCartDisplay() {
        cartListModel.clear();
        for (CartItem item : cart) {
            cartListModel.addElement(item);
        }
    }
    
    private void updateTotal() {
        double total = 0;
        for (CartItem item : cart) {
            total += item.getTotalPrice();
        }
        totalLabel.setText(String.format("总计: ¥%.2f", total));
    }
    
    private void removeSelectedItem() {
        int selectedIndex = cartList.getSelectedIndex();
        if (selectedIndex == -1) {
            JOptionPane.showMessageDialog(mainFrame, "请选择要删除的商品", "提示", JOptionPane.INFORMATION_MESSAGE);
            return;
        }
        
        CartItem item = cart.get(selectedIndex);
        int quantity = item.getQuantity();
        
        // 恢复库存
        Product product = item.getProduct();
        product.setStock(product.getStock() + quantity);
        
        cart.remove(selectedIndex);
        updateCartDisplay();
        updateTotal();
        statusLabel.setText("已从购物车移除: " + item.getProduct().getName());
    }
    
    private void modifyItemQuantity() {
        int selectedIndex = cartList.getSelectedIndex();
        if (selectedIndex == -1) {
            JOptionPane.showMessageDialog(mainFrame, "请选择要修改数量的商品", "提示", JOptionPane.INFORMATION_MESSAGE);
            return;
        }
        
        CartItem item = cart.get(selectedIndex);
        String input = JOptionPane.showInputDialog(mainFrame, 
                "请输入新的数量:", "修改数量", JOptionPane.QUESTION_MESSAGE);
        
        if (input != null) {
            try {
                int newQuantity = Integer.parseInt(input.trim());
                if (newQuantity <= 0) {
                    JOptionPane.showMessageDialog(mainFrame, "数量必须大于0", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                Product product = item.getProduct();
                int currentQuantity = item.getQuantity();
                
                // 检查库存是否足够
                if (newQuantity > (product.getStock() + currentQuantity)) {
                    JOptionPane.showMessageDialog(mainFrame, 
                            "库存不足！当前库存: " + (product.getStock() + currentQuantity), 
                            "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                // 调整库存
                int quantityDiff = newQuantity - currentQuantity;
                product.setStock(product.getStock() - quantityDiff);
                
                item.setQuantity(newQuantity);
                updateCartDisplay();
                updateTotal();
                statusLabel.setText("已修改商品数量: " + product.getName() + " -> " + newQuantity);
                
            } catch (NumberFormatException e) {
                JOptionPane.showMessageDialog(mainFrame, "请输入有效的数量", "错误", JOptionPane.ERROR_MESSAGE);
            }
        }
    }
    
    private void clearCart() {
        // 恢复所有商品的库存
        for (CartItem item : cart) {
            Product product = item.getProduct();
            product.setStock(product.getStock() + item.getQuantity());
        }
        
        cart.clear();
        updateCartDisplay();
        updateTotal();
        statusLabel.setText("购物车已清空");
    }
    
    private void processPayment() {
        if (cart.isEmpty()) {
            JOptionPane.showMessageDialog(mainFrame, "购物车为空，无法支付", "提示", JOptionPane.INFORMATION_MESSAGE);
            return;
        }
        
        // 简单的支付处理（实际应用中需要更复杂的逻辑）
        double total = 0;
        for (CartItem item : cart) {
            total += item.getTotalPrice();
        }
        
        int result = JOptionPane.showConfirmDialog(mainFrame, 
                String.format("确认支付 ¥%.2f 吗？", total), 
                "确认支付", 
                JOptionPane.YES_NO_OPTION);
        
        if (result == JOptionPane.YES_OPTION) {
            JOptionPane.showMessageDialog(mainFrame, 
                    String.format("支付成功！\n总计: ¥%.2f", total), 
                    "支付成功", 
                    JOptionPane.INFORMATION_MESSAGE);
            
            // 清空购物车
            cart.clear();
            updateCartDisplay();
            updateTotal();
            statusLabel.setText("支付完成");
        }
    }
    
    private void processCashPayment(JTextField cashField) {
        if (cart.isEmpty()) {
            JOptionPane.showMessageDialog(mainFrame, "购物车为空，无法支付", "提示", JOptionPane.INFORMATION_MESSAGE);
            return;
        }
        
        try {
            double total = 0;
            for (CartItem item : cart) {
                total += item.getTotalPrice();
            }
            
            double cashTendered = Double.parseDouble(cashField.getText().trim());
            if (cashTendered < total) {
                JOptionPane.showMessageDialog(mainFrame, 
                        String.format("实收金额不足！需要: ¥%.2f，实收: ¥%.2f", total, cashTendered), 
                        "错误", 
                        JOptionPane.ERROR_MESSAGE);
                return;
            }
            
            double change = cashTendered - total;
            int result = JOptionPane.showConfirmDialog(mainFrame, 
                    String.format("实收: ¥%.2f\n找零: ¥%.2f\n确认支付吗？", cashTendered, change), 
                    "确认现金支付", 
                    JOptionPane.YES_NO_OPTION);
            
            if (result == JOptionPane.YES_OPTION) {
                JOptionPane.showMessageDialog(mainFrame, 
                        String.format("支付成功！\n总计: ¥%.2f\n实收: ¥%.2f\n找零: ¥%.2f", 
                                total, cashTendered, change), 
                        "支付成功", 
                        JOptionPane.INFORMATION_MESSAGE);
                
                // 清空购物车
                cart.clear();
                updateCartDisplay();
                updateTotal();
                cashField.setText("0.00");
                statusLabel.setText("现金支付完成，找零: ¥" + String.format("%.2f", change));
            }
            
        } catch (NumberFormatException e) {
            JOptionPane.showMessageDialog(mainFrame, "请输入有效的实收金额", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void suspendOrder() {
        if (cart.isEmpty()) {
            JOptionPane.showMessageDialog(mainFrame, "没有订单需要挂单", "提示", JOptionPane.INFORMATION_MESSAGE);
            return;
        }
        
        // 将当前购物车复制到挂单列表
        List<CartItem> suspendedCart = new ArrayList<>();
        for (CartItem item : cart) {
            // 复制购物车项目以避免引用问题
            suspendedCart.add(new CartItem(item.getProduct(), item.getQuantity()));
        }
        
        suspendedOrders.add(new CartItem(null, 0)); // 使用一个特殊标记来表示挂单的开始
        suspendedOrders.addAll(suspendedCart);
        
        // 清空当前购物车
        cart.clear();
        updateCartDisplay();
        updateTotal();
        statusLabel.setText("订单已挂单");
        
        JOptionPane.showMessageDialog(mainFrame, "订单已成功挂单", "挂单", JOptionPane.INFORMATION_MESSAGE);
    }
    
    private void retrieveSuspendedOrder() {
        if (suspendedOrders.isEmpty()) {
            JOptionPane.showMessageDialog(mainFrame, "没有挂单", "提示", JOptionPane.INFORMATION_MESSAGE);
            return;
        }
        
        // 获取最后一个挂单（最近的挂单）
        List<CartItem> retrievedCart = new ArrayList<>();
        for (int i = suspendedOrders.size() - 1; i >= 0; i--) {
            CartItem item = suspendedOrders.get(i);
            if (item.getProduct() == null && item.getQuantity() == 0) {
                // 找到挂单标记，取出该标记之后的所有商品
                for (int j = i + 1; j < suspendedOrders.size(); j++) {
                    retrievedCart.add(suspendedOrders.remove(j));
                }
                // 移除挂单标记
                suspendedOrders.remove(i);
                break;
            }
        }
        
        // 将取单的商品添加到当前购物车
        cart.addAll(retrievedCart);
        
        updateCartDisplay();
        updateTotal();
        statusLabel.setText("订单已取单");
        
        JOptionPane.showMessageDialog(mainFrame, "订单已成功取单", "取单", JOptionPane.INFORMATION_MESSAGE);
    }
    
    public void start() {
        mainFrame.setVisible(true);
    }
}