package nuc.ss.chap08.pojo;

public class User {

    private String id;
    private String name;
    private String password;
    private String type;
    private char sex;
    private String city;

    public User(String name, String password, String type) {
        this.id = id;
        this.name = name;
        this.password = password;
        this.type = type;
    }

    public User(String id, String name, String password, String type, char sex, String city) {
        this.id = id;
        this.name = name;
        this.password = password;
        this.type = type;
        this.sex = sex;
        this.city = city;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getPassword() {
        return password;
    }

    public String getType() {
        return type;
    }

    public char getSex() {
        return sex;
    }

    public String getCity() {
        return city;
    }

}