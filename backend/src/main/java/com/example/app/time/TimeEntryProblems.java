package com.example.app.time;

import jakarta.validation.ConstraintViolationException;
import org.slf4j.MDC;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.Nullable;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Every error answers one shape, the problem details of RFC 9457, carrying the request id. A
 * stack trace or an internal name never reaches the client.
 */
@RestControllerAdvice
public class TimeEntryProblems extends ResponseEntityExceptionHandler {

  @ExceptionHandler(TimeEntryException.class)
  ResponseEntity<Object> refused(TimeEntryException e, WebRequest request) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(e.status(), e.getMessage());
    problem.setTitle(e.title());
    return handleExceptionInternal(e, problem, new HttpHeaders(), e.status(), request);
  }

  /** A request parameter or header that fails its constraint. */
  @ExceptionHandler(ConstraintViolationException.class)
  ResponseEntity<Object> invalid(ConstraintViolationException e, WebRequest request) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "The request is not valid.");
    problem.setTitle("Invalid request");
    return handleExceptionInternal(e, problem, new HttpHeaders(), HttpStatus.BAD_REQUEST, request);
  }

  @Override
  protected ResponseEntity<Object> handleExceptionInternal(
      Exception ex,
      @Nullable Object body,
      HttpHeaders headers,
      HttpStatusCode statusCode,
      WebRequest request) {
    ResponseEntity<Object> answer = super.handleExceptionInternal(ex, body, headers, statusCode, request);
    if (answer != null && answer.getBody() instanceof ProblemDetail problem) {
      String requestId = MDC.get("request_id");
      if (requestId != null) problem.setProperty("requestId", requestId);
    }
    return answer;
  }
}
