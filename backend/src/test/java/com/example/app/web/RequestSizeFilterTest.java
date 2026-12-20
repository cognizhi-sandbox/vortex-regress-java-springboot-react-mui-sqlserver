package com.example.app.web;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class RequestSizeFilterTest {

  private static final int MAX = 16 * 1024;

  private final RequestSizeFilter filter = new RequestSizeFilter();

  private static MockHttpServletRequest request(String method, String uri, byte[] body) {
    MockHttpServletRequest request = new MockHttpServletRequest(method, uri);
    request.setContent(body);
    return request;
  }

  @Test
  @DisplayName("filters only a POST, PUT or PATCH to the API")
  void filtersWritesToTheApiOnly() {
    for (String method : new String[] {"POST", "PUT", "PATCH"}) {
      assertThat(filter.shouldNotFilter(request(method, "/api/time-entries", new byte[0])))
          .as(method)
          .isFalse();
    }
    for (String method : new String[] {"GET", "DELETE", "HEAD", "OPTIONS"}) {
      assertThat(filter.shouldNotFilter(request(method, "/api/time-entries", new byte[0])))
          .as(method)
          .isTrue();
    }
    assertThat(filter.shouldNotFilter(request("POST", "/other", new byte[0]))).isTrue();
    assertThat(filter.shouldNotFilter(request("POST", "/api", new byte[0]))).isTrue();
  }

  @Test
  @DisplayName("a body at the limit is passed on and can be read again, byte for byte")
  void replaysABodyAtTheLimit() throws Exception {
    byte[] body = new byte[MAX];
    java.util.Arrays.fill(body, (byte) 'a');
    MockHttpServletRequest request = request("POST", "/api/time-entries", body);
    request.setCharacterEncoding("UTF-8");
    MockHttpServletResponse response = new MockHttpServletResponse();
    AtomicReference<byte[]> viaStream = new AtomicReference<>();
    AtomicReference<String> viaReader = new AtomicReference<>();
    AtomicReference<Long> length = new AtomicReference<>();
    AtomicReference<Integer> intLength = new AtomicReference<>();
    filter.doFilter(
        request,
        response,
        (rq, rs) -> {
          HttpServletRequest http = (HttpServletRequest) rq;
          try {
            viaStream.set(http.getInputStream().readAllBytes());
            viaReader.set(http.getReader().readLine());
          } catch (java.io.IOException e) {
            throw new IllegalStateException(e);
          }
          length.set(http.getContentLengthLong());
          intLength.set(http.getContentLength());
        });
    assertThat(response.getStatus()).isEqualTo(200);
    assertThat(viaStream.get()).isEqualTo(body);
    assertThat(viaReader.get()).isEqualTo(new String(body, StandardCharsets.UTF_8));
    assertThat(length.get()).isEqualTo(MAX);
    assertThat(intLength.get()).isEqualTo(MAX);
  }

  @Test
  @DisplayName("the replayed stream reports it is ready, finishes at the end and refuses a listener")
  void replayedStreamState() throws Exception {
    AtomicReference<jakarta.servlet.ServletInputStream> stream = new AtomicReference<>();
    filter.doFilter(
        request("POST", "/api/x", "ab".getBytes(StandardCharsets.UTF_8)),
        new MockHttpServletResponse(),
        (rq, rs) -> {
          try {
            stream.set(((HttpServletRequest) rq).getInputStream());
          } catch (java.io.IOException e) {
            throw new IllegalStateException(e);
          }
        });
    jakarta.servlet.ServletInputStream in = stream.get();
    assertThat(in.isReady()).isTrue();
    assertThat(in.isFinished()).isFalse();
    assertThat(in.read()).isEqualTo('a');
    assertThat(in.read()).isEqualTo('b');
    assertThat(in.isFinished()).isTrue();
    assertThat(in.read()).isEqualTo(-1);
    org.assertj.core.api.Assertions.assertThatThrownBy(() -> in.setReadListener(null))
        .isInstanceOf(IllegalStateException.class)
        .hasMessage("Asynchronous reads are not supported here.");
  }

  @Test
  @DisplayName("the replayed reader falls back to UTF-8 and honours a declared encoding")
  void replayedReaderEncoding() throws Exception {
    byte[] latin = "é".getBytes(StandardCharsets.ISO_8859_1);
    MockHttpServletRequest declared = request("POST", "/api/x", latin);
    declared.setCharacterEncoding("ISO-8859-1");
    AtomicReference<String> first = new AtomicReference<>();
    filter.doFilter(declared, new MockHttpServletResponse(), (rq, rs) -> first.set(read(rq)));
    assertThat(first.get()).isEqualTo("é");

    MockHttpServletRequest none = request("POST", "/api/x", "é".getBytes(StandardCharsets.UTF_8));
    none.setCharacterEncoding((String) null);
    AtomicReference<String> second = new AtomicReference<>();
    filter.doFilter(none, new MockHttpServletResponse(), (rq, rs) -> second.set(read(rq)));
    assertThat(second.get()).isEqualTo("é");
  }

  private static String read(jakarta.servlet.ServletRequest rq) {
    try {
      return ((HttpServletRequest) rq).getReader().readLine();
    } catch (java.io.IOException e) {
      throw new IllegalStateException(e);
    }
  }

  @Test
  @DisplayName("a declared length over the limit is refused with 413 as problem details")
  void refusesADeclaredLength() throws Exception {
    MockHttpServletRequest request = request("POST", "/api/time-entries", new byte[MAX + 1]);
    MockHttpServletResponse response = new MockHttpServletResponse();
    boolean[] reached = {false};
    filter.doFilter(request, response, (rq, rs) -> reached[0] = true);
    assertThat(reached[0]).isFalse();
    assertThat(response.getStatus()).isEqualTo(413);
    assertThat(response.getContentType()).isEqualTo("application/problem+json");
    assertThat(response.getContentAsString())
        .isEqualTo(
            "{\"type\":\"about:blank\",\"title\":\"Payload Too Large\",\"status\":413,"
                + "\"detail\":\"The request body is over 16 KB.\"}");
  }

  @Test
  @DisplayName("a body over the limit with no declared length is refused too, with the request id")
  void refusesAnUndeclaredLength() throws Exception {
    MockHttpServletRequest request =
        new MockHttpServletRequest("PUT", "/api/time-entries") {
          @Override
          public long getContentLengthLong() {
            return -1;
          }
        };
    request.setContent(new byte[MAX + 1]);
    MockHttpServletResponse response = new MockHttpServletResponse();
    boolean[] reached = {false};
    MDC.put(RequestIdFilter.MDC_KEY, "req-42");
    try {
      filter.doFilter(request, response, (rq, rs) -> reached[0] = true);
    } finally {
      MDC.remove(RequestIdFilter.MDC_KEY);
    }
    assertThat(reached[0]).isFalse();
    assertThat(response.getStatus()).isEqualTo(413);
    assertThat(response.getContentAsString())
        .endsWith("\"detail\":\"The request body is over 16 KB.\",\"requestId\":\"req-42\"}");
  }

  @Test
  @DisplayName("a request that is not filtered goes straight on, unread")
  void skipsOtherRequests() throws Exception {
    MockHttpServletRequest request = request("GET", "/api/time-entries", new byte[MAX + 1]);
    boolean[] reached = {false};
    filter.doFilter(request, new MockHttpServletResponse(), (rq, rs) -> reached[0] = true);
    assertThat(reached[0]).isTrue();
  }
}
