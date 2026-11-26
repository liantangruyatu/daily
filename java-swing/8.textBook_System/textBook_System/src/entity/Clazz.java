package entity;

public class Clazz {
    private String classId;
    private String major;
    private String grade;
    private int studentCount;
    private String counselor;

    public Clazz(String classId, String major, String grade, int studentCount, String counselor) {
        this.classId = classId;
        this.major = major;
        this.grade = grade;
        this.studentCount = studentCount;
        this.counselor = counselor;
    }

    // Getters and Setters
    public String getClassId() {
        return classId;
    }

    public void setClassId(String classId) {
        this.classId = classId;
    }

    public String getMajor() {
        return major;
    }

    public void setMajor(String major) {
        this.major = major;
    }

    public String getGrade() {
        return grade;
    }

    public void setGrade(String grade) {
        this.grade = grade;
    }

    public int getStudentCount() {
        return studentCount;
    }

    public void setStudentCount(int studentCount) {
        this.studentCount = studentCount;
    }

    public String getCounselor() {
        return counselor;
    }

    public void setCounselor(String counselor) {
        this.counselor = counselor;
    }

    @Override
    public String toString() {
        return "Clazz{" +
                "classId='" + classId + '\'' +
                ", major='" + major + '\'' +
                ", grade='" + grade + '\'' +
                ", studentCount=" + studentCount +
                ", counselor='" + counselor + '\'' +
                '}';
    }
}