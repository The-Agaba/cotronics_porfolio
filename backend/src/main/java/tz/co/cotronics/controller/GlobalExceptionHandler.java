package tz.co.cotronics.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import tz.co.cotronics.dto.ApiError;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> unexpected(Exception ex, jakarta.servlet.http.HttpServletRequest request) {
        request.setAttribute("issueType", ex.getClass().getSimpleName());
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        String message = "We could not complete this request. Please try again shortly.";
        if (ex instanceof org.springframework.web.multipart.MaxUploadSizeExceededException) {
            status = HttpStatus.PAYLOAD_TOO_LARGE;
            message = "Please choose a file smaller than 5 MB.";
        } else if (ex instanceof org.springframework.dao.DataIntegrityViolationException
                || ex instanceof org.springframework.dao.OptimisticLockingFailureException) {
            status = HttpStatus.CONFLICT;
            message = "This entry conflicts with an existing change. Refresh and check your details.";
        } else if (ex instanceof java.util.NoSuchElementException) {
            status = HttpStatus.NOT_FOUND;
            message = "This item could not be found.";
        } else if (ex instanceof org.springframework.http.converter.HttpMessageNotReadableException
                || ex instanceof org.springframework.beans.TypeMismatchException) {
            status = HttpStatus.BAD_REQUEST;
            message = "Check your entries and try again.";
        } else if (ex instanceof org.springframework.web.ErrorResponse response && response.getStatusCode().is4xxClientError()) {
            status = HttpStatus.valueOf(response.getStatusCode().value());
            message = "We could not find or open that resource.";
        }
        return ResponseEntity.status(status).body(new ApiError(status.value(), status.getReasonPhrase(), message, Map.of(), Instant.now()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fields = new HashMap<>();
        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            fields.put(fe.getField(), fe.getDefaultMessage());
        }
        return ResponseEntity.badRequest().body(
            new ApiError(400, "Validation Failed", "Please check the highlighted fields", fields, Instant.now())
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiError> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(
            new ApiError(400, "Bad Request", ex.getClass() == IllegalArgumentException.class && ex.getMessage() != null
                && ex.getMessage().length() < 160 && !ex.getMessage().contains("\n") ? ex.getMessage() : "Please check your entries.", Map.of(), Instant.now())
        );
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiError> handleForbidden(AccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
            new ApiError(403, "Forbidden", "Insufficient permissions", Map.of(), Instant.now())
        );
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiError> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
            new ApiError(404, "Not Found", ex.getMessage(), Map.of(), Instant.now())
        );
    }
}
