import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.ArrayList;
import java.util.List;

public class AdminMainFrame extends JFrame {
    private User currentUser;
    private JTabbedPane tabbedPane;
    
    public AdminMainFrame(User user) {
        this.currentUser = user;
        initializeComponents();
        setupLayout();
        setupEventHandlers();
    }
    
    private void initializeComponents() {
        setTitle("管理员界面 - " + currentUser.getName());
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(900, 700);
        setLocationRelativeTo(null);
        
        tabbedPane = new JTabbedPane();
    }
    
    private void setupLayout() {
        setLayout(new BorderLayout());
        
        // 创建各个功能面板
        JPanel userPanel = createUserPanel();
        JPanel questionPanel = createQuestionPanel();
        JPanel examPanel = createExamPanel();
        JPanel resultPanel = createResultPanel();
        JPanel profilePanel = createProfilePanel();
        
        // 添加标签页
        tabbedPane.addTab("用户管理", userPanel);
        tabbedPane.addTab("题库管理", questionPanel);
        tabbedPane.addTab("试卷管理", examPanel);
        tabbedPane.addTab("成绩管理", resultPanel);
        tabbedPane.addTab("个人信息", profilePanel);
        
        add(tabbedPane, BorderLayout.CENTER);
        
        // 创建菜单栏
        JMenuBar menuBar = new JMenuBar();
        JMenu accountMenu = new JMenu("账户");
        JMenuItem logoutItem = new JMenuItem("退出登录");
        JMenuItem changePasswordItem = new JMenuItem("修改密码");
        
        logoutItem.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                int result = JOptionPane.showConfirmDialog(AdminMainFrame.this, 
                    "确定要退出登录吗？", "确认退出", JOptionPane.YES_NO_OPTION);
                if (result == JOptionPane.YES_OPTION) {
                    new LoginFrame().setVisible(true);
                    AdminMainFrame.this.dispose();
                }
            }
        });
        
        changePasswordItem.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                showChangePasswordDialog();
            }
        });
        
        accountMenu.add(changePasswordItem);
        accountMenu.addSeparator();
        accountMenu.add(logoutItem);
        menuBar.add(accountMenu);
        
        setJMenuBar(menuBar);
    }
    
    private void setupEventHandlers() {
        // 窗口关闭事件
        setDefaultCloseOperation(JFrame.DO_NOTHING_ON_CLOSE);
        addWindowListener(new java.awt.event.WindowAdapter() {
            @Override
            public void windowClosing(java.awt.event.WindowEvent windowEvent) {
                int result = JOptionPane.showConfirmDialog(AdminMainFrame.this, 
                    "确定要退出系统吗？", "确认退出", JOptionPane.YES_NO_OPTION);
                if (result == JOptionPane.YES_OPTION) {
                    System.exit(0);
                }
            }
        });
    }
    
    private JPanel createUserPanel() {
        JPanel panel = new JPanel(new BorderLayout());
        
        // 用户列表
        JPanel listPanel = new JPanel(new BorderLayout());
        listPanel.setBorder(BorderFactory.createTitledBorder("用户列表"));
        
        String[] columnNames = {"用户名", "姓名", "角色", "操作"};
        DefaultTableModel userModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 不可编辑
            }
        };
        
        this.userModel = userModel; // 保存引用以便后续使用
        
        JTable userTable = new JTable(userModel);
        JScrollPane scrollPane = new JScrollPane(userTable);
        listPanel.add(scrollPane, BorderLayout.CENTER);
        
        // 刷新用户列表
        refreshUserList(userModel);
        
        // 操作按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton addButton = new JButton("添加用户");
        JButton refreshButton = new JButton("刷新");
        
        addButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                showAddUserDialog();
            }
        });
        
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                refreshUserList(userModel);
            }
        });
        
        buttonPanel.add(addButton);
        buttonPanel.add(refreshButton);
        
        listPanel.add(buttonPanel, BorderLayout.SOUTH);
        
        panel.add(listPanel, BorderLayout.CENTER);
        
        return panel;
    }
    
    private DefaultTableModel userModel; // 保存用户表格模型的引用
    
    private void refreshUserList(DefaultTableModel model) {
        // 清空现有数据
        model.setRowCount(0);
        
        // 获取所有用户
        for (User user : DataManager.getAllUsers().values()) {
            Object[] row = {
                user.getUsername(),
                user.getName(),
                user.getRole().getDisplayName(),
                "编辑|删除"
            };
            model.addRow(row);
        }
    }
    
    private void showAddUserDialog() {
        JDialog dialog = new JDialog(this, "添加用户", true);
        dialog.setSize(400, 300);
        dialog.setLocationRelativeTo(this);
        
        JPanel panel = new JPanel(new GridLayout(5, 2, 5, 5));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        
        panel.add(new JLabel("用户名:"));
        JTextField usernameField = new JTextField();
        panel.add(usernameField);
        
        panel.add(new JLabel("姓名:"));
        JTextField nameField = new JTextField();
        panel.add(nameField);
        
        panel.add(new JLabel("密码:"));
        JPasswordField passwordField = new JPasswordField();
        panel.add(passwordField);
        
        panel.add(new JLabel("确认密码:"));
        JPasswordField confirmPasswordField = new JPasswordField();
        panel.add(confirmPasswordField);
        
        panel.add(new JLabel("角色:"));
        String[] roleOptions = {"学生", "教师"};
        JComboBox<String> roleCombo = new JComboBox<>(roleOptions);
        panel.add(roleCombo);
        
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton okButton = new JButton("确定");
        JButton cancelButton = new JButton("取消");
        
        okButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                String username = usernameField.getText().trim();
                String name = nameField.getText().trim();
                char[] passwordChars = passwordField.getPassword();
                char[] confirmPasswordChars = confirmPasswordField.getPassword();
                String password = new String(passwordChars);
                String confirmPassword = new String(confirmPasswordChars);
                String roleStr = (String) roleCombo.getSelectedItem();
                
                if (username.isEmpty() || name.isEmpty() || password.isEmpty()) {
                    JOptionPane.showMessageDialog(dialog, "请填写完整信息！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                if (!password.equals(confirmPassword)) {
                    JOptionPane.showMessageDialog(dialog, "两次输入的密码不一致！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                if (password.length() < 6) {
                    JOptionPane.showMessageDialog(dialog, "密码长度不能少于6位！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                if (DataManager.getUser(username) != null) {
                    JOptionPane.showMessageDialog(dialog, "用户名已存在！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                Role role = roleStr.equals("学生") ? Role.STUDENT : Role.TEACHER;
                User newUser = new User(username, password, name, role);
                
                DataManager.addUser(newUser);
                refreshUserList(userModel);
                
                JOptionPane.showMessageDialog(dialog, "用户添加成功！");
                dialog.dispose();
            }
        });
        
        cancelButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                dialog.dispose();
            }
        });
        
        buttonPanel.add(okButton);
        buttonPanel.add(cancelButton);
        
        dialog.setLayout(new BorderLayout());
        dialog.add(panel, BorderLayout.CENTER);
        dialog.add(buttonPanel, BorderLayout.SOUTH);
        
        dialog.setVisible(true);
    }
    
    private JPanel createQuestionPanel() {
        JPanel panel = new JPanel(new BorderLayout());
        
        // 搜索面板
        JPanel searchPanel = new JPanel(new FlowLayout());
        searchPanel.setBorder(BorderFactory.createTitledBorder("搜索题目"));
        
        searchPanel.add(new JLabel("科目:"));
        JTextField subjectField = new JTextField(10);
        searchPanel.add(subjectField);
        
        searchPanel.add(new JLabel("章节:"));
        JTextField chapterField = new JTextField(10);
        searchPanel.add(chapterField);
        
        searchPanel.add(new JLabel("难度:"));
        String[] difficultyOptions = {"全部", "简单", "中等", "困难"};
        JComboBox<String> difficultyCombo = new JComboBox<>(difficultyOptions);
        searchPanel.add(difficultyCombo);
        
        JButton searchButton = new JButton("搜索");
        searchButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                // 搜索逻辑将在下面的刷新方法中实现
                refreshQuestionList(questionModel, 
                    subjectField.getText().trim(), 
                    chapterField.getText().trim(), 
                    getDifficultyFromCombo(difficultyCombo.getSelectedItem().toString()));
            }
        });
        searchPanel.add(searchButton);
        
        panel.add(searchPanel, BorderLayout.NORTH);
        
        // 题目列表
        JPanel listPanel = new JPanel(new BorderLayout());
        listPanel.setBorder(BorderFactory.createTitledBorder("题目列表"));
        
        String[] columnNames = {"ID", "题目内容", "类型", "科目", "章节", "难度", "操作"};
        DefaultTableModel questionModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 不可编辑
            }
        };
        
        this.questionModel = questionModel; // 保存引用以便后续使用
        
        JTable questionTable = new JTable(questionModel);
        JScrollPane scrollPane = new JScrollPane(questionTable);
        listPanel.add(scrollPane, BorderLayout.CENTER);
        
        // 刷新题目列表
        refreshQuestionList(questionModel, null, null, null);
        
        // 操作按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton addButton = new JButton("添加题目");
        JButton refreshButton = new JButton("刷新");
        
        addButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                showAddQuestionDialog();
            }
        });
        
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                refreshQuestionList(questionModel, 
                    subjectField.getText().trim(), 
                    chapterField.getText().trim(), 
                    getDifficultyFromCombo(difficultyCombo.getSelectedItem().toString()));
            }
        });
        
        buttonPanel.add(addButton);
        buttonPanel.add(refreshButton);
        
        listPanel.add(buttonPanel, BorderLayout.SOUTH);
        
        panel.add(listPanel, BorderLayout.CENTER);
        
        return panel;
    }
    
    private DefaultTableModel questionModel; // 保存题目表格模型的引用
    
    private void refreshQuestionList(DefaultTableModel model, String subject, String chapter, Question.DifficultyLevel difficulty) {
        // 清空现有数据
        model.setRowCount(0);
        
        // 获取所有题目或按条件搜索
        List<Question> questions;
        if (subject == null && chapter == null && difficulty == null) {
            questions = new ArrayList<>(DataManager.getAllQuestions());
        } else {
            questions = DataManager.searchQuestions(subject, chapter, difficulty);
        }
        
        // 添加到表格
        for (Question q : questions) {
            Object[] row = {
                q.getId(),
                q.getContent().length() > 30 ? q.getContent().substring(0, 30) + "..." : q.getContent(),
                q.getType().getDisplayName(),
                q.getSubject(),
                q.getChapter(),
                q.getDifficulty().getDisplayName(),
                "编辑|删除"
            };
            model.addRow(row);
        }
    }
    
    private Question.DifficultyLevel getDifficultyFromCombo(String difficultyStr) {
        switch (difficultyStr) {
            case "简单": return Question.DifficultyLevel.EASY;
            case "中等": return Question.DifficultyLevel.MEDIUM;
            case "困难": return Question.DifficultyLevel.HARD;
            default: return null;
        }
    }
    
    private void showAddQuestionDialog() {
        JDialog dialog = new JDialog(this, "添加题目", true);
        dialog.setSize(600, 500);
        dialog.setLocationRelativeTo(this);
        
        JPanel panel = new JPanel(new BorderLayout());
        
        // 基本信息面板
        JPanel infoPanel = new JPanel(new GridLayout(5, 2, 5, 5));
        infoPanel.setBorder(BorderFactory.createTitledBorder("题目基本信息"));
        infoPanel.add(new JLabel("科目:"));
        JTextField subjectField = new JTextField();
        infoPanel.add(subjectField);
        
        infoPanel.add(new JLabel("章节:"));
        JTextField chapterField = new JTextField();
        infoPanel.add(chapterField);
        
        infoPanel.add(new JLabel("难度:"));
        String[] difficultyOptions = {"简单", "中等", "困难"};
        JComboBox<String> difficultyCombo = new JComboBox<>(difficultyOptions);
        infoPanel.add(difficultyCombo);
        
        infoPanel.add(new JLabel("题目类型:"));
        String[] typeOptions = {"单选题", "多选题", "判断题"};
        JComboBox<String> typeCombo = new JComboBox<>(typeOptions);
        infoPanel.add(typeCombo);
        
        infoPanel.add(new JLabel("题目内容:"));
        JTextArea contentArea = new JTextArea(3, 20);
        JScrollPane contentScrollPane = new JScrollPane(contentArea);
        infoPanel.add(contentScrollPane);
        
        panel.add(infoPanel, BorderLayout.NORTH);
        
        // 选项面板
        JPanel optionsPanel = new JPanel(new BorderLayout());
        optionsPanel.setBorder(BorderFactory.createTitledBorder("选项"));
        
        JPanel optionsInputPanel = new JPanel(new GridLayout(0, 1, 5, 5));
        JTextField optionAField = new JTextField();
        JTextField optionBField = new JTextField();
        JTextField optionCField = new JTextField();
        JTextField optionDField = new JTextField();
        
        optionsInputPanel.add(new JLabel("选项A:"));
        optionsInputPanel.add(optionAField);
        optionsInputPanel.add(new JLabel("选项B:"));
        optionsInputPanel.add(optionBField);
        optionsInputPanel.add(new JLabel("选项C:"));
        optionsInputPanel.add(optionCField);
        optionsInputPanel.add(new JLabel("选项D:"));
        optionsInputPanel.add(optionDField);
        
        optionsPanel.add(optionsInputPanel, BorderLayout.CENTER);
        
        // 答案面板
        JPanel answerPanel = new JPanel(new BorderLayout());
        answerPanel.setBorder(BorderFactory.createTitledBorder("正确答案"));
        
        JPanel answerInputPanel = new JPanel(new FlowLayout());
        answerInputPanel.add(new JLabel("正确答案:"));
        JTextField answerField = new JTextField(20);
        answerInputPanel.add(answerField);
        answerInputPanel.add(new JLabel("(单选题/判断题用A,B,C,D表示，多选题用逗号分隔如:A,B)"));
        
        answerPanel.add(answerInputPanel, BorderLayout.CENTER);
        
        JPanel centerPanel = new JPanel(new BorderLayout());
        centerPanel.add(optionsPanel, BorderLayout.CENTER);
        centerPanel.add(answerPanel, BorderLayout.SOUTH);
        
        panel.add(centerPanel, BorderLayout.CENTER);
        
        // 按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton okButton = new JButton("确定");
        JButton cancelButton = new JButton("取消");
        
        okButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                // 获取输入数据
                String subject = subjectField.getText().trim();
                String chapter = chapterField.getText().trim();
                Question.DifficultyLevel difficulty = getDifficultyFromCombo((String)difficultyCombo.getSelectedItem());
                Question.QuestionType type = getQuestionTypeFromCombo((String)typeCombo.getSelectedItem());
                String content = contentArea.getText().trim();
                
                if (subject.isEmpty() || chapter.isEmpty() || content.isEmpty()) {
                    JOptionPane.showMessageDialog(dialog, "请填写完整信息！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                // 获取选项
                List<String> options = new ArrayList<>();
                if (!optionAField.getText().trim().isEmpty()) options.add(optionAField.getText().trim());
                if (!optionBField.getText().trim().isEmpty()) options.add(optionBField.getText().trim());
                if (!optionCField.getText().trim().isEmpty()) options.add(optionCField.getText().trim());
                if (!optionDField.getText().trim().isEmpty()) options.add(optionDField.getText().trim());
                
                if (options.size() < 2) {
                    JOptionPane.showMessageDialog(dialog, "至少需要2个选项！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                String answerStr = answerField.getText().trim();
                if (answerStr.isEmpty()) {
                    JOptionPane.showMessageDialog(dialog, "请输入正确答案！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                // 创建题目对象
                Question question;
                if (type == Question.QuestionType.MULTIPLE_CHOICE) {
                    // 多选题处理
                    String[] answers = answerStr.split(",");
                    List<String> answerList = new ArrayList<>();
                    for (String ans : answers) {
                        answerList.add(ans.trim());
                    }
                    question = new Question(0, subject, chapter, difficulty, type, content, options, answerList);
                } else {
                    // 单选题和判断题处理
                    question = new Question(0, subject, chapter, difficulty, type, content, options, answerStr);
                }
                
                // 添加到数据管理器
                DataManager.addQuestion(question);
                
                // 刷新列表
                refreshQuestionList(questionModel, null, null, null);
                
                JOptionPane.showMessageDialog(dialog, "题目添加成功！");
                dialog.dispose();
            }
        });
        
        cancelButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                dialog.dispose();
            }
        });
        
        buttonPanel.add(okButton);
        buttonPanel.add(cancelButton);
        
        panel.add(buttonPanel, BorderLayout.SOUTH);
        
        dialog.add(panel);
        dialog.setVisible(true);
    }
    
    private Question.QuestionType getQuestionTypeFromCombo(String typeStr) {
        switch (typeStr) {
            case "单选题": return Question.QuestionType.SINGLE_CHOICE;
            case "多选题": return Question.QuestionType.MULTIPLE_CHOICE;
            case "判断题": return Question.QuestionType.TRUE_FALSE;
            default: return Question.QuestionType.SINGLE_CHOICE;
        }
    }
    
    private JPanel createExamPanel() {
        JPanel panel = new JPanel(new BorderLayout());
        
        // 试卷列表
        JPanel listPanel = new JPanel(new BorderLayout());
        listPanel.setBorder(BorderFactory.createTitledBorder("试卷列表"));
        
        String[] columnNames = {"ID", "试卷名称", "科目", "时长", "开始时间", "结束时间", "操作"};
        DefaultTableModel examModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 不可编辑
            }
        };
        
        this.examModel = examModel; // 保存引用以便后续使用
        
        JTable examTable = new JTable(examModel);
        JScrollPane scrollPane = new JScrollPane(examTable);
        listPanel.add(scrollPane, BorderLayout.CENTER);
        
        // 刷新试卷列表
        refreshExamList(examModel);
        
        // 操作按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton addButton = new JButton("添加试卷");
        JButton refreshButton = new JButton("刷新");
        
        addButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                showAddExamDialog();
            }
        });
        
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                refreshExamList(examModel);
            }
        });
        
        buttonPanel.add(addButton);
        buttonPanel.add(refreshButton);
        
        listPanel.add(buttonPanel, BorderLayout.SOUTH);
        
        panel.add(listPanel, BorderLayout.CENTER);
        
        return panel;
    }
    
    private DefaultTableModel examModel; // 保存试卷表格模型的引用
    
    private void refreshExamList(DefaultTableModel model) {
        // 清空现有数据
        model.setRowCount(0);
        
        // 获取所有试卷
        for (ExamPaper paper : DataManager.getAllExamPapers()) {
            Object[] row = {
                paper.getId(),
                paper.getTitle(),
                paper.getSubject(),
                paper.getDuration(),
                paper.getStartTime(),
                paper.getEndTime(),
                "编辑|删除|组卷"
            };
            model.addRow(row);
        }
    }
    
    private void showAddExamDialog() {
        JDialog dialog = new JDialog(this, "添加试卷", true);
        dialog.setSize(500, 400);
        dialog.setLocationRelativeTo(this);
        
        JPanel panel = new JPanel(new BorderLayout());
        
        // 基本信息面板
        JPanel infoPanel = new JPanel(new GridLayout(4, 2, 5, 5));
        infoPanel.setBorder(BorderFactory.createTitledBorder("试卷基本信息"));
        infoPanel.add(new JLabel("试卷名称:"));
        JTextField titleField = new JTextField();
        infoPanel.add(titleField);
        
        infoPanel.add(new JLabel("科目:"));
        JTextField subjectField = new JTextField();
        infoPanel.add(subjectField);
        
        infoPanel.add(new JLabel("时长(分钟):"));
        JTextField durationField = new JTextField();
        infoPanel.add(durationField);
        
        infoPanel.add(new JLabel("开始时间(YYYY-MM-DD HH:mm):"));
        JTextField startTimeField = new JTextField();
        infoPanel.add(startTimeField);
        
        infoPanel.add(new JLabel("结束时间(YYYY-MM-DD HH:mm):"));
        JTextField endTimeField = new JTextField();
        infoPanel.add(endTimeField);
        
        panel.add(infoPanel, BorderLayout.NORTH);
        
        // 题目选择面板
        JPanel questionPanel = new JPanel(new BorderLayout());
        questionPanel.setBorder(BorderFactory.createTitledBorder("选择题目"));
        
        // 题目列表
        String[] columnNames = {"ID", "题目内容", "类型", "难度"};
        DefaultTableModel questionTableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 不可编辑
            }
        };
        
        // 填充题目列表
        for (Question q : DataManager.getAllQuestions()) {
            Object[] row = {
                q.getId(),
                q.getContent().length() > 20 ? q.getContent().substring(0, 20) + "..." : q.getContent(),
                q.getType().getDisplayName(),
                q.getDifficulty().getDisplayName()
            };
            questionTableModel.addRow(row);
        }
        
        JTable questionTable = new JTable(questionTableModel);
        JScrollPane questionScrollPane = new JScrollPane(questionTable);
        questionPanel.add(questionScrollPane, BorderLayout.CENTER);
        
        panel.add(questionPanel, BorderLayout.CENTER);
        
        // 按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton okButton = new JButton("确定");
        JButton cancelButton = new JButton("取消");
        
        okButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                String title = titleField.getText().trim();
                String subject = subjectField.getText().trim();
                String durationStr = durationField.getText().trim();
                String startTime = startTimeField.getText().trim();
                String endTime = endTimeField.getText().trim();
                
                if (title.isEmpty() || subject.isEmpty() || durationStr.isEmpty() || startTime.isEmpty() || endTime.isEmpty()) {
                    JOptionPane.showMessageDialog(dialog, "请填写完整信息！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                int duration;
                try {
                    duration = Integer.parseInt(durationStr);
                } catch (NumberFormatException ex) {
                    JOptionPane.showMessageDialog(dialog, "时长必须是数字！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                // 获取选中的题目ID
                int[] selectedRows = questionTable.getSelectedRows();
                if (selectedRows.length == 0) {
                    JOptionPane.showMessageDialog(dialog, "请至少选择一道题目！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                List<Integer> selectedQuestionIds = new ArrayList<>();
                for (int row : selectedRows) {
                    int questionId = (Integer) questionTableModel.getValueAt(row, 0);
                    selectedQuestionIds.add(questionId);
                }
                
                // 获取题目详情
                List<Question> selectedQuestions = DataManager.getQuestionsByIds(selectedQuestionIds);
                
                // 创建试卷
                ExamPaper examPaper = new ExamPaper(0, title, subject, duration, startTime, endTime, selectedQuestions);
                
                // 添加到数据管理器
                DataManager.addExamPaper(examPaper);
                
                // 刷新列表
                refreshExamList(examModel);
                
                JOptionPane.showMessageDialog(dialog, "试卷添加成功！");
                dialog.dispose();
            }
        });
        
        cancelButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                dialog.dispose();
            }
        });
        
        buttonPanel.add(okButton);
        buttonPanel.add(cancelButton);
        
        panel.add(buttonPanel, BorderLayout.SOUTH);
        
        dialog.add(panel);
        dialog.setVisible(true);
    }
    
    private JPanel createResultPanel() {
        JPanel panel = new JPanel(new BorderLayout());
        
        // 成绩列表
        JPanel listPanel = new JPanel(new BorderLayout());
        listPanel.setBorder(BorderFactory.createTitledBorder("学生成绩"));
        
        String[] columnNames = {"考试ID", "考试名称", "学生用户名", "学生姓名", "得分", "提交时间", "详情"};
        DefaultTableModel resultModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 不可编辑
            }
        };
        
        this.resultModel = resultModel; // 保存引用以便后续使用
        
        JTable resultTable = new JTable(resultModel);
        JScrollPane scrollPane = new JScrollPane(resultTable);
        listPanel.add(scrollPane, BorderLayout.CENTER);
        
        // 刷新成绩列表
        refreshResultList(resultModel);
        
        // 操作按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton refreshButton = new JButton("刷新");
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                refreshResultList(resultModel);
            }
        });
        buttonPanel.add(refreshButton);
        
        listPanel.add(buttonPanel, BorderLayout.SOUTH);
        
        panel.add(listPanel, BorderLayout.CENTER);
        
        return panel;
    }
    
    private DefaultTableModel resultModel; // 保存成绩表格模型的引用
    
    private void refreshResultList(DefaultTableModel model) {
        // 清空现有数据
        model.setRowCount(0);
        
        // 获取所有成绩
        for (ExamResult result : DataManager.getAllExamResults()) {
            // 获取学生姓名
            User student = DataManager.getUser(result.getStudentUsername());
            String studentName = student != null ? student.getName() : "未知";
            
            Object[] row = {
                result.getExamPaperId(),
                result.getExamPaperTitle(),
                result.getStudentUsername(),
                studentName,
                result.getScore(),
                result.getSubmitTime(),
                "查看详情"
            };
            model.addRow(row);
        }
    }
    
    private JPanel createProfilePanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(10, 10, 10, 10);
        
        gbc.gridx = 0; gbc.gridy = 0;
        panel.add(new JLabel("用户名:"), gbc);
        gbc.gridx = 1;
        JLabel usernameLabel = new JLabel(currentUser.getUsername());
        panel.add(usernameLabel, gbc);
        
        gbc.gridx = 0; gbc.gridy = 1;
        panel.add(new JLabel("姓名:"), gbc);
        gbc.gridx = 1;
        JTextField nameField = new JTextField(currentUser.getName(), 15);
        panel.add(nameField, gbc);
        
        gbc.gridx = 0; gbc.gridy = 2;
        panel.add(new JLabel("角色:"), gbc);
        gbc.gridx = 1;
        JLabel roleLabel = new JLabel(currentUser.getRole().getDisplayName());
        panel.add(roleLabel, gbc);
        
        gbc.gridx = 0; gbc.gridy = 3;
        JButton saveButton = new JButton("保存信息");
        saveButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                currentUser.setName(nameField.getText());
                DataManager.updateUser(currentUser);
                JOptionPane.showMessageDialog(AdminMainFrame.this, "信息保存成功！");
            }
        });
        panel.add(saveButton, gbc);
        
        gbc.gridx = 1; gbc.gridy = 3;
        JButton changePasswordButton = new JButton("修改密码");
        changePasswordButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                showChangePasswordDialog();
            }
        });
        panel.add(changePasswordButton, gbc);
        
        panel.setBorder(BorderFactory.createTitledBorder("个人信息"));
        
        return panel;
    }
    
    private void showChangePasswordDialog() {
        JDialog dialog = new JDialog(this, "修改密码", true);
        dialog.setSize(300, 200);
        dialog.setLocationRelativeTo(this);
        
        JPanel panel = new JPanel(new GridLayout(4, 2, 5, 5));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        
        panel.add(new JLabel("当前密码:"));
        JPasswordField currentPasswordField = new JPasswordField();
        panel.add(currentPasswordField);
        
        panel.add(new JLabel("新密码:"));
        JPasswordField newPasswordField = new JPasswordField();
        panel.add(newPasswordField);
        
        panel.add(new JLabel("确认新密码:"));
        JPasswordField confirmNewPasswordField = new JPasswordField();
        panel.add(confirmNewPasswordField);
        
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton okButton = new JButton("确定");
        JButton cancelButton = new JButton("取消");
        
        okButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                char[] currentPasswordChars = currentPasswordField.getPassword();
                char[] newPasswordChars = newPasswordField.getPassword();
                char[] confirmNewPasswordChars = confirmNewPasswordField.getPassword();
                
                String currentPassword = new String(currentPasswordChars);
                String newPassword = new String(newPasswordChars);
                String confirmNewPassword = new String(confirmNewPasswordChars);
                
                if (!currentPassword.equals(currentUser.getPassword())) {
                    JOptionPane.showMessageDialog(dialog, "当前密码错误！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                if (newPassword.length() < 6) {
                    JOptionPane.showMessageDialog(dialog, "新密码长度不能少于6位！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                if (!newPassword.equals(confirmNewPassword)) {
                    JOptionPane.showMessageDialog(dialog, "两次输入的新密码不一致！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                currentUser.setPassword(newPassword);
                DataManager.updateUser(currentUser);
                JOptionPane.showMessageDialog(dialog, "密码修改成功！");
                dialog.dispose();
            }
        });
        
        cancelButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                dialog.dispose();
            }
        });
        
        buttonPanel.add(okButton);
        buttonPanel.add(cancelButton);
        
        dialog.setLayout(new BorderLayout());
        dialog.add(panel, BorderLayout.CENTER);
        dialog.add(buttonPanel, BorderLayout.SOUTH);
        
        dialog.setVisible(true);
    }
}