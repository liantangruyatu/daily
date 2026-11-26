import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class DataManager {
    // 用户数据
    private static Map<String, User> users = new HashMap<>();
    // 题目数据
    private static Map<Integer, Question> questions = new HashMap<>();
    // 试卷数据
    private static Map<Integer, ExamPaper> examPapers = new HashMap<>();
    // 考试结果数据
    private static Map<Integer, ExamResult> examResults = new HashMap<>();
    
    static {
        // 初始化默认用户
        users.put("admin", new User("admin", "123456", "管理员", Role.ADMIN));
        users.put("teacher1", new User("teacher1", "123456", "张老师", Role.TEACHER));
        users.put("student1", new User("student1", "123456", "李学生", Role.STUDENT));
        users.put("student2", new User("student2", "123456", "王学生", Role.STUDENT));
        
        // 初始化一些示例题目
        initializeSampleQuestions();
    }
    
    private static void initializeSampleQuestions() {
        // 添加单选题示例
        List<String> options1 = Arrays.asList("Java是一种编程语言", "Java是一种数据库", "Java是一种操作系统", "Java是一种浏览器");
        questions.put(1, new Question(1, "计算机科学", "Java基础", Question.DifficultyLevel.EASY, 
                Question.QuestionType.SINGLE_CHOICE, "Java是什么？", options1, "A"));
        
        List<String> options2 = Arrays.asList("public", "static", "void", "class");
        questions.put(2, new Question(2, "计算机科学", "Java基础", Question.DifficultyLevel.MEDIUM, 
                Question.QuestionType.SINGLE_CHOICE, "在Java中，哪个关键字用于定义公共访问权限？", options2, "A"));
        
        // 添加判断题示例
        List<String> options3 = Arrays.asList("正确", "错误");
        questions.put(3, new Question(3, "计算机科学", "Java基础", Question.DifficultyLevel.EASY, 
                Question.QuestionType.TRUE_FALSE, "Java是一种面向对象的编程语言。", options3, "A"));
        
        // 添加多选题示例
        List<String> options4 = Arrays.asList("ArrayList", "LinkedList", "HashMap", "TreeSet");
        List<String> correctAnswers4 = Arrays.asList("A", "B");
        questions.put(4, new Question(4, "计算机科学", "Java基础", Question.DifficultyLevel.HARD, 
                Question.QuestionType.MULTIPLE_CHOICE, "以下哪些是Java中的集合类？", options4, correctAnswers4));
    }
    
    // 用户相关操作
    public static User getUser(String username) {
        return users.get(username);
    }
    
    public static boolean validateUser(String username, String password) {
        User user = users.get(username);
        return user != null && user.getPassword().equals(password);
    }
    
    public static void addUser(User user) {
        users.put(user.getUsername(), user);
    }
    
    public static void updateUser(User user) {
        users.put(user.getUsername(), user);
    }
    
    public static Map<String, User> getAllUsers() {
        return users;
    }
    
    // 题目相关操作
    public static Question getQuestion(int id) {
        return questions.get(id);
    }
    
    public static Collection<Question> getAllQuestions() {
        return questions.values();
    }
    
    public static void addQuestion(Question question) {
        // 找到最大的ID并加1
        int newId = questions.isEmpty() ? 1 : Collections.max(questions.keySet()) + 1;
        question.setId(newId);
        questions.put(newId, question);
    }
    
    public static void updateQuestion(Question question) {
        questions.put(question.getId(), question);
    }
    
    public static void deleteQuestion(int id) {
        questions.remove(id);
    }
    
    // 按条件搜索题目
    public static List<Question> searchQuestions(String subject, String chapter, Question.DifficultyLevel difficulty) {
        List<Question> result = new ArrayList<>();
        for (Question q : questions.values()) {
            if ((subject == null || subject.isEmpty() || q.getSubject().contains(subject)) &&
                (chapter == null || chapter.isEmpty() || q.getChapter().contains(chapter)) &&
                (difficulty == null || q.getDifficulty() == difficulty)) {
                result.add(q);
            }
        }
        return result;
    }
    
    // 试卷相关操作
    public static ExamPaper getExamPaper(int id) {
        return examPapers.get(id);
    }
    
    public static Collection<ExamPaper> getAllExamPapers() {
        return examPapers.values();
    }
    
    public static void addExamPaper(ExamPaper examPaper) {
        // 找到最大的ID并加1
        int newId = examPapers.isEmpty() ? 1 : Collections.max(examPapers.keySet()) + 1;
        examPaper.setId(newId);
        examPapers.put(newId, examPaper);
    }
    
    public static void updateExamPaper(ExamPaper examPaper) {
        examPapers.put(examPaper.getId(), examPaper);
    }
    
    public static void deleteExamPaper(int id) {
        examPapers.remove(id);
    }
    
    // 考试结果相关操作
    public static ExamResult getExamResult(int id) {
        return examResults.get(id);
    }
    
    public static Collection<ExamResult> getExamResultsByStudent(String studentUsername) {
        List<ExamResult> results = new ArrayList<>();
        for (ExamResult result : examResults.values()) {
            if (result.getStudentUsername().equals(studentUsername)) {
                results.add(result);
            }
        }
        return results;
    }
    
    public static Collection<ExamResult> getAllExamResults() {
        return examResults.values();
    }
    
    public static void addExamResult(ExamResult result) {
        // 找到最大的ID并加1
        int newId = examResults.isEmpty() ? 1 : Collections.max(examResults.keySet()) + 1;
        result.setId(newId);
        examResults.put(newId, result);
    }
    
    public static List<Question> getQuestionsByIds(List<Integer> ids) {
        List<Question> result = new ArrayList<>();
        for (Integer id : ids) {
            Question q = questions.get(id);
            if (q != null) {
                result.add(q);
            }
        }
        return result;
    }
}