package ru.stankin.uits.module.tasks;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import ru.stankin.uits.AbstractIntegrationTest;
import ru.stankin.uits.TestRole;
import ru.stankin.uits.module.tasks.entity.Task;
import ru.stankin.uits.module.tasks.entity.TaskAssignee;
import ru.stankin.uits.module.tasks.enums.TaskAssigneeStatus;
import ru.stankin.uits.module.tasks.enums.TaskStatus;
import ru.stankin.uits.module.tasks.repository.TaskRepository;
import ru.stankin.uits.module.user.entity.User;

import java.time.LocalDate;
import java.time.OffsetDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TaskConcurrencyIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @Test
    void parallelPersonalStatusDoesNotOverwriteArchiving() {
        Long taskId = createTask();
        TransactionTemplate personal = new TransactionTemplate(transactionManager);
        TransactionTemplate archiving = new TransactionTemplate(transactionManager);
        archiving.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);

        assertThatThrownBy(() -> personal.executeWithoutResult(outer -> {
            Task stale = taskRepository.findWithDetailsById(taskId).orElseThrow();

            archiving.executeWithoutResult(inner -> {
                Task task = taskRepository.findWithDetailsById(taskId).orElseThrow();
                task.setStatus(TaskStatus.ARCHIVED);
                task.setArchivedAt(OffsetDateTime.now());
            });

            stale.getAssignees().getFirst().setStatus(TaskAssigneeStatus.IN_PROGRESS);
            stale.setUpdatedAt(OffsetDateTime.now());
        })).isInstanceOf(OptimisticLockingFailureException.class);

        Task stored = taskRepository.findWithDetailsById(taskId).orElseThrow();
        assertThat(stored.getStatus()).isEqualTo(TaskStatus.ARCHIVED);
        assertThat(stored.getArchivedAt()).isNotNull();
        assertThat(stored.getAssignees().getFirst().getStatus()).isEqualTo(TaskAssigneeStatus.OPEN);
    }

    private Long createTask() {
        User author = createUser("head", TestRole.MODERATOR);
        Task task = Task.builder()
                .title("Проверка")
                .startDate(LocalDate.of(2026, 12, 1))
                .dueDate(LocalDate.of(2026, 12, 30))
                .author(author)
                .build();
        task.getAssignees().add(TaskAssignee.builder()
                .task(task)
                .user(createUser("worker", TestRole.USER))
                .status(TaskAssigneeStatus.OPEN)
                .assignedAt(OffsetDateTime.now())
                .build());

        return taskRepository.saveAndFlush(task).getId();
    }
}
