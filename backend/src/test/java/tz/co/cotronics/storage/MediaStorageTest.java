package tz.co.cotronics.storage;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import java.nio.file.Path;
import static org.junit.jupiter.api.Assertions.*;

class MediaStorageTest {
    @Test
    void preservesOriginalAndRemovesVariants(@TempDir Path dir) throws Exception {
        var storage = new LocalDiskStorageService(dir.toString(), dir.toString());
        var file = new MockMultipartFile("file", "photo.jpg", "image/jpeg", new byte[]{-1,-40,-1,0});
        var preview = new MockMultipartFile("preview", "copy.webp", "image/webp", "RIFF0000WEBP".getBytes());
        assertThrows(IllegalArgumentException.class, () -> storage.store(file, file, null, 900));
        var original = storage.store(file, null, null, 0);
        assertTrue(original.filename().endsWith(".jpg"));
        var path = storage.store(file, preview, preview, 1440).storagePath();
        assertTrue(path.endsWith(".r1440.jpg"));
        assertArrayEquals(file.getBytes(), storage.loadAsResource(path).getContentAsByteArray());
        assertNotNull(storage.loadAsResource(path + ".small.webp"));
        assertNotNull(storage.loadAsResource(path + ".large.webp"));
        storage.delete(path);
        assertNull(storage.loadAsResource(path));
        assertNull(storage.loadAsResource(path + ".small.webp"));
        assertNull(storage.loadAsResource(path + ".large.webp"));
    }
}
