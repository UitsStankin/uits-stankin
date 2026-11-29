package ru.stankin.uits.module.staff;

import jakarta.persistence.Persistence;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import ru.stankin.uits.AbstractIntegrationTest;
import ru.stankin.uits.TestRole;
import ru.stankin.uits.module.staff.entity.Subject;
import ru.stankin.uits.module.staff.entity.Teacher;
import ru.stankin.uits.module.staff.repository.SubjectRepository;
import ru.stankin.uits.module.staff.repository.TeacherRepository;
import ru.stankin.uits.module.user.entity.User;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class TeacherRepositoryTest extends AbstractIntegrationTest {

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Test
    void detailedLookupLoadsUserAndSubjectsWhileFindByIdKeepsSubjectsLazy() {
        User account = createUser("ivanov", TestRole.TEACHER);
        Subject db = subjectRepository.save(Subject.builder().name("Базы данных").build());
        Teacher saved = teacherRepository.save(Teacher.builder()
                .lastName("Иванов")
                .firstName("Иван")
                .user(account)
                .subjects(Set.of(db))
                .build());

        Teacher basic = teacherRepository.findById(saved.getId()).orElseThrow();
        assertThat(Persistence.getPersistenceUtil().isLoaded(basic, "subjects")).isFalse();

        Teacher found = teacherRepository.findWithDetailsById(saved.getId()).orElseThrow();

        assertThat(found.getUser().getUsername()).isEqualTo("ivanov");
        assertThat(found.getSubjects()).extracting(Subject::getName).containsExactly("Базы данных");
    }

    @Test
    void findByUserUsernameLoadsUserAndSubjectsOutsideTransaction() {
        User account = createUser("petrov", TestRole.TEACHER);
        Subject nets = subjectRepository.save(Subject.builder().name("Сети и телекоммуникации").build());
        teacherRepository.save(Teacher.builder()
                .lastName("Петров")
                .firstName("Пётр")
                .user(account)
                .subjects(Set.of(nets))
                .build());

        Teacher found = teacherRepository.findByUserUsername("petrov").orElseThrow();

        assertThat(found.getUser().getUsername()).isEqualTo("petrov");
        assertThat(found.getSubjects()).extracting(Subject::getName).containsExactly("Сети и телекоммуникации");
    }
}
