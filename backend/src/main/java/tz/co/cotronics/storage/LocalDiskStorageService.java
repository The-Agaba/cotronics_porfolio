package tz.co.cotronics.storage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.PathResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.UUID;

@Service
public class LocalDiskStorageService implements StorageService {

    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
        "image/png", "image/jpeg", "image/webp", "image/gif"
    );
    private static final long MAX_SIZE_BYTES = 5L * 1024 * 1024;

    private final Path uploadRoot;
    private final Path seedRoot;

    public LocalDiskStorageService(
            @Value("${app.storage.local-dir:./uploads}") String localDir,
            @Value("${app.storage.seed-dir:../media/seed}") String seedDir) {
        this.uploadRoot = Paths.get(localDir).toAbsolutePath().normalize();
        this.seedRoot = Paths.get(seedDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException e) {
            throw new IllegalStateException("Could not initialize upload directory", e);
        }
    }

    @Override
    public StoredFile store(MultipartFile file, MultipartFile small, MultipartFile large, int width) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new IllegalArgumentException("Image exceeds the maximum allowed size of 5 MB");
        }
        String declaredContentType = normalizeContentType(file.getContentType());
        if (declaredContentType == null || !ALLOWED_MIME_TYPES.contains(declaredContentType)) {
            throw new IllegalArgumentException("Unsupported image type. Use PNG, JPEG, WebP, or GIF");
        }
        String contentType = detectContentType(file);
        if (!declaredContentType.equals(contentType)) {
            throw new IllegalArgumentException("The uploaded image type does not match its file contents");
        }
        String ext = extensionForMime(contentType);
        if (small != null || large != null) {
            if (small == null || width <= 480 || width > 1440 ||
                    !(contentType.equals("image/png") || contentType.equals("image/jpeg"))) {
                throw new IllegalArgumentException("Invalid image preview");
            }
            validatePreview(small, 160 * 1024);
            if (large != null) validatePreview(large, 640 * 1024);
        }
        // s = thumbnail and original, r = thumbnail and full display copy.
        String suffix = small == null ? "" : (large == null ? ".s" : ".r") + width;
        String uuidName = UUID.randomUUID() + suffix + ext;
        Path target = uploadRoot.resolve(uuidName).normalize();
        if (!target.startsWith(uploadRoot)) {
            throw new SecurityException("Invalid storage path");
        }
        try {
            copy(file, target);
            if (small != null) copy(small, uploadRoot.resolve(uuidName + ".small.webp"));
            if (large != null) copy(large, uploadRoot.resolve(uuidName + ".large.webp"));
        } catch (IOException e) {
            delete("uploads/" + uuidName);
            throw new IllegalStateException("Failed to store uploaded file", e);
        }
        return new StoredFile(
            uuidName,
            "uploads/" + uuidName,
            "/api/public/media/uploads/" + uuidName,
            contentType,
            file.getSize()
        );
    }

    private void copy(MultipartFile file, Path path) throws IOException {
        try (InputStream input = file.getInputStream()) {
            Files.copy(input, path);
        }
    }

    private void validatePreview(MultipartFile preview, long limit) {
        if (preview.isEmpty() || preview.getSize() > limit || !"image/webp".equals(detectContentType(preview))) {
            throw new IllegalArgumentException("Invalid WebP preview");
        }
    }

    @Override
    public Resource loadAsResource(String storagePath) {
        if (storagePath == null || storagePath.contains("..")) {
            throw new SecurityException("Invalid media path");
        }
        Path resolved;
        if (storagePath.startsWith("seed/")) {
            String rel = storagePath.substring("seed/".length());
            resolved = seedRoot.resolve(rel).normalize();
            if (!resolved.startsWith(seedRoot)) {
                throw new SecurityException("Invalid seed media path");
            }
        } else if (storagePath.startsWith("uploads/")) {
            String rel = storagePath.substring("uploads/".length());
            resolved = uploadRoot.resolve(rel).normalize();
            if (!resolved.startsWith(uploadRoot)) {
                throw new SecurityException("Invalid upload media path");
            }
        } else {
            throw new IllegalArgumentException("Unknown media namespace");
        }
        if (!Files.exists(resolved) || !Files.isReadable(resolved)) {
            return null;
        }
        return new PathResource(resolved);
    }

    @Override
    public void delete(String storagePath) {
        if (storagePath == null || !storagePath.startsWith("uploads/") || storagePath.contains("..")) {
            return;
        }
        Path resolved = uploadRoot.resolve(storagePath.substring("uploads/".length())).normalize();
        if (resolved.startsWith(uploadRoot)) {
            try {
                Files.deleteIfExists(resolved);
                Files.deleteIfExists(resolved.resolveSibling(resolved.getFileName() + ".small.webp"));
                Files.deleteIfExists(resolved.resolveSibling(resolved.getFileName() + ".large.webp"));
            } catch (IOException ignored) {
            }
        }
    }

    private String extensionForMime(String mime) {
        return switch (mime) {
            case "image/png" -> ".png";
            case "image/jpeg" -> ".jpg";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> "";
        };
    }

    private String normalizeContentType(String contentType) {
        if (contentType == null || contentType.isBlank()) {
            return null;
        }
        String normalized = contentType.toLowerCase().split(";", 2)[0].trim();
        return "image/jpg".equals(normalized) ? "image/jpeg" : normalized;
    }

    private String detectContentType(MultipartFile file) {
        try (InputStream input = file.getInputStream()) {
            byte[] header = input.readNBytes(12);
            if (startsWith(header, new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A})) {
                return "image/png";
            }
            if (header.length >= 3 && (header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8 && (header[2] & 0xFF) == 0xFF) {
                return "image/jpeg";
            }
            if (header.length >= 3 && header[0] == 'G' && header[1] == 'I' && header[2] == 'F') {
                return "image/gif";
            }
            if (header.length >= 12 && header[0] == 'R' && header[1] == 'I' && header[2] == 'F' && header[3] == 'F'
                    && header[8] == 'W' && header[9] == 'E' && header[10] == 'B' && header[11] == 'P') {
                return "image/webp";
            }
            throw new IllegalArgumentException("The uploaded file is not a supported image");
        } catch (IOException e) {
            throw new IllegalArgumentException("Could not inspect the uploaded image", e);
        }
    }

    private boolean startsWith(byte[] value, byte[] prefix) {
        if (value.length < prefix.length) {
            return false;
        }
        for (int index = 0; index < prefix.length; index++) {
            if (value[index] != prefix[index]) {
                return false;
            }
        }
        return true;
    }
}
