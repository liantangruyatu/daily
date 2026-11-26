import java.util.List;

public class ExamPaper {
    private int id;
    private String title;
    private String subject;
    private int duration; // 考试时长（分钟）
    private String startTime;
    private String endTime;
    private List<Question> questions;
    private List<String> participants; // 参与考试的学生列表
    
    public ExamPaper(int id, String title, String subject, int duration, String startTime, String endTime, List<Question> questions) {
        this.id = id;
        this.title = title;
        this.subject = subject;
        this.duration = duration;
        this.startTime = startTime;
        this.endTime = endTime;
        this.questions = questions;
        this.participants = null;
    }
    
    // Getters and setters
    public int getId() {
        return id;
    }
    
    public void setId(int id) {
        this.id = id;
    }
    
    public String getTitle() {
        return title;
    }
    
    public void setTitle(String title) {
        this.title = title;
    }
    
    public String getSubject() {
        return subject;
    }
    
    public void setSubject(String subject) {
        this.subject = subject;
    }
    
    public int getDuration() {
        return duration;
    }
    
    public void setDuration(int duration) {
        this.duration = duration;
    }
    
    public String getStartTime() {
        return startTime;
    }
    
    public void setStartTime(String startTime) {
        this.startTime = startTime;
    }
    
    public String getEndTime() {
        return endTime;
    }
    
    public void setEndTime(String endTime) {
        this.endTime = endTime;
    }
    
    public List<Question> getQuestions() {
        return questions;
    }
    
    public void setQuestions(List<Question> questions) {
        this.questions = questions;
    }
    
    public List<String> getParticipants() {
        return participants;
    }
    
    public void setParticipants(List<String> participants) {
        this.participants = participants;
    }
}