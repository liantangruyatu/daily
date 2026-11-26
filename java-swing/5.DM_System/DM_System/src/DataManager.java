import entity.Room;
import entity.Student;

import java.util.ArrayList;
import java.util.List;

public class DataManager {
    private static DataManager instance;
    private List<DormitoryBuilding> dormitoryBuildings;
    private List<Room> rooms;
    private List<Student> students;
    
    private DataManager() {
        dormitoryBuildings = new ArrayList<>();
        rooms = new ArrayList<>();
        students = new ArrayList<>();
        
        // 初始化一些示例数据
        initializeSampleData();
    }
    
    public static DataManager getInstance() {
        if (instance == null) {
            instance = new DataManager();
        }
        return instance;
    }
    
    private void initializeSampleData() {
        // 添加示例宿舍楼
        dormitoryBuildings.add(new DormitoryBuilding("1", 6, 120));
        dormitoryBuildings.add(new DormitoryBuilding("2", 6, 120));
        dormitoryBuildings.add(new DormitoryBuilding("3", 5, 100));
        
        // 添加示例房间
        rooms.add(new Room("1-101", 4, "空调, 热水器, 独立卫生间"));
        rooms.add(new Room("1-102", 4, "空调, 热水器"));
        rooms.add(new Room("2-201", 6, "空调, 热水器, 独立卫生间, 阳台"));
        rooms.add(new Room("3-301", 4, "空调, 热水器"));
        
        // 添加示例学生
        students.add(new Student("2021001", "张三", "计算机1班"));
        students.add(new Student("2021002", "李四", "计算机1班"));
        students.add(new Student("2021003", "王五", "计算机2班"));
    }
    
    // 宿舍楼管理方法
    public List<DormitoryBuilding> getDormitoryBuildings() {
        return dormitoryBuildings;
    }
    
    public void addDormitoryBuilding(DormitoryBuilding building) {
        dormitoryBuildings.add(building);
    }
    
    public void removeDormitoryBuilding(String buildingNumber) {
        dormitoryBuildings.removeIf(building -> building.getBuildingNumber().equals(buildingNumber));
    }
    
    public DormitoryBuilding findDormitoryBuilding(String buildingNumber) {
        return dormitoryBuildings.stream()
                .filter(building -> building.getBuildingNumber().equals(buildingNumber))
                .findFirst()
                .orElse(null);
    }
    
    // 房间管理方法
    public List<Room> getRooms() {
        return rooms;
    }
    
    public void addRoom(Room room) {
        rooms.add(room);
    }
    
    public void removeRoom(String roomNumber) {
        rooms.removeIf(room -> room.getRoomNumber().equals(roomNumber));
    }
    
    public Room findRoom(String roomNumber) {
        return rooms.stream()
                .filter(room -> room.getRoomNumber().equals(roomNumber))
                .findFirst()
                .orElse(null);
    }
    
    // 学生管理方法
    public List<Student> getStudents() {
        return students;
    }
    
    public void addStudent(Student student) {
        students.add(student);
    }
    
    public void removeStudent(String studentId) {
        students.removeIf(student -> student.getStudentId().equals(studentId));
    }
    
    public Student findStudent(String studentId) {
        return students.stream()
                .filter(student -> student.getStudentId().equals(studentId))
                .findFirst()
                .orElse(null);
    }
    
    // 入住相关方法
    public boolean assignRoomToStudent(String studentId, String roomNumber) {
        Student student = findStudent(studentId);
        Room room = findRoom(roomNumber);
        
        if (student != null && room != null && room.addStudent(student)) {
            // 更新学生住宿信息
            String[] roomParts = roomNumber.split("-");
            student.setDormitoryNumber(roomParts[0]);
            student.setBedNumber(roomNumber + "-" + (room.getOccupants().size())); // 简化床位号
            return true;
        }
        return false;
    }
    
    public boolean checkOutStudent(String studentId) {
        Student student = findStudent(studentId);
        if (student != null) {
            // 找到学生所在的房间并移除学生
            for (Room room : rooms) {
                if (room.getOccupants().contains(student)) {
                    room.removeStudent(student);
                    // 清空学生住宿信息
                    student.setDormitoryNumber("");
                    student.setBedNumber("");
                    student.setCheckInDate("");
                    return true;
                }
            }
        }
        return false;
    }
    
    // 获取空闲房间
    public List<Room> getAvailableRooms() {
        List<Room> availableRooms = new ArrayList<>();
        for (Room room : rooms) {
            if (!room.isOccupied() && room.getOccupants().size() < room.getBedCount()) {
                availableRooms.add(room);
            }
        }
        return availableRooms;
    }
}