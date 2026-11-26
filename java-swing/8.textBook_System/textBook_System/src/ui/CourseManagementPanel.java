package ui;

import entity.Course;
import entity.TextBook;
import manager.CourseManager;
import manager.TextBookManager;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.util.List;

public class CourseManagementPanel extends JPanel {
    private CourseManager courseManager;
    private TextBookManager textBookManager;
    private JTable courseTable;
    private DefaultTableModel tableModel;
    private JTextField courseIdField, courseNameField, departmentField;
    private JComboBox<String> textbookComboBox;

    public CourseManagementPanel(CourseManager courseManager, TextBookManager textBookManager) {
        this.courseManager = courseManager;
        this.textBookManager = textBookManager;
        initializeComponents();
        loadCourses();
    }

    private void initializeComponents() {
        setLayout(new BorderLayout());

        // 表格部分
        String[] columnNames = {"课程编号", "课程名称", "开课院系", "使用教材ISBN", "教材名称"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 表格不可编辑
            }
        };
        courseTable = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(courseTable);
        add(scrollPane, BorderLayout.CENTER);

        // 输入表单部分
        JPanel inputPanel = new JPanel(new GridBagLayout());
        inputPanel.setBorder(BorderFactory.createTitledBorder("课程信息"));
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);

        gbc.gridx = 0; gbc.gridy = 0; inputPanel.add(new JLabel("课程编号:"), gbc);
        gbc.gridx = 1; courseIdField = new JTextField(15); inputPanel.add(courseIdField, gbc);

        gbc.gridx = 0; gbc.gridy = 1; inputPanel.add(new JLabel("课程名称:"), gbc);
        gbc.gridx = 1; courseNameField = new JTextField(15); inputPanel.add(courseNameField, gbc);

        gbc.gridx = 2; gbc.gridy = 0; inputPanel.add(new JLabel("开课院系:"), gbc);
        gbc.gridx = 3; departmentField = new JTextField(15); inputPanel.add(departmentField, gbc);

        gbc.gridx = 2; gbc.gridy = 1; inputPanel.add(new JLabel("使用教材:"), gbc);
        gbc.gridx = 3; textbookComboBox = new JComboBox<>(); updateTextbookComboBox(); inputPanel.add(textbookComboBox, gbc);

        // 按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton addButton = new JButton("添加");
        JButton updateButton = new JButton("修改");
        JButton deleteButton = new JButton("删除");
        JButton searchButton = new JButton("搜索");
        JTextField searchField = new JTextField(15);
        JButton refreshButton = new JButton("刷新");

        buttonPanel.add(addButton);
        buttonPanel.add(updateButton);
        buttonPanel.add(deleteButton);
        buttonPanel.add(Box.createHorizontalStrut(20));
        buttonPanel.add(new JLabel("搜索:"));
        buttonPanel.add(searchField);
        buttonPanel.add(searchButton);
        buttonPanel.add(refreshButton);

        inputPanel.add(buttonPanel, gbc);

        add(inputPanel, BorderLayout.SOUTH);

        // 添加事件监听器
        addButton.addActionListener(e -> addCourse());
        updateButton.addActionListener(e -> updateCourse());
        deleteButton.addActionListener(e -> deleteCourse());
        searchButton.addActionListener(e -> searchCourses(searchField.getText()));
        refreshButton.addActionListener(e -> loadCourses());
        
        // 表格选择事件
        courseTable.getSelectionModel().addListSelectionListener(e -> {
            if (!e.getValueIsAdjusting()) {
                int selectedRow = courseTable.getSelectedRow();
                if (selectedRow != -1) {
                    // 填充表单字段
                    courseIdField.setText((String) tableModel.getValueAt(selectedRow, 0));
                    courseNameField.setText((String) tableModel.getValueAt(selectedRow, 1));
                    departmentField.setText((String) tableModel.getValueAt(selectedRow, 2));
                    String textbookIsbn = (String) tableModel.getValueAt(selectedRow, 3);
                    textbookComboBox.setSelectedItem(textbookIsbn);
                }
            }
        });
    }

    private void updateTextbookComboBox() {
        textbookComboBox.removeAllItems();
        List<TextBook> textBooks = textBookManager.getAllTextBooks();
        for (TextBook book : textBooks) {
            textbookComboBox.addItem(book.getIsbn());
        }
    }

    private void addCourse() {
        try {
            String courseId = courseIdField.getText().trim();
            String courseName = courseNameField.getText().trim();
            String department = departmentField.getText().trim();
            String textbookIsbn = (String) textbookComboBox.getSelectedItem();

            if (courseId.isEmpty() || courseName.isEmpty()) {
                JOptionPane.showMessageDialog(this, "课程编号和课程名称不能为空！", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }

            Course newCourse = new Course(courseId, courseName, department, textbookIsbn);
            courseManager.addCourse(newCourse);
            loadCourses();
            clearFields();
            JOptionPane.showMessageDialog(this, "课程添加成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (Exception ex) {
            JOptionPane.showMessageDialog(this, "添加课程时出错：" + ex.getMessage(), "错误", JOptionPane.ERROR_MESSAGE);
        }
    }

    private void updateCourse() {
        try {
            int selectedRow = courseTable.getSelectedRow();
            if (selectedRow == -1) {
                JOptionPane.showMessageDialog(this, "请先选择要修改的课程！", "提示", JOptionPane.WARNING_MESSAGE);
                return;
            }

            String courseId = courseIdField.getText().trim();
            String courseName = courseNameField.getText().trim();
            String department = departmentField.getText().trim();
            String textbookIsbn = (String) textbookComboBox.getSelectedItem();

            if (courseId.isEmpty() || courseName.isEmpty()) {
                JOptionPane.showMessageDialog(this, "课程编号和课程名称不能为空！", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }

            Course updatedCourse = new Course(courseId, courseName, department, textbookIsbn);
            courseManager.updateCourse(updatedCourse);
            loadCourses();
            clearFields();
            JOptionPane.showMessageDialog(this, "课程修改成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (Exception ex) {
            JOptionPane.showMessageDialog(this, "修改课程时出错：" + ex.getMessage(), "错误", JOptionPane.ERROR_MESSAGE);
        }
    }

    private void deleteCourse() {
        int selectedRow = courseTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请先选择要删除的课程！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }

        String courseId = (String) tableModel.getValueAt(selectedRow, 0);
        int result = JOptionPane.showConfirmDialog(this, 
            "确定要删除课程编号为 " + courseId + " 的课程吗？", 
            "确认删除", 
            JOptionPane.YES_NO_OPTION);

        if (result == JOptionPane.YES_OPTION) {
            courseManager.removeCourse(courseId);
            loadCourses();
            clearFields();
            JOptionPane.showMessageDialog(this, "课程删除成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void loadCourses() {
        tableModel.setRowCount(0); // 清空表格
        List<Course> courses = courseManager.getAllCourses();
        for (Course course : courses) {
            String textbookName = "";
            if (course.getTextbookIsbn() != null) {
                TextBook textbook = textBookManager.findTextBookByIsbn(course.getTextbookIsbn());
                if (textbook != null) {
                    textbookName = textbook.getTitle();
                }
            }
            Object[] row = {
                course.getCourseId(),
                course.getCourseName(),
                course.getDepartment(),
                course.getTextbookIsbn(),
                textbookName
            };
            tableModel.addRow(row);
        }
    }

    private void searchCourses(String keyword) {
        tableModel.setRowCount(0); // 清空表格
        List<Course> courses = courseManager.searchCourses(keyword);
        for (Course course : courses) {
            String textbookName = "";
            if (course.getTextbookIsbn() != null) {
                TextBook textbook = textBookManager.findTextBookByIsbn(course.getTextbookIsbn());
                if (textbook != null) {
                    textbookName = textbook.getTitle();
                }
            }
            Object[] row = {
                course.getCourseId(),
                course.getCourseName(),
                course.getDepartment(),
                course.getTextbookIsbn(),
                textbookName
            };
            tableModel.addRow(row);
        }
    }

    private void clearFields() {
        courseIdField.setText("");
        courseNameField.setText("");
        departmentField.setText("");
        textbookComboBox.setSelectedIndex(-1);
    }
}