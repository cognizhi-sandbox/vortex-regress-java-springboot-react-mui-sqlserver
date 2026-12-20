package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

class OwnerNamesTest {

  private final OwnerNameRepository repo = mock(OwnerNameRepository.class);
  private final OwnerNames names = new OwnerNames(repo);

  private static Jwt token(String name) {
    Jwt.Builder b = Jwt.withTokenValue("t").header("alg", "none").subject("u1");
    if (name != null) b.claim("name", name);
    return b.build();
  }

  @Test
  @DisplayName("[CGNZ101-C-0009] a new name is saved against the subject")
  void remembersANewName() {
    given(repo.findById("u1")).willReturn(Optional.empty());
    names.remember(token("  Priya Shah "));
    verify(repo).save(any(OwnerName.class));
  }

  @Test
  @DisplayName("[CGNZ101-C-0009] an unchanged name, a blank name and no name are not written")
  void skipsWhenNothingChanged() {
    given(repo.findById("u1")).willReturn(Optional.of(new OwnerName("u1", "Priya Shah")));
    names.remember(token("Priya Shah"));
    names.remember(token("  "));
    names.remember(token(null));
    verify(repo, never()).save(any(OwnerName.class));
  }

  @Test
  @DisplayName("[CGNZ101-C-0009] a subject with no recorded name is shown by itself")
  void fallsBackToTheSubject() {
    given(repo.findAllById(List.of("u1", "u2"))).willReturn(List.of(new OwnerName("u1", "Priya Shah")));
    assertThat(names.of(List.of("u1", "u2"))).containsEntry("u1", "Priya Shah").containsEntry("u2", "u2");
  }
}
