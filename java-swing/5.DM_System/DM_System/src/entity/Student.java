package entity;

public class Student {
    private String studentId;       // 学号
    private String name;            // 姓名
    private String className;       // 班级
    private String dormitoryNumber; // 入住宿舍
    private String bedNumber;       // 床位信息
    private String checkInDate;     // 入住日期
    
    public Student(String studentId, String name, String className) {
        this.studentId = studentId;
        this.name = name;
        this.className = className;
        this.dormitoryNumber = "";
        this.bedNumber = "";
        this.checkInDate = "";
    }
    
    // Getter和Setter方法
    public String getStudentId() {
        return studentId;
    }
    
    public void setStudentId(String studentId) {
        this.studentId = studentId;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getClassName() {
        return className;
    }
    
    public void setClassName(String className) {
        this.className = className;
    }
    
    public String getDormitoryNumber() {
        return dormitoryNumber;
    }
    
    public void setDormitoryNumber(String dormitoryNumber) {
        this.dormitoryNumber = dormitoryNumber;
    }
    
    public String getBedNumber() {
        return bedNumber;
    }
    
    public void setBedNumber(String bedNumber) {
        this.bedNumber = bedNumber;
    }
    
    public String getCheckInDate() {
        return checkInDate;
    }
    
    public void setCheckInDate(String checkInDate) {
        this.checkInDate = checkInDate;
    }
    
    @Override
    public String toString() {
        return "学生{" +
                "学号='" + studentId + '\'' +
                ", 姓名='" + name + '\'' +
                ", 班级='" + className + '\'' +
                ", 宿舍='" + dormitoryNumber + '\'' +
                ", 床位='" + bedNumber + '\'' +
                ", 入住日期='" + checkInDate + '\'' +
                '}';
    }
}