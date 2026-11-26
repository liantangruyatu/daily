package nuc.ss.chap08.manager;

import nuc.ss.chap08.pojo.Comment;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class CommentManager {
    private static CommentManager instance;
    private Map<String, List<Comment>> bookComments;

    private CommentManager() {
        bookComments = new HashMap<>();
    }

    public static CommentManager getInstance() {
        if (instance == null) {
            instance = new CommentManager();
        }
        return instance;
    }

    public void addComment(Comment comment) {
        String bookId = comment.getBookId();
        if (!bookComments.containsKey(bookId)) {
            bookComments.put(bookId, new ArrayList<>());
        }
        bookComments.get(bookId).add(comment);
    }

    public List<Comment> getComments(String bookId) {
        return bookComments.getOrDefault(bookId, new ArrayList<>());
    }

    public int getCommentCount(String bookId) {
        return bookComments.getOrDefault(bookId, new ArrayList<>()).size();
    }

    public double getAverageRating(String bookId) {
        List<Comment> comments = getComments(bookId);
        if (comments.isEmpty()) {
            return 0.0;
        }
        int sum = 0;
        for (Comment comment : comments) {
            sum += comment.getRating();
        }
        return (double) sum / comments.size();
    }
}