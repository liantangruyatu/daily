package ui;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class LoginFrame extends JFrame {
    private JTextField usernameField;
    private JPasswordField passwordField;

    public LoginFrame() {
        initializeComponents();
        layoutComponents();
        setupEventHandlers();
        
        setTitle("员工信息管理系统 - 登录");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(400, 200);
        setLocationRelativeTo(null);
        setResizable(false);
    }

    private void initializeComponents() {
        usernameField = new JTextField(15);
        passwordField = new JPasswordField(15);
    }

    private void layoutComponents() {
        setLayout(new BorderLayout());
        
        // 创建登录信息面板
        JPanel loginPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(10, 10, 10, 10);
        
        // 用户名
        gbc.gridx = 0; gbc.gridy = 0; gbc.anchor = GridBagConstraints.EAST;
        loginPanel.add(new JLabel("用户名:"), gbc);
        gbc.gridx = 1; gbc.anchor = GridBagConstraints.WEST;
        loginPanel.add(usernameField, gbc);
        
        // 密码
        gbc.gridx = 0; gbc.gridy = 1; gbc.anchor = GridBagConstraints.EAST;
        loginPanel.add(new JLabel("密码:"), gbc);
        gbc.gridx = 1; gbc.anchor = GridBagConstraints.WEST;
        loginPanel.add(passwordField, gbc);
        
        // 创建按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton loginButton = new JButton("登录");
        JButton resetButton = new JButton("重置");
        
        loginButton.addActionListener(new LoginButtonListener());
        resetButton.addActionListener(e -> {
            usernameField.setText("");
            passwordField.setText("");
        });
        
        buttonPanel.add(loginButton);
        buttonPanel.add(resetButton);
        
        add(loginPanel, BorderLayout.CENTER);
        add(buttonPanel, BorderLayout.SOUTH);
    }

    private void setupEventHandlers() {
        // 添加回车键登录功能
        passwordField.addActionListener(new LoginButtonListener());
    }

    private class LoginButtonListener implements ActionListener {
        @Override
        public void actionPerformed(ActionEvent e) {
            String username = usernameField.getText().trim();
            String password = new String(passwordField.getPassword());
            
            // 简单验证（实际应用中应使用更安全的验证方法）
            if (validateLogin(username, password)) {
                // 登录成功，打开主界面
                SwingUtilities.invokeLater(() -> {
                    MainFrame mainFrame = new MainFrame();
                    mainFrame.setVisible(true);
                });
                
                // 关闭登录窗口
                LoginFrame.this.dispose();
            } else {
                JOptionPane.showMessageDialog(LoginFrame.this, 
                    "用户名或密码错误！", "登录失败", JOptionPane.ERROR_MESSAGE);
                passwordField.setText("");
                usernameField.requestFocus();
            }
        }
        
        private boolean validateLogin(String username, String password) {
            // 简单的验证逻辑，实际应用中应连接数据库或使用安全的认证机制
            return ("admin".equals(username) && "123456".equals(password)) ||
                   ("user".equals(username) && "password".equals(password));
        }
    }
}