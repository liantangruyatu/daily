package nuc.ss.chap08.frame;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class LoginFrame extends JFrame{
    private JLabel l_name, l_type, l_password;
    private JTextField t_name;
    private JComboBox<String> c_type;
    private JPasswordField p_password;
    private JButton b_login, b_reset, b_register;

    public LoginFrame() {
        this.setSize(500, 400);
        this.setTitle("电商购物平台 - 登录");
        this.setLocation(400, 200);
        init();
        this.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        this.setVisible(true);
    }

    public void init() {
        this.setLayout(null);

        getContentPane().setBackground(new Color(240, 248, 255));

        JLabel titleLabel = new JLabel("欢迎登录电商购物平台", JLabel.CENTER);
        titleLabel.setFont(new Font("微软雅黑", Font.BOLD, 24));
        titleLabel.setForeground(new Color(41, 128, 185));
        titleLabel.setBounds(0, 30, 500, 40);
        add(titleLabel);

        l_name=new JLabel("用户名", JLabel.CENTER);
        l_name.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        l_type=new JLabel("用户类别", JLabel.CENTER);
        l_type.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        l_password=new JLabel("密码", JLabel.CENTER);
        l_password.setFont(new Font("微软雅黑", Font.PLAIN, 14));

        t_name=new JTextField();
        t_name.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        c_type=new JComboBox<String>();
        c_type.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        c_type.addItem("普通用户");
        c_type.addItem("管理员");
        p_password=new JPasswordField();

        b_reset=new JButton("重置");
        b_reset.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        b_login=new JButton("登录");
        b_login.setFont(new Font("微软雅黑", Font.BOLD, 14));
        b_login.setBackground(new Color(46, 204, 113));
        b_login.setForeground(Color.WHITE);
        b_register=new JButton("注册");
        b_register.setFont(new Font("微软雅黑", Font.PLAIN, 14));

        b_login.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                new QueryBookFrame();
                dispose();
            }
        });

        b_register.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                new RegisterFrame();
            }
        });

        b_reset.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                t_name.setText("");
                p_password.setText("");
            }
        });

        JPanel p=new JPanel();
        p.setLayout(new GridLayout(3,2,10,15));
        p.setBackground(new Color(240, 248, 255));
        p.add(l_name);
        p.add(t_name);
        p.add(l_type);
        p.add(c_type);
        p.add(l_password);
        p.add(p_password);
        p.setBounds(50, 100, 400, 150);
        this.add(p);

        p=new JPanel();
        p.setLayout(new GridLayout(1,3,15,10));
        p.setBackground(new Color(240, 248, 255));
        p.add(b_reset);
        p.add(b_login);
        p.add(b_register);
        p.setBounds(50, 280, 400, 50);
        this.add(p);
    }

    public static void main(String[] args) {
        new LoginFrame();
    }


}