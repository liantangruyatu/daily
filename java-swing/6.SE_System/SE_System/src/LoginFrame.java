import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class LoginFrame extends JFrame {
    private JTextField usernameField;
    private JPasswordField passwordField;
    
    public LoginFrame() {
        initializeComponents();
        setupLayout();
        setupEventHandlers();
    }
    
    private void initializeComponents() {
        setTitle("考试管理系统 - 登录");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(400, 300);
        setLocationRelativeTo(null); // 居中显示
        
        usernameField = new JTextField(15);
        passwordField = new JPasswordField(15);
    }
    
    private void setupLayout() {
        setLayout(new BorderLayout());
        
        // 标题面板
        JPanel titlePanel = new JPanel();
        titlePanel.add(new JLabel("考试管理系统登录", JLabel.CENTER));
        titlePanel.setBorder(BorderFactory.createEmptyBorder(20, 0, 20, 0));
        
        // 输入面板
        JPanel inputPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(10, 10, 10, 10);
        
        gbc.gridx = 0; gbc.gridy = 0;
        inputPanel.add(new JLabel("用户名:"), gbc);
        gbc.gridx = 1;
        inputPanel.add(usernameField, gbc);
        
        gbc.gridx = 0; gbc.gridy = 1;
        inputPanel.add(new JLabel("密码:"), gbc);
        gbc.gridx = 1;
        inputPanel.add(passwordField, gbc);
        
        // 按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton loginButton = new JButton("登录");
        JButton resetButton = new JButton("重置");
        
        buttonPanel.add(loginButton);
        buttonPanel.add(resetButton);
        
        // 添加到主框架
        add(titlePanel, BorderLayout.NORTH);
        add(inputPanel, BorderLayout.CENTER);
        add(buttonPanel, BorderLayout.SOUTH);
        
        // 添加登录按钮事件
        loginButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                performLogin();
            }
        });
        
        // 添加重置按钮事件
        resetButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                usernameField.setText("");
                passwordField.setText("");
            }
        });
    }
    
    private void setupEventHandlers() {
        // 回车键登录
        getRootPane().setDefaultButton(new JButton()); // 临时按钮
        passwordField.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                performLogin();
            }
        });
    }
    
    private void performLogin() {
        String username = usernameField.getText().trim();
        String password = new String(passwordField.getPassword());
        
        if (username.isEmpty() || password.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请输入用户名和密码！", "登录失败", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        if (DataManager.validateUser(username, password)) {
            User user = DataManager.getUser(username);
            openRoleSpecificFrame(user);
            this.dispose(); // 关闭登录窗口
        } else {
            JOptionPane.showMessageDialog(this, "用户名或密码错误！", "登录失败", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void openRoleSpecificFrame(User user) {
        switch (user.getRole()) {
            case STUDENT:
                new StudentMainFrame(user).setVisible(true);
                break;
            case TEACHER:
                new TeacherMainFrame(user).setVisible(true);
                break;
            case ADMIN:
                new AdminMainFrame(user).setVisible(true);
                break;
        }
    }
    
    public static void main(String[] args) {
        SwingUtilities.invokeLater(new Runnable() {
            @Override
            public void run() {
                try {
                    UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
                } catch (Exception e) {
                    e.printStackTrace();
                }
                new LoginFrame().setVisible(true);
            }
        });
    }
}