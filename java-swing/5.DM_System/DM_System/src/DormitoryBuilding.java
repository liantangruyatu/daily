public class DormitoryBuilding {
    private String buildingNumber;  // 楼号
    private int floorCount;         // 楼层数
    private int totalRooms;         // 房间总数
    
    public DormitoryBuilding(String buildingNumber, int floorCount, int totalRooms) {
        this.buildingNumber = buildingNumber;
        this.floorCount = floorCount;
        this.totalRooms = totalRooms;
    }
    
    // Getter和Setter方法
    public String getBuildingNumber() {
        return buildingNumber;
    }
    
    public void setBuildingNumber(String buildingNumber) {
        this.buildingNumber = buildingNumber;
    }
    
    public int getFloorCount() {
        return floorCount;
    }
    
    public void setFloorCount(int floorCount) {
        this.floorCount = floorCount;
    }
    
    public int getTotalRooms() {
        return totalRooms;
    }
    
    public void setTotalRooms(int totalRooms) {
        this.totalRooms = totalRooms;
    }
    
    @Override
    public String toString() {
        return "宿舍楼{" +
                "楼号='" + buildingNumber + '\'' +
                ", 楼层数=" + floorCount +
                ", 房间总数=" + totalRooms +
                '}';
    }
}