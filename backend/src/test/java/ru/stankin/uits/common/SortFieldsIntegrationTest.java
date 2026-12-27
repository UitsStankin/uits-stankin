package ru.stankin.uits.common;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import ru.stankin.uits.AbstractIntegrationTest;
import ru.stankin.uits.TestRole;

import static org.assertj.core.api.Assertions.assertThat;

class SortFieldsIntegrationTest extends AbstractIntegrationTest {

    @ParameterizedTest
    @CsvSource({
            "/api/public/teachers, user.superuser",
            "/api/public/teachers, user.password",
            "/api/public/teachers, phoneNumber",
            "/api/public/news, author.password",
            "/api/public/achievements, teacher.user.superuser",
            "/api/public/teachers/1/achievements, teacher.user.superuser",
            "/api/public/conferences, contactPhone",
            "/api/public/helpers, avatar"
    })
    void publicListRejectsFieldOutsideWhitelist(String path, String field) {
        ResponseEntity<ProblemDetail> response = restTemplate.getForEntity(
                path + "?sort=" + field, ProblemDetail.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getDetail()).isEqualTo("Неизвестное поле сортировки: " + field);
    }

    @ParameterizedTest
    @CsvSource({
            "/api/news, author.password",
            "/api/teachers, user.superuser",
            "/api/achievements, teacher.user.superuser",
            "/api/conferences, contactPhone",
            "/api/subjects, description",
            "/api/pages, text"
    })
    void protectedListRejectsFieldOutsideWhitelist(String path, String field) {
        assertThat(getAsAdmin(path + "?sort=" + field)).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @ParameterizedTest
    @CsvSource(delimiter = ':', value = {
            "/api/news:id,title,postType,createdAt,display",
            "/api/conferences:id,title,startDate,endDate,time,organizer,createdAt,display",
            "/api/achievements:id,title,createdAt,display",
            "/api/teachers:id,lastName,firstName,patronymic,position,degree,rank",
            "/api/public/helpers:id,lastName,firstName,patronymic,position",
            "/api/subjects:id,name",
            "/api/pages:id,title,slug,restricted,createdAt,updatedAt"
    })
    void listSortsByEveryWhitelistedField(String path, String fields) {
        createUser("chief", TestRole.ADMIN);
        String token = login("chief");

        for (String field : fields.split(",")) {
            assertThat(get(path + "?sort=" + field + ",desc", token)).as(field).isEqualTo(HttpStatus.OK);
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/public/news", "/api/public/teachers", "/api/public/publications"})
    void tooLargePageNumberReturns400(String path) {
        ResponseEntity<ProblemDetail> response = restTemplate.getForEntity(
                path + "?page=99999999&size=100", ProblemDetail.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getDetail()).isEqualTo("Слишком большой номер страницы.");
    }

    @Test
    void pageBeyondDataStillReturnsEmptyPage() {
        ResponseEntity<String> response = restTemplate.getForEntity(
                "/api/public/news?page=1000", String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).contains("\"content\":[]");
    }

    private Object getAsAdmin(String uri) {
        createUser("chief", TestRole.ADMIN);

        return get(uri, login("chief"));
    }

    private Object get(String uri, String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);

        return restTemplate.exchange(uri, HttpMethod.GET, new HttpEntity<>(headers), String.class).getStatusCode();
    }
}
