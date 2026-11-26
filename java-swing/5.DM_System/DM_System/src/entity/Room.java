package entity;

import java.util.ArrayList;
import java.util.List;

public class Room {
    private String roomNumber;      // 房间号
    private int bedCount;           // 床位数量
    private boolean occupied;       // 入住状态
    private String facilities;      // 设施信息
    private List<Student> occupants; // 房间内的学生
    
    public Room(String roomNumber, int bedCount, String facilities) {
        this.roomNumber = roomNumber;
        this.bedCount = bedCount;
        this.facilities = facilities;
        this.occupied = false;
        this.occupants = new ArrayList<>();
    }
    
    // Getter和Setter方法
    public String getRoomNumber() {
        return roomNumber;
    }
    
    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }
    
    public int getBedCount() {
        return bedCount;
    }
    
    public void setBedCount(int bedCount) {
        this.bedCount = bedCount;
    }
    
    public boolean isOccupied() {
        return occupied;
    }
    
    public void setOccupied(boolean occupied) {
        this.occupied = occupied;
    }
    
    public String getFacilities() {
        return facilities;
    }
    
    public void setFacilities(String facilities) {
        this.facilities = facilities;
    }
    
    public List<Student> getOccupants() {
        return occupants;
    }
    
    public void setOccupants(List<Student> occupants) {
        this.occupants = occupants;
    }
    
    // 添加学生到房间
    public boolean addStudent(Student student) {
        if (occupants.size() < bedCount) {
            occupants.add(student);
            if (occupants.size() == bedCount) {
                occupied = true;
            }
            return true;
        }
        return false;
    }
    
    // 从房间移除学生
    public boolean removeStudent(Student student) {
        boolean removed = occupants.remove(student);
        if (occupants.isEmpty()) {
            occupied = false;
        }
        return removed;
    }
    
    @Override
    public String toString() {
        return "房间{" +
                "房间号='" + roomNumber + '\'' +
                ", 床位数=" + bedCount +
                ", 入住状态=" + (occupied ? "已入住" : "空闲") +
                ", 设施='" + facilities + '\'' +
                ", 入住人数=" + occupants.size() +
                '}';
    }
}