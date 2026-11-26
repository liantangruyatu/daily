package manager;

import entity.Course;

import java.util.ArrayList;
import java.util.List;

public class CourseManager {
    private List<Course> courses;

    public CourseManager() {
        this.courses = new ArrayList<>();
        // 初始化一些示例数据
        courses.add(new Course("CS101", "Java程序设计", "计算机学院", "978-7-111-22334-5"));
        courses.add(new Course("CS201", "数据结构", "计算机学院", "978-7-121-33445-6"));
        courses.add(new Course("CS301", "操作系统", "计算机学院", "978-7-302-44556-7"));
    }

    public void addCourse(Course course) {
        courses.add(course);
    }

    public void removeCourse(String courseId) {
        courses.removeIf(course -> course.getCourseId().equals(courseId));
    }

    public void updateCourse(Course updatedCourse) {
        for (int i = 0; i < courses.size(); i++) {
            if (courses.get(i).getCourseId().equals(updatedCourse.getCourseId())) {
                courses.set(i, updatedCourse);
                break;
            }
        }
    }

    public Course findCourseById(String courseId) {
        for (Course course : courses) {
            if (course.getCourseId().equals(courseId)) {
                return course;
            }
        }
        return null;
    }

    public List<Course> getAllCourses() {
        return new ArrayList<>(courses);
    }

    public List<Course> searchCourses(String keyword) {
        List<Course> result = new ArrayList<>();
        for (Course course : courses) {
            if (course.getCourseName().contains(keyword) || 
                course.getDepartment().contains(keyword) ||
                course.getCourseId().contains(keyword)) {
                result.add(course);
            }
        }
        return result;
    }

    public void assignTextbook(String courseId, String textbookIsbn) {
        Course course = findCourseById(courseId);
        if (course != null) {
            course.setTextbookIsbn(textbookIsbn);
        }
    }
}