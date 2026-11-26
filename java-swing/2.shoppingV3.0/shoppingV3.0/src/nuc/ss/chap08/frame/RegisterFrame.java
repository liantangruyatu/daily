package nuc.ss.chap08.frame;

import nuc.ss.chap08.pojo.User;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class RegisterFrame extends JFrame {
    JTextField t_id,t_name;
    JPasswordField p_psw,p_repsw;
    JComboBox<String> c_type,c_city;
    JRadioButton rabtn_male,rabtn_female;
    JButton btn_reset,btn_register;
    JPanel panel_type;




    public RegisterFrame() {

        setTitle("电商购物平台 - 用户注册");
        setSize(500, 600);
        setLocationRelativeTo(null);
        init();
        setVisible(true);

    }

    public void init() {
        getContentPane().setBackground(new Color(240, 248, 255));

        JLabel titleLabel = new JLabel("用户注册", JLabel.CENTER);
        titleLabel.setFont(new Font("微软雅黑", Font.BOLD, 24));
        titleLabel.setForeground(new Color(41, 128, 185));
        titleLabel.setBounds(0, 20, 500, 40);

        JLabel id = new JLabel("用户编号",JLabel.RIGHT);
        id.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        JLabel  name= new JLabel("用户姓名",JLabel.RIGHT);
        name.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        JLabel psw = new JLabel("密码",JLabel.RIGHT);
        psw.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        JLabel repsw = new JLabel("确认密码",JLabel.RIGHT);
        repsw.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        JLabel type = new JLabel("类型",JLabel.RIGHT);
        type.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        JLabel sex = new JLabel("性别",JLabel.RIGHT);
        sex.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        JLabel city = new JLabel("城市",JLabel.RIGHT);
        city.setFont(new Font("微软雅黑", Font.PLAIN, 14));

        t_id = new JTextField(30);
        t_id.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        t_name = new JTextField(30);
        t_name.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        p_psw = new JPasswordField(30);
        p_repsw = new JPasswordField(30);
        c_type = new JComboBox<String>();
        c_type.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        c_type.addItem("管理员");
        c_type.addItem("普通用户");
        rabtn_male = new JRadioButton("男");
        rabtn_male.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        rabtn_male.setBackground(new Color(240, 248, 255));
        rabtn_female = new JRadioButton("女");
        rabtn_female.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        rabtn_female.setBackground(new Color(240, 248, 255));
        ButtonGroup bg = new ButtonGroup();
        bg.add(rabtn_male);
        bg.add(rabtn_female);


        panel_type = new JPanel();
        panel_type.setLayout(new GridLayout(1,2));
        panel_type.setBackground(new Color(240, 248, 255));
        panel_type.add(rabtn_male);
        panel_type.add(rabtn_female);

        c_city = new JComboBox<String>();
        c_city.setFont(new Font("微软雅黑", Font.PLAIN, 13));
        c_city.addItem("北京");
        c_city.addItem("上海");
        c_city.addItem("太原");
        c_city.addItem("大同");
        btn_reset = new JButton("重置");
        btn_reset.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        btn_register = new JButton("注册");
        btn_register.setFont(new Font("微软雅黑", Font.BOLD, 14));
        btn_register.setBackground(new Color(46, 204, 113));
        btn_register.setForeground(Color.WHITE);

        this.setLayout(new GridLayout(9,2,10,15));

        add(new JLabel(""));
        add(new JLabel(""));

        add(id);
        add(t_id);
        add(name);
        add(t_name);
        add(psw);
        add(p_psw);
        add(repsw);
        add(p_repsw);
        add(type);
        add(c_type);
        add(city);
        add(c_city);
        add(sex);
        add(panel_type);
        add(btn_reset);
        add(btn_register);

        btn_reset.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                t_id.setText("");
                t_name.setText("");
                p_psw.setText("");
                p_repsw.setText("");
                c_type.setSelectedIndex(0);
                c_city.setSelectedIndex(0);
            }
        });

        btn_register.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                String id = t_id.getText();
                String name  = t_name.getText();
                String psw = null;
                String type = (String)c_type.getSelectedItem();
                String city = (String)c_city.getSelectedItem();
                char sex;
                if(rabtn_male.isSelected()){
                    sex = '男';

                }else{
                    sex = '女';
                }
                String psw1 = new String(p_psw.getPassword());
                String psw2 = new String(p_repsw.getPassword());

                if(psw1.equals(psw2)){
                    psw = psw1;
                    User u = new User(id,name,psw,type,sex,city);
                    JOptionPane.showMessageDialog(null,"🎉 恭喜你注册成功！");
                    new UserInfoFrame(u);
                    dispose();
                }else{
                    JOptionPane.showMessageDialog(null,"❌ 您两次输入的密码不一致，请重新输入");
                }

            }
        });

    }

}