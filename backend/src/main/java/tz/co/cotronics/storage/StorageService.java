package tz.co.cotronics.storage;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface StorageService {
    StoredFile store(MultipartFile file, MultipartFile small, MultipartFile large, int width);
    Resource loadAsResource(String storagePath);
    void delete(String storagePath);

    record StoredFile(String filename, String storagePath, String publicUrl, String mimeType, long sizeBytes) {}
}
