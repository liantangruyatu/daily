import javax.swing.*;
import javax.swing.border.TitledBorder;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.*;
import java.util.List;

public class ExamFrame extends JFrame {
    private User currentUser;
    private ExamPaper examPaper;
    private List<Question> questions;
    private Map<Integer, String> studentAnswers;
    private javax.swing.Timer timer; // 修正Timer的包名冲突
    private int timeLeft; // 剩余时间（秒）
    private JLabel timeLabel;
    private JPanel questionsPanel;
    private JButton submitButton;
    
    public ExamFrame(User user, ExamPaper examPaper) {
        this.currentUser = user;
        this.examPaper = examPaper;
        this.questions = examPaper.getQuestions();
        this.studentAnswers = new HashMap<>();
        
        initializeComponents();
        setupLayout();
        setupEventHandlers();
        
        // 启动考试计时器
        startExamTimer();
    }
    
    private void initializeComponents() {
        setTitle("在线考试 - " + examPaper.getTitle());
        setDefaultCloseOperation(JFrame.DO_NOTHING_ON_CLOSE);
        setSize(900, 700);
        setLocationRelativeTo(null);
        
        timeLeft = examPaper.getDuration() * 60; // 转换为秒
        timeLabel = new JLabel(formatTime(timeLeft), JLabel.CENTER);
        timeLabel.setFont(new Font("Arial", Font.BOLD, 16));
        timeLabel.setForeground(Color.RED);
        
        questionsPanel = new JPanel();
        questionsPanel.setLayout(new BoxLayout(questionsPanel, BoxLayout.Y_AXIS));
        
        submitButton = new JButton("提交试卷");
    }
    
