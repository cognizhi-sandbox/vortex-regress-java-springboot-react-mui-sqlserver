package com.example.app.web;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class RequestIdFilterTest {

  private static String[] serve(String incoming) throws Exception {
    MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/time-entries");
    if (incoming != null) request.addHeader("X-Request-Id", incoming);
    MockHttpServletResponse response = new MockHttpServletResponse();
    String[] seen = new String[1];
    new RequestIdFilter()
        .doFilter(request, response, (rq, rs) -> seen[0] = MDC.get(RequestIdFilter.MDC_KEY));
    return new String[] {seen[0], response.getHeader("X-Request-Id")};
  }

  @Test
  @DisplayName("[CGNZ101-C-0038] a well-formed incoming id is kept, in the log context and the answer")
  void keepsAValidId() throws Exception {
    String[] r = serve("req-123-ABC");
    assertThat(r[0]).isEqualTo("req-123-ABC");
    assertThat(r[1]).isEqualTo("req-123-ABC");
    assertThat(MDC.get(RequestIdFilter.MDC_KEY)).isNull();
  }

  @Test
  @DisplayName("[CGNZ101-C-0038] a missing or malformed id is replaced by a generated one")
  void replacesAnInvalidId() throws Exception {
    assertThat(serve(null)[0]).matches("[0-9a-f-]{36}");
    assertThat(serve("bad id\nx")[0]).matches("[0-9a-f-]{36}");
    assertThat(serve("a".repeat(65))[0]).matches("[0-9a-f-]{36}");
  }
}
