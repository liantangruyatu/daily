package nuc.ss.chap08.frame;

import nuc.ss.chap08.pojo.User;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class UserInfoFrame extends JFrame {
    User user;
    JButton b_cart, b_lottery, b_shop;

    public UserInfoFrame(User u){
        user =u;
        setTitle("电商货物平台——用户信息界面");
        setSize(450,450);
        setLocationRelativeTo(null);
        getContentPane().setBackground(Color.CYAN);
        init();
        setVisible(true);
    }

    public void init() {
        setLayout(new BorderLayout(10, 10));

        Object[] title = {"用户编号", "姓名","密码","角色","性别","城市"};
        Object[][] userInfo = {{"2313040145","wj","123456","管理员","男","大同"},
                {"2313040146","ls","123456","普通用户","男","太原"},{user.getId(),user.getName(),user.getPassword()
                ,user.getType(),user.getSex(),user.getCity()}};
        JTable table = new JTable(userInfo,title);
        JScrollPane jspane =new JScrollPane(table);
        add(jspane, BorderLayout.CENTER);

        JPanel buttonPanel = new JPanel(new GridLayout(1, 3, 10, 10));
        b_shop = new JButton("去购物");
        b_cart = new JButton("购物车");
        b_lottery = new JButton("抽奖");

        b_shop.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                new QueryBookFrame();
            }
        });

        b_cart.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                new ShoppingCartFrame();
            }
        });

        b_lottery.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                new LotteryFrame(null);
            }
        });

        buttonPanel.add(b_shop);
        buttonPanel.add(b_cart);
        buttonPanel.add(b_lottery);
        add(buttonPanel, BorderLayout.SOUTH);
    }
}
