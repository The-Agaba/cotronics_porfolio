package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "blog_comments")
public class BlogComment extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "post_id", nullable = false) private Long postId;
    @Column(name = "author_name", nullable = false) private String authorName;
    @Column(name = "author_email", nullable = false) private String authorEmail;
    private String website;
    @Column(name = "comment_text", nullable = false, columnDefinition = "TEXT") private String commentText;
    @Column(name = "is_approved", nullable = false) private boolean approved = false;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name = "owner_hash") private String ownerHash;
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name = "deletion_reason") private String deletionReason;

    public boolean isDeleted() { return deletionReason != null; }
    public void remove(String reason) {
        deletionReason = reason.strip();
        commentText = "Deleted";
        website = null;
    }
    public String displayText(String owner) {
        return isDeleted() && ownedBy(owner) ? "Deleted (" + deletionReason + ")" : commentText;
    }

    @Version private long revision;

    public long getRevision() { return revision; }
    public boolean ownedBy(String hash) { return hash != null && hash.equals(ownerHash); }
    public void setOwnerHash(String hash) { this.ownerHash = hash; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getPostId() { return postId; }
    public void setPostId(Long postId) { this.postId = postId; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public String getAuthorEmail() { return authorEmail; }
    public void setAuthorEmail(String authorEmail) { this.authorEmail = authorEmail; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public String getCommentText() { return commentText; }
    public void setCommentText(String commentText) { this.commentText = commentText; }
    public boolean isApproved() { return approved; }
    public void setApproved(boolean approved) { this.approved = approved; }
}
