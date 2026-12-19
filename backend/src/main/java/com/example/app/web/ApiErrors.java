package com.example.app.web;

import jakarta.servlet.http.HttpServletResponse;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import com.example.app.timeentry.LockedWeekException;
import org.springframework.data.core.PropertyReferenceException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.http.converter.HttpMessageNotReadableException;

/** A body the server rejects is answered as problem details (RFC 9457) with the request id. */
@RestControllerAdvice
public class ApiErrors {

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ProblemDetail invalid(MethodArgumentNotValidException e, HttpServletResponse response) {
    ProblemDetail problem = problem("The entry is not valid.", response);
    Map<String, String> fields = new LinkedHashMap<>();
    e.getBindingResult()
        .getFieldErrors()
        .forEach(f -> fields.putIfAbsent(f.getField(), String.valueOf(f.getDefaultMessage())));
    problem.setProperty("errors", fields);
    return problem;
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  ProblemDetail unreadable(HttpMessageNotReadableException e, HttpServletResponse response) {
    return problem("The request body could not be read.", response);
  }

  @ExceptionHandler(LockedWeekException.class)
  ProblemDetail locked(LockedWeekException e, HttpServletResponse response) {
    return problem(HttpStatus.CONFLICT, e.getMessage(), response);
  }

  @ExceptionHandler(PropertyReferenceException.class)
  ProblemDetail unknownSort(PropertyReferenceException e, HttpServletResponse response) {
    return problem("It cannot be sorted by that column.", response);
  }

  private static ProblemDetail problem(String detail, HttpServletResponse response) {
    return problem(HttpStatus.BAD_REQUEST, detail, response);
  }

  private static ProblemDetail problem(HttpStatus status, String detail, HttpServletResponse response) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
    problem.setTitle(status.getReasonPhrase());
    String id = response.getHeader("X-Trace-Id");
    problem.setProperty("requestId", id == null ? "" : id);
    return problem;
  }
}
