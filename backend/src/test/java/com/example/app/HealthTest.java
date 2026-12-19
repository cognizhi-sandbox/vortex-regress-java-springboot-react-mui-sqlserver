package com.example.app;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/** Health is open to an anonymous caller and reports the application and the database. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("throwaway")
@Import(TestDatabase.class)
class HealthTest {

  @Autowired private MockMvcTester mvc;

  @Test
  @DisplayName("[CGNZ92-C-0041] health reports the application and the database UP without sign-in")
  void reportsApplicationAndDatabaseWithoutSignIn() {
    var health = assertThat(mvc.get().uri("/actuator/health")).hasStatusOk().bodyJson();
    health.extractingPath("$.status").isEqualTo("UP");
    health.extractingPath("$.components.db.status").isEqualTo("UP");
    assertThat(mvc.get().uri("/actuator/health/liveness")).hasStatusOk();
    assertThat(mvc.get().uri("/actuator/health/readiness")).hasStatusOk();
  }

  @Test
  void showsNoDetailsOfTheComponents() {
    assertThat(mvc.get().uri("/actuator/health"))
        .bodyJson()
        .doesNotHavePath("$.components.db.details");
  }
}
