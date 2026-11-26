import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class LoginFrame extends JFrame {
    private JComboBox<String> roleComboBox;
    
    public LoginFrame() {
        initializeComponents();
    }
    
    private void initializeComponents() {
        setTitle("宿舍管理系统 - 登录");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(400, 200);
        setLocationRelativeTo(null);
        
        setLayout(new BorderLayout());
        
        // 创建登录面板
        JPanel loginPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(10, 10, 10, 10);
        
        // 角色选择
        gbc.gridx = 0; gbc.gridy = 0;
        loginPanel.add(new JLabel("选择角色:"), gbc);
        
        String[] roles = {"管理员", "学生"};
        roleComboBox = new JComboBox<>(roles);
        gbc.gridx = 1;
        loginPanel.add(roleComboBox, gbc);
        
        // 登录按钮
        JButton loginButton = new JButton("登录");
        loginButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                String selectedRole = (String) roleComboBox.getSelectedItem();
                openMainFrame(selectedRole);
            }
        });
        
        gbc.gridx = 0; gbc.gridy = 2; gbc.gridwidth = 2;
        loginPanel.add(loginButton, gbc);
        
        add(loginPanel, BorderLayout.CENTER);
    }
    
    private void openMainFrame(String role) {
        this.setVisible(false);
        new MainFrame(role).setVisible(true);
    }
}