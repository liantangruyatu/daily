package nuc.ss.chap08.pojo;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

public class Comment {
    private String bookId;
    private String userName;
    private String content;
    private int rating;
    private List<String> imagePaths;
    private Date createTime;

    public Comment(String bookId, String userName, String content, int rating) {
        this.bookId = bookId;
        this.userName = userName;
        this.content = content;
        this.rating = rating;
        this.imagePaths = new ArrayList<>();
        this.createTime = new Date();
    }

    public String getBookId() {
        return bookId;
    }

    public String getUserName() {
        return userName;
    }

    public String getContent() {
        return content;
    }

    public int getRating() {
        return rating;
    }

    public List<String> getImagePaths() {
        return imagePaths;
    }

    public void addImagePath(String path) {
        this.imagePaths.add(path);
    }

    public Date getCreateTime() {
        return createTime;
    }

    @Override
    public String toString() {
        return userName + " - " + rating + "星 - " + content;
    }
}