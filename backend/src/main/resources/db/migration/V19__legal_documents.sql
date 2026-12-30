INSERT INTO legal_documents (doc_type, title, content_html)
VALUES ('COOKIE_POLICY','Cookie Policy',''), ('DISCLAIMER','Disclaimer','')
ON CONFLICT (doc_type) DO NOTHING;
