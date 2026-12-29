package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "legal_documents")
public class LegalDocument extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "doc_type", nullable = false, unique = true) private String docType;
    @Column(nullable = false) private String title;
    @Column(name = "content_html", nullable = false, columnDefinition = "TEXT") private String contentHtml;
    @Column(name = "copyright_text") private String copyrightText;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDocType() { return docType; }
    public void setDocType(String docType) { this.docType = docType; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getContentHtml() { return contentHtml; }
    public void setContentHtml(String contentHtml) { this.contentHtml = contentHtml; }
    public String getCopyrightText() { return copyrightText; }
    public void setCopyrightText(String copyrightText) { this.copyrightText = copyrightText; }
}
