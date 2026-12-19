package com.example.app.account;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.app.config.SecurityConfig;
import com.example.app.config.TestIssuer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/** An Admin signs in through the stand-in provider and may do what only an Admin may. */
@WebMvcTest(MeController.class)
@Import(SecurityConfig.class)
class AdminSignInTest {

  static final TestIssuer issuer = new TestIssuer();

  @DynamicPropertySource
  static void provider(DynamicPropertyRegistry props) {
    props.add("app.security.issuer-uri", issuer::issuer);
    props.add("app.security.audience", () -> TestIssuer.AUDIENCE);
    props.add("app.security.client-id", () -> "test-client");
  }

  @AfterAll
  static void stop() {
    issuer.close();
  }

  @Autowired private MockMvcTester mvc;

  private MockMvcTester.MockMvcRequestBuilder get(String path) {
    return mvc.get().uri(path).header("Authorization", "Bearer " + issuer.token("Admin"));
  }

  @Test
  void takesTheRoleFromTheClaim() {
    assertThat(get("/api/me"))
        .hasStatusOk()
        .bodyJson()
        .extractingPath("$.roles")
        .isEqualTo(java.util.List.of("Admin"));
  }

  @Test
  void mayCallAnAdminOnlyApi() {
    assertThat(get("/api/me/admin")).hasStatusOk();
  }
}
