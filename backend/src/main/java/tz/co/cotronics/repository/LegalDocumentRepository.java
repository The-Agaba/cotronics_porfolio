package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.LegalDocument;

import java.util.Optional;

public interface LegalDocumentRepository extends JpaRepository<LegalDocument, Long> {
    Optional<LegalDocument> findByDocType(String docType);
}
