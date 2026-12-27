package ru.stankin.uits.module.staff;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;
import ru.stankin.uits.AbstractIntegrationTest;
import ru.stankin.uits.common.PageResponseDto;
import ru.stankin.uits.module.staff.dto.TeacherResponseDto;
import ru.stankin.uits.module.staff.entity.Teacher;
import ru.stankin.uits.module.staff.repository.TeacherRepository;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class RussianNameOrderIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void teachersWithYoAreSortedAlphabetically() {
        for (String lastName : List.of("Ёлкин", "Яковлев", "Семячкин", "Абрамов", "Семёнов")) {
            teacherRepository.save(Teacher.builder()
                    .lastName(lastName).firstName("Иван").position("доцент").build());
        }

        PageResponseDto<TeacherResponseDto> page = restTemplate.exchange(
                "/api/public/teachers", HttpMethod.GET, null,
                new ParameterizedTypeReference<PageResponseDto<TeacherResponseDto>>() {}).getBody();

        assertThat(page).isNotNull();
        assertThat(page.content()).extracting(TeacherResponseDto::getLastName)
                .containsExactly("Абрамов", "Ёлкин", "Семёнов", "Семячкин", "Яковлев");
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "employee_teacher", "employee_helpersemployee", "guidance_student", "gradesheet_student", "users_user"
    })
    void nameColumnsUseRussianCollation(String table) {
        List<String> collations = jdbcTemplate.queryForList("""
                select collation_name from information_schema.columns
                where table_schema = current_schema() and table_name = ?
                  and column_name in ('last_name', 'first_name', 'patronymic')
                """, String.class, table);

        assertThat(collations).isNotEmpty().containsOnly("ru-x-icu");
    }
}
