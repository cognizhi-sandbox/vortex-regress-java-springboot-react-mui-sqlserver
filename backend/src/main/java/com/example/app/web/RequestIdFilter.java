package com.example.app.web;

import com.example.app.VortexNotImplemented;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

/** Red-phase stub. */
public class RequestIdFilter extends OncePerRequestFilter {
  public static final String MDC_KEY = "request_id";
  public static final String HEADER = "X-Request-Id";

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain) {
    throw new VortexNotImplemented();
  }
}
