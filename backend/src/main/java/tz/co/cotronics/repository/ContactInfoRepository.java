package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.ContactInfo;

public interface ContactInfoRepository extends JpaRepository<ContactInfo, Long> {}
