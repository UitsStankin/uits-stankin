package ru.stankin.uits.security;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import ru.stankin.uits.AbstractIntegrationTest;
import ru.stankin.uits.TestRole;
import ru.stankin.uits.module.user.dto.UserResponseDto;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "application.security.password-change-rate-limit.attempts=2"
)
class PasswordChangeRateLimitIntegrationTest extends AbstractIntegrationTest {

    private static final int ATTEMPTS = 2;

    @Test
    @DisplayName("Подбор старого пароля: сверх нормы — 429 с Retry-After, другой пользователь и чтение профиля не задеты")
    void changePassword_WhenAttemptsExceedLimit_Returns429() {
        createUser("guessed_user", TestRole.USER);
        createUser("calm_user", TestRole.USER);
        HttpHeaders guessed = bearer(login("guessed_user"));
        HttpHeaders calm = bearer(login("calm_user"));

        for (int attempt = 0; attempt < ATTEMPTS; attempt++) {
            assertThat(changePassword(guessed).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        }

        ResponseEntity<ProblemDetail> blocked = changePassword(guessed);

        assertThat(blocked.getStatusCode()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
        assertThat(blocked.getHeaders().getFirst(HttpHeaders.RETRY_AFTER)).isNotNull();
        assertThat(blocked.getBody()).isNotNull();
        assertThat(blocked.getBody().getDetail()).isEqualTo("Слишком много попыток сменить пароль. Повторите позже.");

        assertThat(changePassword(calm).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(restTemplate.exchange("/api/users/profile", HttpMethod.GET, new HttpEntity<>(guessed),
                UserResponseDto.class).getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    private ResponseEntity<ProblemDetail> changePassword(HttpHeaders headers) {
        return restTemplate.postForEntity("/api/users/change-password", new HttpEntity<>(
                Map.of("oldPassword", "wrong-password", "newPassword", "new-password-123"), headers),
                ProblemDetail.class);
    }

    private HttpHeaders bearer(String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);

        return headers;
    }
}
