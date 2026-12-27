package ru.stankin.uits.security;

import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import ru.stankin.uits.common.exception.TooManyRequestsException;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Slf4j
@Component
public class PasswordChangeLimiter {

    private final Map<Long, Bucket> buckets = new ConcurrentHashMap<>();
    private final long capacity;
    private final Duration period;

    public PasswordChangeLimiter(
            @Value("${application.security.password-change-rate-limit.attempts}") long capacity,
            @Value("${application.security.password-change-rate-limit.period}") long periodMillis
    ) {
        this.capacity = capacity;
        this.period = Duration.ofMillis(periodMillis);
    }

    public void acquire(Long userId) {
        ConsumptionProbe probe = buckets.computeIfAbsent(userId, id -> newBucket())
                .tryConsumeAndReturnRemaining(1);

        if (!probe.isConsumed()) {
            long retryAfterSeconds = Math.max(1, TimeUnit.NANOSECONDS.toSeconds(probe.getNanosToWaitForRefill()));
            log.warn("Превышен лимит попыток смены пароля, учётная запись {}", userId);

            throw new TooManyRequestsException("Слишком много попыток сменить пароль. Повторите позже.",
                    retryAfterSeconds);
        }
    }

    @Scheduled(cron = "${application.security.password-change-rate-limit.eviction-cron}")
    public void evictIdleBuckets() {
        buckets.values().removeIf(bucket -> bucket.getAvailableTokens() >= capacity);
    }

    private Bucket newBucket() {
        return Bucket.builder()
                .addLimit(limit -> limit.capacity(capacity).refillGreedy(capacity, period))
                .build();
    }
}
