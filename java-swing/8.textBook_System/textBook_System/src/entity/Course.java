package entity;

public class Course {
    private String courseId;
    private String courseName;
    private String department;
    private String textbookIsbn; // 关联教材的ISBN

    public Course(String courseId, String courseName, String department, String textbookIsbn) {
        this.courseId = courseId;
        this.courseName = courseName;
        this.department = department;
        this.textbookIsbn = textbookIsbn;
    }

    // Getters and Setters
    public String getCourseId() {
        return courseId;
    }

    public void setCourseId(String courseId) {
        this.courseId = courseId;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getTextbookIsbn() {
        return textbookIsbn;
    }

    public void setTextbookIsbn(String textbookIsbn) {
        this.textbookIsbn = textbookIsbn;
    }

    @Override
    public String toString() {
        return "Course{" +
                "courseId='" + courseId + '\'' +
                ", courseName='" + courseName + '\'' +
                ", department='" + department + '\'' +
                ", textbookIsbn='" + textbookIsbn + '\'' +
                '}';
    }
}