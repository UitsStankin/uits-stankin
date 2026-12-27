package ru.stankin.uits.common.exception;

import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.TypeMismatchException;
import org.springframework.dao.ConcurrencyFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.InvalidDataAccessApiUsageException;
import org.springframework.data.core.PropertyReferenceException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AccountStatusException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.sql.SQLException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final String INVALID_BYTE_SEQUENCE_SQL_STATE = "22021";

    @Override
    protected @Nullable ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
                                                                            HttpHeaders headers,
                                                                            HttpStatusCode status,
                                                                            WebRequest request) {
        List<FieldError> fieldErrors = ex.getBindingResult().getFieldErrors();
        Map<String, List<String>> errors = new HashMap<>();

        for (FieldError fieldError : fieldErrors) {
            if (!errors.containsKey(fieldError.getField())) {
                errors.put(fieldError.getField(), new ArrayList<>());
            }
            errors.get(fieldError.getField()).add(fieldError.getDefaultMessage());
        }

        ProblemDetail problem = problemDetail(HttpStatus.BAD_REQUEST, "Ошибка валидации.");
        problem.setTitle("Ошибка валидации");
        problem.setProperty("errors", errors);

        return ResponseEntity.of(problem).build();
    }

    @Override
    protected @Nullable ResponseEntity<Object> handleMissingServletRequestParameter(MissingServletRequestParameterException ex,
                                                                                    HttpHeaders headers,
                                                                                    HttpStatusCode status,
                                                                                    WebRequest request) {
        return ResponseEntity.of(problemDetail(HttpStatus.BAD_REQUEST,
                "Не передан обязательный параметр «" + ex.getParameterName() + "».")).build();
    }

    @Override
    protected @Nullable ResponseEntity<Object> handleMissingServletRequestPart(MissingServletRequestPartException ex,
                                                                               HttpHeaders headers,
                                                                               HttpStatusCode status,
                                                                               WebRequest request) {
        return ResponseEntity.of(problemDetail(HttpStatus.BAD_REQUEST,
                "Не передана обязательная часть запроса «" + ex.getRequestPartName() + "».")).build();
    }

    @Override
    protected @Nullable ResponseEntity<Object> handleTypeMismatch(TypeMismatchException ex,
                                                                  HttpHeaders headers,
                                                                  HttpStatusCode status,
                                                                  WebRequest request) {
        String detail = ex.getPropertyName() == null
                ? "Неверное значение параметра запроса."
                : "Параметр «" + ex.getPropertyName() + "» имеет неверное значение.";

        return ResponseEntity.of(problemDetail(HttpStatus.BAD_REQUEST, detail)).build();
    }

    @Override
    protected @Nullable ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException ex,
                                                                            HttpHeaders headers,
                                                                            HttpStatusCode status,
                                                                            WebRequest request) {
        return ResponseEntity.of(problemDetail(HttpStatus.BAD_REQUEST,
                "Тело запроса не удалось прочитать: проверьте формат JSON и допустимые значения полей.")).build();
    }

    @ExceptionHandler(InvalidOldPasswordException.class)
    public ProblemDetail handleInvalidOldPassword(InvalidOldPasswordException ex) {
        return problemDetail(HttpStatus.BAD_REQUEST, "Старый пароль введён неверно.");
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail handleAccessDenied(AccessDeniedException ex) {
        return problemDetail(HttpStatus.FORBIDDEN, "Недостаточно прав.");
    }

    @ExceptionHandler(NotFoundException.class)
    public ProblemDetail handleNotFound(NotFoundException ex) {
        return problemDetail(HttpStatus.NOT_FOUND, "Ресурс не найден.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail handleDataIntegrityViolation(DataIntegrityViolationException ex) {
        if (hasSqlState(ex, INVALID_BYTE_SEQUENCE_SQL_STATE)) {
            return invalidCharacters();
        }

        return problemDetail(HttpStatus.CONFLICT, "Конфликт данных.");
    }

    @ExceptionHandler(InternalAuthenticationServiceException.class)
    public ProblemDetail handleInternalAuthenticationService(InternalAuthenticationServiceException ex) {
        return hasSqlState(ex, INVALID_BYTE_SEQUENCE_SQL_STATE) ? invalidCharacters() : handleUnexpected(ex);
    }

    @ExceptionHandler(MultipartException.class)
    public ProblemDetail handleMultipart(MultipartException ex) {
        return problemDetail(HttpStatus.BAD_REQUEST, "Запрос должен быть multipart/form-data и содержать файл.");
    }

    @Override
    protected @Nullable ResponseEntity<Object> handleNoResourceFoundException(NoResourceFoundException ex,
                                                                              HttpHeaders headers,
                                                                              HttpStatusCode status,
                                                                              WebRequest request) {
        return ResponseEntity.of(problemDetail(HttpStatus.NOT_FOUND, "Ресурс не найден.")).build();
    }

    @ExceptionHandler(ConcurrencyFailureException.class)
    public ProblemDetail handleConcurrencyFailure(ConcurrencyFailureException ex) {
        log.warn("Конкурентное изменение данных: {}", ex.getMessage());

        return problemDetail(HttpStatus.CONFLICT, "Данные изменены другим запросом. Повторите попытку.");
    }

    @ExceptionHandler({BadCredentialsException.class, AccountStatusException.class})
    public ProblemDetail handleAuthenticationFailure(AuthenticationException ex) {
        log.warn("Отказ в аутентификации: {}", ex.getClass().getSimpleName());

        return problemDetail(HttpStatus.UNAUTHORIZED, "Неверный логин или пароль.");
    }

    @ExceptionHandler(InvalidRefreshTokenException.class)
    public ProblemDetail handleInvalidRefreshToken(InvalidRefreshTokenException ex) {
        log.warn("Отказ в обновлении сессии: {}", ex.getMessage());

        return problemDetail(HttpStatus.UNAUTHORIZED, "Сессия недействительна. Требуется повторный вход.");
    }

    @ExceptionHandler(PropertyReferenceException.class)
    public ProblemDetail handlePropertyReference(PropertyReferenceException ex) {
        return problemDetail(HttpStatus.BAD_REQUEST,
                "Неизвестное поле сортировки: " + ex.getPropertyName() + ".");
    }

    @ExceptionHandler(InvalidDataAccessApiUsageException.class)
    public ProblemDetail handleInvalidDataAccessApiUsage(InvalidDataAccessApiUsageException ex) {
        String message = ex.getMessage();
        if (message != null && message.startsWith("Sort expression")) {
            return problemDetail(HttpStatus.BAD_REQUEST, "Недопустимое поле сортировки.");
        }
        if (message != null && message.startsWith("Page offset exceeds")) {
            return problemDetail(HttpStatus.BAD_REQUEST, "Слишком большой номер страницы.");
        }
        return handleUnexpected(ex);
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail handleUnexpected(Exception ex) {
        log.error("Необработанное исключение", ex);

        return problemDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Внутренняя ошибка сервера.");
    }

    @ExceptionHandler(InvalidFileException.class)
    public ProblemDetail handleInvalidFile(InvalidFileException ex) {
        return problemDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(ScheduleServiceUnavailableException.class)
    public ProblemDetail handleScheduleServiceUnavailable(ScheduleServiceUnavailableException ex) {
        return problemDetail(HttpStatus.SERVICE_UNAVAILABLE, ex.getMessage());
    }

    @ExceptionHandler(ScholarUnavailableException.class)
    public ProblemDetail handleScholarUnavailableException(ScholarUnavailableException ex) {
        return problemDetail(HttpStatus.SERVICE_UNAVAILABLE, ex.getMessage());
    }

    @ExceptionHandler(TooManyRequestsException.class)
    public ResponseEntity<ProblemDetail> handleTooManyRequests(TooManyRequestsException ex) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(ex.getRetryAfterSeconds()))
                .body(problemDetail(HttpStatus.TOO_MANY_REQUESTS, ex.getMessage()));
    }

    @ExceptionHandler(ResourceInUseException.class)
    public ProblemDetail handleResourceInUse(ResourceInUseException ex) {
        return problemDetail(HttpStatus.CONFLICT, ex.getMessage());
    }

    @ExceptionHandler(FieldValidationException.class)
    public ProblemDetail handleFieldValidation(FieldValidationException ex) {
        ProblemDetail problem = problemDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        problem.setProperty("errors", Map.of(ex.getField(), List.of(ex.getMessage())));

        return problem;
    }

    @ExceptionHandler(InvalidRequestException.class)
    public ProblemDetail handleInvalidRequest(InvalidRequestException ex) {
        return problemDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @Override
    protected @Nullable ResponseEntity<Object> handleMaxUploadSizeExceededException(MaxUploadSizeExceededException ex,
                                                                                    HttpHeaders headers,
                                                                                    HttpStatusCode status,
                                                                                    WebRequest request) {
        ProblemDetail problem = problemDetail(HttpStatus.CONTENT_TOO_LARGE, "Файл превышает допустимый размер.");
        problem.setTitle("Файл слишком большой");

        return ResponseEntity.of(problem).build();
    }

    private static boolean hasSqlState(Throwable ex, String sqlState) {
        for (Throwable cause = ex; cause != null; cause = cause.getCause()) {
            if (cause instanceof SQLException sql && sqlState.equals(sql.getSQLState())) {
                return true;
            }
        }

        return false;
    }

    private ProblemDetail invalidCharacters() {
        return problemDetail(HttpStatus.BAD_REQUEST, "Текст содержит недопустимые символы.");
    }

    private ProblemDetail problemDetail(HttpStatus status, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setProperty("timestamp", Instant.now());
        return problem;
    }
}
