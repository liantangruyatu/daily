package nuc.ss.chap08.frame;

import nuc.ss.chap08.Books.Book;
import nuc.ss.chap08.Books.BookDataSet;
import nuc.ss.chap08.manager.ThemeManager;
import nuc.ss.chap08.pojo.User;
import nuc.ss.chap08.pojo.ShoppingCart;


import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class QueryBookFrame extends JFrame{

    JLabel l_name,l_category;
    JTextField t_name;
    JButton b_query, b_cart, b_addToCart, b_lottery, b_comment, b_theme;
    JTable table_book;
    JComboBox<String> c_category;
    User u = new User("u0001","张三","12345","管理员",'女',"太原");

    public QueryBookFrame() {
        this.setTitle("电商购物平台——商品查询页面");
        this.setSize(900, 600);
        this.setLocation(200, 100);
        init();
        this.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        this.setVisible(true);
        this.setResizable(false);
        applyTheme();
    }

    public void init() {
        this.setLayout(null);
        JLabel l1 = new JLabel("您好 " + u.getName(),JLabel.LEFT );
        l1.setBounds(10, 10, 150, 25);
        l1.setFont(new Font("微软雅黑", Font.BOLD, 14));

        JLabel l2 = new JLabel("来自 " + u.getCity(),JLabel.RIGHT);
        l2.setBounds(720, 10, 150, 25);
        l2.setFont(new Font("微软雅黑", Font.PLAIN, 12));
        add(l1);
        add(l2);

        l_name = new JLabel("书名：", JLabel.LEFT);
        l_name.setFont(new Font("微软雅黑", Font.PLAIN, 12));
        t_name = new JTextField();

        l_category = new JLabel("类别：", JLabel.RIGHT);
        l_category.setFont(new Font("微软雅黑", Font.PLAIN, 12));
        c_category = new JComboBox<String>();
        c_category.addItem("请选择");
        c_category.addItem("小说类");
        c_category.addItem("散文类");
        c_category.addItem("工具类");

        b_query = new JButton("查询");
        b_query.setFont(new Font("微软雅黑", Font.PLAIN, 12));
        b_query.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                String name = t_name.getText();
                String category = (String) c_category.getSelectedItem();
                if (name.equals("") && category.equals("请选择")) {


                }



            }
        });

        b_addToCart = new JButton("🛒 加入购物车");
        b_addToCart.setFont(new Font("微软雅黑", Font.PLAIN, 12));
        b_addToCart.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                int selectedRow = table_book.getSelectedRow();
                if (selectedRow >= 0) {
                    String quantity = JOptionPane.showInputDialog(QueryBookFrame.this,
                            "请输入购买数量:", "1");
                    if (quantity != null && !quantity.trim().isEmpty()) {
                        try {
                            int qty = Integer.parseInt(quantity.trim());
                            if (qty > 0) {
                                Book[] books = BookDataSet.getBooks();
                                Book selectedBook = books[selectedRow];
                                ShoppingCart.getInstance().addItem(selectedBook, qty);
                                JOptionPane.showMessageDialog(QueryBookFrame.this,
                                        "《" + selectedBook.getName() + "》已加入购物车！");
                            } else {
                                JOptionPane.showMessageDialog(QueryBookFrame.this,
                                        "数量必须大于0！");
                            }
                        } catch (NumberFormatException ex) {
                            JOptionPane.showMessageDialog(QueryBookFrame.this,
                                    "请输入有效的数字！");
                        }
                    }
                } else {
                    JOptionPane.showMessageDialog(QueryBookFrame.this,
                            "请先选择要购买的书籍！");
                }
            }
        });

        b_cart = new JButton("🛍️ 购物车");
        b_cart.setFont(new Font("微软雅黑", Font.BOLD, 12));
        b_cart.setBackground(new Color(46, 204, 113));
        b_cart.setForeground(Color.WHITE);
        b_cart.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                new ShoppingCartFrame();
            }
        });

        b_lottery = new JButton("🎁 抽奖");
        b_lottery.setFont(new Font("微软雅黑", Font.BOLD, 12));
        b_lottery.setBackground(new Color(231, 76, 60));
        b_lottery.setForeground(Color.WHITE);
        b_lottery.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                new LotteryFrame(null);
            }
        });

        b_comment = new JButton("💬 评论");
        b_comment.setFont(new Font("微软雅黑", Font.PLAIN, 12));
        b_comment.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                int selectedRow = table_book.getSelectedRow();
                if (selectedRow >= 0) {
                    Book[] books = BookDataSet.getBooks();
                    Book selectedBook = books[selectedRow];
                    new CommentFrame(QueryBookFrame.this, selectedBook, u.getName());
                } else {
                    JOptionPane.showMessageDialog(QueryBookFrame.this,
                            "请先选择要评论的书籍！");
                }
            }
        });

        b_theme = new JButton("🎨 主题");
        b_theme.setFont(new Font("微软雅黑", Font.PLAIN, 12));
        b_theme.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                showThemeSelector();
            }
        });

        l_name.setBounds(10, 50, 60, 30);
        t_name.setBounds(70, 50, 120, 30);
        l_category.setBounds(200, 50, 60, 30);
        c_category.setBounds(260, 50, 120, 30);
        b_query.setBounds(390, 50, 80, 30);
        b_addToCart.setBounds(480, 50, 130, 30);
        b_cart.setBounds(620, 50, 90, 30);
        b_lottery.setBounds(720, 50, 80, 30);
        b_comment.setBounds(810, 50, 80, 30);
        b_theme.setBounds(810, 10, 80, 30);

        add(l_name);
        add(t_name);
        add(l_category);
        add(c_category);
        add(b_query);
        add(b_addToCart);
        add(b_cart);
        add(b_lottery);
        add(b_comment);
        add(b_theme);


        Object[] title = {"编号","书名","作者","定价","库存"};
        Book[] books = BookDataSet.getBooks();
        Object[][] bookList = new String[4][5];
        for(int i = 0; i < 4 ; i++) {
            bookList[i][0] =books[i].getId();
            bookList[i][1] =books[i].getName();
            bookList[i][2] =books[i].getAuthor();
            bookList[i][3] =String.valueOf(books[i].getPrice());
            bookList[i][4] =String.valueOf(books[i].getNumber());
        }

        table_book = new JTable(bookList,title);
        table_book.setFont(new Font("微软雅黑", Font.PLAIN, 12));
        table_book.setRowHeight(35);
        table_book.getTableHeader().setFont(new Font("微软雅黑", Font.BOLD, 13));
        table_book.getTableHeader().setBackground(new Color(52, 152, 219));
        table_book.getTableHeader().setForeground(Color.WHITE);

        JScrollPane pane = new JScrollPane(table_book);
        pane.setBounds(10, 95, 870, 450);
        add(pane);
    }

    private void showThemeSelector() {
        ThemeManager themeManager = ThemeManager.getInstance();
        ThemeManager.Theme[] themes = ThemeManager.Theme.values();
        String[] themeNames = new String[themes.length];
        for (int i = 0; i < themes.length; i++) {
            themeNames[i] = themes[i].getName();
        }

        String selected = (String) JOptionPane.showInputDialog(
                this,
                "请选择主题：",
                "主题切换",
                JOptionPane.QUESTION_MESSAGE,
                null,
                themeNames,
                themeManager.getCurrentTheme().getName()
        );

        if (selected != null) {
            for (ThemeManager.Theme theme : themes) {
                if (theme.getName().equals(selected)) {
                    themeManager.setTheme(theme);
                    applyTheme();
                    break;
                }
            }
        }
    }

    private void applyTheme() {
        ThemeManager.Theme theme = ThemeManager.getInstance().getCurrentTheme();
        getContentPane().setBackground(theme.getBackgroundColor());

        Component[] components = getContentPane().getComponents();
        for (Component comp : components) {
            if (comp instanceof JLabel) {
                comp.setForeground(theme.getTextColor());
            } else if (comp instanceof JButton) {
                JButton btn = (JButton) comp;
                if (btn != b_cart && btn != b_lottery) {
                    btn.setBackground(theme.getPanelColor());
                    btn.setForeground(theme.getTextColor());
                }
            } else if (comp instanceof JTextField || comp instanceof JComboBox) {
                comp.setBackground(theme.getPanelColor());
                comp.setForeground(theme.getTextColor());
            }
        }
    }
}