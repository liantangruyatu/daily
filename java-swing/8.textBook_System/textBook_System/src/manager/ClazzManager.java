package manager;

import entity.Clazz;

import java.util.ArrayList;
import java.util.List;

public class ClazzManager {
    private List<Clazz> classes;

    public ClazzManager() {
        this.classes = new ArrayList<>();
        // 初始化一些示例数据
        classes.add(new Clazz("CS2021-1", "计算机科学与技术", "2021", 40, "张老师"));
        classes.add(new Clazz("CS2021-2", "软件工程", "2021", 38, "李老师"));
        classes.add(new Clazz("EE2022-1", "电子信息工程", "2022", 35, "王老师"));
    }

    public void addClass(Clazz clazz) {
        classes.add(clazz);
    }

    public void removeClass(String classId) {
        classes.removeIf(clazz -> clazz.getClassId().equals(classId));
    }

    public void updateClass(Clazz updatedClass) {
        for (int i = 0; i < classes.size(); i++) {
            if (classes.get(i).getClassId().equals(updatedClass.getClassId())) {
                classes.set(i, updatedClass);
                break;
            }
        }
    }

    public Clazz findClassById(String classId) {
        for (Clazz clazz : classes) {
            if (clazz.getClassId().equals(classId)) {
                return clazz;
            }
        }
        return null;
    }

    public List<Clazz> getAllClasses() {
        return new ArrayList<>(classes);
    }

    public List<Clazz> searchClasses(String keyword) {
        List<Clazz> result = new ArrayList<>();
        for (Clazz clazz : classes) {
            if (clazz.getClassId().contains(keyword) || 
                clazz.getMajor().contains(keyword) ||
                clazz.getGrade().contains(keyword) ||
                clazz.getCounselor().contains(keyword)) {
                result.add(clazz);
            }
        }
        return result;
    }
}