import java.util.Map;

public class ExamResult {
    private int id;
    private String studentUsername;
    private int examPaperId;
    private String examPaperTitle;
    private double score;
    private String submitTime;
    private Map<Integer, String> studentAnswers; // 题目ID到学生答案的映射
    private Map<Integer, Boolean> answerResults; // 题目ID到是否正确的映射
    
    public ExamResult(int id, String studentUsername, int examPaperId, String examPaperTitle, 
                     double score, String submitTime, Map<Integer, String> studentAnswers, 
                     Map<Integer, Boolean> answerResults) {
        this.id = id;
        this.studentUsername = studentUsername;
        this.examPaperId = examPaperId;
        this.examPaperTitle = examPaperTitle;
        this.score = score;
        this.submitTime = submitTime;
        this.studentAnswers = studentAnswers;
        this.answerResults = answerResults;
    }
    
    // Getters and setters
    public int getId() {
        return id;
    }
    
    public void setId(int id) {
        this.id = id;
    }
    
    public String getStudentUsername() {
        return studentUsername;
    }
    
    public void setStudentUsername(String studentUsername) {
        this.studentUsername = studentUsername;
    }
    
    public int getExamPaperId() {
        return examPaperId;
    }
    
    public void setExamPaperId(int examPaperId) {
        this.examPaperId = examPaperId;
    }
    
    public String getExamPaperTitle() {
        return examPaperTitle;
    }
    
    public void setExamPaperTitle(String examPaperTitle) {
        this.examPaperTitle = examPaperTitle;
    }
    
    public double getScore() {
        return score;
    }
    
    public void setScore(double score) {
        this.score = score;
    }
    
    public String getSubmitTime() {
        return submitTime;
    }
    
    public void setSubmitTime(String submitTime) {
        this.submitTime = submitTime;
    }
    
    public Map<Integer, String> getStudentAnswers() {
        return studentAnswers;
    }
    
    public void setStudentAnswers(Map<Integer, String> studentAnswers) {
        this.studentAnswers = studentAnswers;
    }
    
    public Map<Integer, Boolean> getAnswerResults() {
        return answerResults;
    }
    
    public void setAnswerResults(Map<Integer, Boolean> answerResults) {
        this.answerResults = answerResults;
    }
}