    private void setupLayout() {
        setLayout(new BorderLayout());
        
        // 顶部面板 - 显示考试信息和倒计时
        JPanel topPanel = new JPanel(new BorderLayout());
        topPanel.setBorder(BorderFactory.createTitledBorder("考试信息"));
        
        JLabel examInfoLabel = new JLabel("考试: " + examPaper.getTitle() + 
                                         " | 科目: " + examPaper.getSubject() + 
                                         " | 时长: " + examPaper.getDuration() + "分钟");
        topPanel.add(examInfoLabel, BorderLayout.WEST);
        topPanel.add(timeLabel, BorderLayout.EAST);
        
        add(topPanel, BorderLayout.NORTH);
        
        // 中间面板 - 显示题目
        JScrollPane scrollPane = new JScrollPane(questionsPanel);
        scrollPane.setVerticalScrollBarPolicy(JScrollPane.VERTICAL_SCROLLBAR_AS_NEEDED);
        add(scrollPane, BorderLayout.CENTER);
        
        // 底部面板 - 提交按钮
        JPanel bottomPanel = new JPanel(new FlowLayout());
        submitButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                submitExam();
            }
        });
        bottomPanel.add(submitButton);
        add(bottomPanel, BorderLayout.SOUTH);
        
        // 动态生成题目面板
        generateQuestionsPanel();
    }
    
    private void setupEventHandlers() {
        // 窗口关闭事件 - 询问是否交卷
        setDefaultCloseOperation(JFrame.DO_NOTHING_ON_CLOSE);
        addWindowListener(new java.awt.event.WindowAdapter() {
            @Override
            public void windowClosing(java.awt.event.WindowEvent windowEvent) {
                int result = JOptionPane.showConfirmDialog(ExamFrame.this, 
                    "考试尚未结束，确定要交卷吗？", "确认交卷", JOptionPane.YES_NO_OPTION);
                if (result == JOptionPane.YES_OPTION) {
                    submitExam();
                }
            }
        });
    }
    
    private void generateQuestionsPanel() {
        questionsPanel.removeAll();
        
        for (int i = 0; i < questions.size(); i++) {
            Question question = questions.get(i);
            JPanel questionPanel = createQuestionPanel(question, i + 1);
            questionsPanel.add(questionPanel);
            
            // 添加分隔线
            if (i < questions.size() - 1) {
                questionsPanel.add(Box.createVerticalStrut(10));
            }
        }
        
        questionsPanel.revalidate();
        questionsPanel.repaint();
    }
    
    private JPanel createQuestionPanel(Question question, int questionNumber) {
        JPanel panel = new JPanel();
        panel.setLayout(new BorderLayout());
        panel.setBorder(BorderFactory.createTitledBorder("第" + questionNumber + "题"));
        
        // 题目内容
        JPanel contentPanel = new JPanel(new BorderLayout());
        JLabel contentLabel = new JLabel("<html><b>" + questionNumber + ".</b> " + question.getContent() + "</html>");
        contentLabel.setVerticalAlignment(JLabel.TOP);
        contentPanel.add(contentLabel, BorderLayout.NORTH);
        
        // 选项面板
        JPanel optionsPanel = new JPanel();
        optionsPanel.setLayout(new BoxLayout(optionsPanel, BoxLayout.Y_AXIS));
        
        // 根据题目类型创建选项
        switch (question.getType()) {
            case SINGLE_CHOICE:
            case TRUE_FALSE:
                ButtonGroup group = new ButtonGroup();
                for (int i = 0; i < question.getOptions().size(); i++) {
                    String option = question.getOptions().get(i);
                    char optionChar = (char)('A' + i);
                    JRadioButton radioButton = new JRadioButton(optionChar + ". " + option);
                    radioButton.setActionCommand(String.valueOf(optionChar));
                    
                    // 检查是否已回答
                    if (studentAnswers.containsKey(question.getId()) && 
                        studentAnswers.get(question.getId()).equals(String.valueOf(optionChar))) {
                        radioButton.setSelected(true);
                    }
                    
                    radioButton.addActionListener(new ActionListener() {
                        @Override
                        public void actionPerformed(ActionEvent e) {
                            studentAnswers.put(question.getId(), radioButton.getActionCommand());
                        }
                    });
                    
                    group.add(radioButton);
                    optionsPanel.add(radioButton);
                }
                break;
                
            case MULTIPLE_CHOICE:
                List<JCheckBox> checkBoxes = new ArrayList<>();
                for (int i = 0; i < question.getOptions().size(); i++) {
                    String option = question.getOptions().get(i);
                    char optionChar = (char)('A' + i);
                    JCheckBox checkBox = new JCheckBox(optionChar + ". " + option);
                    checkBox.setActionCommand(String.valueOf(optionChar));
                    
                    // 检查是否已回答
                    if (studentAnswers.containsKey(question.getId())) {
                        String savedAnswer = studentAnswers.get(question.getId());
                        String[] answers = savedAnswer.split(",");
                        for (String ans : answers) {
                            if (ans.trim().equals(String.valueOf(optionChar))) {
                                checkBox.setSelected(true);
                                break;
                            }
                        }
                    }
                    
                    checkBox.addActionListener(new ActionListener() {
                        @Override
                        public void actionPerformed(ActionEvent e) {
                            updateMultipleChoiceAnswer(question);
                        }
                    });
                    
                    checkBoxes.add(checkBox);
                    optionsPanel.add(checkBox);
                }
                break;
        }
        
        contentPanel.add(optionsPanel, BorderLayout.CENTER);
        panel.add(contentPanel, BorderLayout.CENTER);
        
        return panel;
    }
    
    private void updateMultipleChoiceAnswer(Question question) {
        // 遍历所有问题面板找到当前问题对应的选项组件
        for (int i = 0; i < questionsPanel.getComponentCount(); i++) {
            Component comp = questionsPanel.getComponent(i);
            if (comp instanceof JPanel) {
                JPanel questionPanel = (JPanel) comp;
                // 获取边框标题以确定是哪个问题
                if (questionPanel.getBorder() instanceof TitledBorder) {
                    TitledBorder titledBorder = (TitledBorder) questionPanel.getBorder();
                    String title = titledBorder.getTitle();
                    if (title.startsWith("第") && title.contains("题")) {
                        // 解析题号
                        String numStr = title.substring(1, title.indexOf("题"));
                        try {
                            int questionNum = Integer.parseInt(numStr);
                            if (questionNum == getQuestionIndex(question) + 1) {
                                // 找到对应的问题面板，获取选项面板
                                JPanel contentPanel = (JPanel) questionPanel.getComponent(0);
                                JPanel optionsPanel = (JPanel) contentPanel.getComponent(1);
                                
                                // 收集所有选中的选项
                                String answer = "";
                                for (Component optionComp : optionsPanel.getComponents()) {
                                    if (optionComp instanceof JCheckBox) {
                                        JCheckBox checkBox = (JCheckBox) optionComp;
                                        if (checkBox.isSelected()) {
                                            if (!answer.isEmpty()) {
                                                answer += ",";
                                            }
                                            answer += checkBox.getActionCommand();
                                        }
                                    }
                                }
                                
                                studentAnswers.put(question.getId(), answer);
                                break;
                            }
                        } catch (NumberFormatException e) {
                            // 如果解析失败，继续查找
                        }
                    }
                }
            }
        }
    }
    
    private int getQuestionIndex(Question question) {
        for (int i = 0; i < questions.size(); i++) {
            if (questions.get(i).getId() == question.getId()) {
                return i;
            }
        }
        return -1;
    }
    
    private void startExamTimer() {
        timer = new javax.swing.Timer(1000, new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                timeLeft--;
                timeLabel.setText(formatTime(timeLeft));
                
                if (timeLeft <= 0) {
                    timer.stop();
                    JOptionPane.showMessageDialog(ExamFrame.this, "考试时间到，自动提交试卷！", "时间到", JOptionPane.INFORMATION_MESSAGE);
                    submitExam();
                }
            }
        });
        timer.start();
    }
    
    private String formatTime(int seconds) {
        int minutes = seconds / 60;
        int secs = seconds % 60;
        return String.format("剩余时间: %02d:%02d", minutes, secs);
    }
    
    private void submitExam() {
        // 计算得分
        double score = calculateScore();
        
        // 保存考试结果
        String submitTime = new java.text.SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date());
        ExamResult result = new ExamResult(0, currentUser.getUsername(), examPaper.getId(), 
                                         examPaper.getTitle(), score, submitTime, studentAnswers, 
                                         calculateAnswerResults());
        
        DataManager.addExamResult(result);
        
        // 显示结果
        JOptionPane.showMessageDialog(ExamFrame.this, 
            "考试提交成功！\n您的得分: " + score + "分", 
            "考试完成", JOptionPane.INFORMATION_MESSAGE);
        
        // 停止计时器
        if (timer != null) {
            timer.stop();
        }
        
        // 关闭考试窗口
        this.dispose();
        
        // 重新打开学生主界面
        SwingUtilities.invokeLater(new Runnable() {
            @Override
            public void run() {
                new StudentMainFrame(currentUser).setVisible(true);
            }
        });
    }
    
    private double calculateScore() {
        int correctCount = 0;
        int totalQuestions = questions.size();
        
        for (Question question : questions) {
            if (isQuestionCorrect(question)) {
                correctCount++;
            }
        }
        
        return totalQuestions > 0 ? (double) correctCount / totalQuestions * 100 : 0;
    }
    
    private boolean isQuestionCorrect(Question question) {
        String studentAnswer = studentAnswers.get(question.getId());
        if (studentAnswer == null || studentAnswer.isEmpty()) {
            return false; // 未回答
        }
        
        switch (question.getType()) {
            case SINGLE_CHOICE:
            case TRUE_FALSE:
                return studentAnswer.equals(question.getCorrectAnswer());
                
            case MULTIPLE_CHOICE:
                // 多选题比较答案
                String[] studentAnswersArray = studentAnswer.split(",");
                List<String> correctAnswersList = question.getCorrectAnswers();
                
                if (studentAnswersArray.length != correctAnswersList.size()) {
                    return false; // 答案数量不匹配
                }
                
                // 检查每个答案
                for (String ans : studentAnswersArray) {
                    if (!correctAnswersList.contains(ans.trim())) {
                        return false; // 有错误答案
                    }
                }
                
                for (String correctAns : correctAnswersList) {
                    boolean found = false;
                    for (String ans : studentAnswersArray) {
                        if (correctAns.equals(ans.trim())) {
                            found = true;
                            break;
                        }
                    }
                    if (!found) {
                        return false; // 有遗漏的正确答案
                    }
                }
                
                return true;
                
            default:
                return false;
        }
    }
    
    private Map<Integer, Boolean> calculateAnswerResults() {
        Map<Integer, Boolean> results = new HashMap<>();
        
        for (Question question : questions) {
            results.put(question.getId(), isQuestionCorrect(question));
        }
        
        return results;
    }
}