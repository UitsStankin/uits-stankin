package ru.stankin.uits.config;

import org.jspecify.annotations.Nullable;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpRequest;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponse;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.net.URI;
import java.util.List;

@Configuration
public class ProblemDetailConfig implements WebMvcConfigurer {

    @Override
    public void addErrorResponseInterceptors(List<ErrorResponse.Interceptor> interceptors) {
        interceptors.add(new RequestPathAsInstance());
    }

    static class RequestPathAsInstance implements ErrorResponse.Interceptor {

        @Override
        public void handleError(ProblemDetail detail, @Nullable ErrorResponse errorResponse) {
            throw new UnsupportedOperationException("Для заполнения instance нужен текущий запрос");
        }

        @Override
        public void handleError(ProblemDetail detail, @Nullable ErrorResponse errorResponse, HttpRequest request) {
            if (detail.getInstance() == null) {
                detail.setInstance(URI.create(request.getURI().getRawPath()));
            }
        }
    }
}
