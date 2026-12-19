package com.example.app.web;

import static org.assertj.core.api.Assertions.assertThat;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

import com.example.app.config.SecurityConfig;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(HelloController.class)
@Import({SecurityConfig.class, SimpleMeterRegistry.class})
class HelloControllerTest {

  @Autowired private MockMvcTester mvc;

  @Autowired private MeterRegistry meters;

  @Test
  void refusesNoToken() {
    assertThat(mvc.get().uri("/api/hello")).hasStatus(401);
  }

  @Test
  void answersASignedInUser() {
    assertThat(mvc.get().uri("/api/hello").with(jwt()))
        .hasStatusOk()
        .bodyJson()
        .extractingPath("$.message")
        .isEqualTo("Hello, world");
  }

  @Test
  void refusesANameLongerThanItsLimit() {
    assertThat(mvc.get().uri("/api/hello?name=" + "a".repeat(101)).with(jwt())).hasStatus(400);
    assertThat(mvc.get().uri("/api/hello?name=" + "a".repeat(100)).with(jwt())).hasStatusOk();
  }

  @Test
  void countsEachGreeting() {
    double before = meters.counter("app.greetings").count();
    assertThat(mvc.get().uri("/api/hello").with(jwt())).hasStatusOk();
    assertThat(meters.counter("app.greetings").count()).isEqualTo(before + 1);
  }
}
