package nuc.ss.chap08.frame;

import nuc.ss.chap08.manager.ThemeManager;
import nuc.ss.chap08.pojo.CartItem;
import nuc.ss.chap08.pojo.ShoppingCart;


import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class ShoppingCartFrame extends JFrame {
    private JTable cartTable;
    private DefaultTableModel tableModel;
    private JLabel totalLabel;
    private JLabel discountLabel;
    private JButton removeButton;
    private JButton clearButton;
    private JButton checkoutButton;
    private JButton lotteryButton;
    private ShoppingCart cart;

    public ShoppingCartFrame() {
        cart = ShoppingCart.getInstance();
        setTitle("电商购物平台 - 购物车");
        setSize(900, 600);
        setLocation(200, 100);
        init();
        refreshCart();
        applyTheme();
        setVisible(true);
    }

    private void init() {
        setLayout(new BorderLayout(15, 15));

        ((JPanel)getContentPane()).setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel topPanel = new JPanel();
        topPanel.setLayout(new FlowLayout(FlowLayout.LEFT));
        topPanel.setBackground(new Color(52, 152, 219));
        JLabel titleLabel = new JLabel("🛍️ 我的购物车");
        titleLabel.setFont(new Font("微软雅黑", Font.BOLD, 22));
        titleLabel.setForeground(Color.WHITE);
        topPanel.add(titleLabel);
        add(topPanel, BorderLayout.NORTH);

        String[] columnNames = {"书籍编号", "书名", "作者", "单价", "数量", "小计"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return column == 4;
            }
        };
        cartTable = new JTable(tableModel);
        cartTable.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        cartTable.setRowHeight(40);
        cartTable.getTableHeader().setFont(new Font("微软雅黑", Font.BOLD, 14));
        cartTable.getTableHeader().setBackground(new Color(52, 152, 219));
        cartTable.getTableHeader().setForeground(Color.WHITE);

        JScrollPane scrollPane = new JScrollPane(cartTable);
        add(scrollPane, BorderLayout.CENTER);

        JPanel bottomPanel = new JPanel();
        bottomPanel.setLayout(new GridLayout(4, 1, 8, 8));

        discountLabel = new JLabel("当前折扣: 无折扣");
        discountLabel.setFont(new Font("微软雅黑", Font.PLAIN, 15));
        discountLabel.setForeground(new Color(230, 126, 34));
        bottomPanel.add(discountLabel);

        totalLabel = new JLabel("总价: ¥0.00");
        totalLabel.setFont(new Font("微软雅黑", Font.BOLD, 18));
        totalLabel.setForeground(Color.RED);
        bottomPanel.add(totalLabel);

        JPanel buttonPanel1 = new JPanel(new GridLayout(1, 2, 10, 5));
        removeButton = new JButton("❌ 删除选中");
        removeButton.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        clearButton = new JButton("🗑️ 清空购物车");
        clearButton.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        buttonPanel1.add(removeButton);
        buttonPanel1.add(clearButton);
        bottomPanel.add(buttonPanel1);

        JPanel buttonPanel2 = new JPanel(new GridLayout(1, 2, 10, 5));
        lotteryButton = new JButton("🎁 参与抽奖");
        lotteryButton.setFont(new Font("微软雅黑", Font.BOLD, 13));
        lotteryButton.setBackground(new Color(231, 76, 60));
        lotteryButton.setForeground(Color.WHITE);

        checkoutButton = new JButton("💳 立即结算");
        checkoutButton.setFont(new Font("微软雅黑", Font.BOLD, 13));
        checkoutButton.setBackground(new Color(46, 204, 113));
        checkoutButton.setForeground(Color.WHITE);

        buttonPanel2.add(lotteryButton);
        buttonPanel2.add(checkoutButton);
        bottomPanel.add(buttonPanel2);

        add(bottomPanel, BorderLayout.SOUTH);

        removeButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                int selectedRow = cartTable.getSelectedRow();
                if (selectedRow >= 0) {
                    cart.removeItem(selectedRow);
                    refreshCart();
                    JOptionPane.showMessageDialog(ShoppingCartFrame.this, "已删除该商品！");
                } else {
                    JOptionPane.showMessageDialog(ShoppingCartFrame.this, "请先选择要删除的商品！");
                }
            }
        });

        clearButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                int confirm = JOptionPane.showConfirmDialog(ShoppingCartFrame.this,
                        "确定要清空购物车吗？", "确认", JOptionPane.YES_NO_OPTION);
                if (confirm == JOptionPane.YES_OPTION) {
                    cart.clear();
                    refreshCart();
                    JOptionPane.showMessageDialog(ShoppingCartFrame.this, "购物车已清空！");
                }
            }
        });

        lotteryButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                new LotteryFrame(ShoppingCartFrame.this);
            }
        });

        checkoutButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                if (cart.getItemCount() == 0) {
                    JOptionPane.showMessageDialog(ShoppingCartFrame.this, "购物车为空，无法结算！");
                } else {
                    float total = cart.getTotalPrice();
                    String message = String.format("✅ 结算成功！\n\n总价: ¥%.2f\n\n感谢您的购买！", total);
                    JOptionPane.showMessageDialog(ShoppingCartFrame.this, message);
                    cart.clear();
                    cart.setDiscount(1.0f);
                    refreshCart();
                }
            }
        });
    }

    public void refreshCart() {
        tableModel.setRowCount(0);
        for (CartItem item : cart.getItems()) {
            Object[] row = {
                    item.getBook().getId(),
                    item.getBook().getName(),
                    item.getBook().getAuthor(),
                    String.format("¥%.2f", item.getBook().getPrice()),
                    item.getQuantity(),
                    String.format("¥%.2f", item.getSubtotal())
            };
            tableModel.addRow(row);
        }
        totalLabel.setText(String.format("总价: ¥%.2f", cart.getTotalPrice()));

        float discount = cart.getDiscount();
        if (discount < 1.0f) {
            int discountPercent = (int)((1 - discount) * 10);
            discountLabel.setText(String.format("🎉 当前折扣: %d折优惠 (已优惠 ¥%.2f)",
                    10 - discountPercent,
                    (getTotalBeforeDiscount() - cart.getTotalPrice())));
        } else {
            discountLabel.setText("当前折扣: 无折扣");
        }
    }

    private float getTotalBeforeDiscount() {
        float total = 0;
        for (CartItem item : cart.getItems()) {
            total += item.getSubtotal();
        }
        return total;
    }

    private void applyTheme() {
        ThemeManager.Theme theme = ThemeManager.getInstance().getCurrentTheme();
        getContentPane().setBackground(theme.getBackgroundColor());
    }
}