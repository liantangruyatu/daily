import java.util.List;

public class Question {
    private int id;
    private String subject;
    private String chapter;
    private DifficultyLevel difficulty;
    private QuestionType type;
    private String content;
    private List<String> options; // 选项列表
    private List<String> correctAnswers; // 正确答案列表（对于多选题）
    private String correctAnswer; // 正确答案（对于单选题和判断题）
    
    public enum QuestionType {
        SINGLE_CHOICE("单选题"),
        MULTIPLE_CHOICE("多选题"),
        TRUE_FALSE("判断题");
        
        private final String displayName;
        
        QuestionType(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
    
    public enum DifficultyLevel {
        EASY("简单"),
        MEDIUM("中等"),
        HARD("困难");
        
        private final String displayName;
        
        DifficultyLevel(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
    
    public Question(int id, String subject, String chapter, DifficultyLevel difficulty, 
                   QuestionType type, String content, List<String> options, String correctAnswer) {
        this.id = id;
        this.subject = subject;
        this.chapter = chapter;
        this.difficulty = difficulty;
        this.type = type;
        this.content = content;
        this.options = options;
        this.correctAnswer = correctAnswer;
        this.correctAnswers = null; // 单选题和判断题使用correctAnswer字段
    }
    
    public Question(int id, String subject, String chapter, DifficultyLevel difficulty, 
                   QuestionType type, String content, List<String> options, List<String> correctAnswers) {
        this.id = id;
        this.subject = subject;
        this.chapter = chapter;
        this.difficulty = difficulty;
        this.type = type;
        this.content = content;
        this.options = options;
        this.correctAnswers = correctAnswers;
        this.correctAnswer = null; // 多选题使用correctAnswers字段
    }
    
    // Getters and setters
    public int getId() {
        return id;
    }
    
    public void setId(int id) {
        this.id = id;
    }
    
    public String getSubject() {
        return subject;
    }
    
    public void setSubject(String subject) {
        this.subject = subject;
    }
    
    public String getChapter() {
        return chapter;
    }
    
    public void setChapter(String chapter) {
        this.chapter = chapter;
    }
    
    public DifficultyLevel getDifficulty() {
        return difficulty;
    }
    
    public void setDifficulty(DifficultyLevel difficulty) {
        this.difficulty = difficulty;
    }
    
    public QuestionType getType() {
        return type;
    }
    
    public void setType(QuestionType type) {
        this.type = type;
    }
    
    public String getContent() {
        return content;
    }
    
    public void setContent(String content) {
        this.content = content;
    }
    
    public List<String> getOptions() {
        return options;
    }
    
    public void setOptions(List<String> options) {
        this.options = options;
    }
    
    public String getCorrectAnswer() {
        return correctAnswer;
    }
    
    public void setCorrectAnswer(String correctAnswer) {
        this.correctAnswer = correctAnswer;
    }
    
    public List<String> getCorrectAnswers() {
        return correctAnswers;
    }
    
    public void setCorrectAnswers(List<String> correctAnswers) {
        this.correctAnswers = correctAnswers;
    }
}