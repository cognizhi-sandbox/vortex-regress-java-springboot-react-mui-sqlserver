package com.example.app.time;

import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

/**
 * Remembers the name in a token (the `name` claim) against its subject when an entry is saved, and
 * answers it for a list of entries. An owner never seen with a name is shown by their subject.
 */
@Service
public class OwnerNames {

  static final int MAX = 200;

  private final OwnerNameRepository names;

  public OwnerNames(OwnerNameRepository names) {
    this.names = names;
  }

  /** Records the signed-in user's name, when the token has one and it differs from the last. */
  public void remember(Jwt user) {
    String name = user.getClaimAsString("name");
    if (name == null || name.isBlank()) return;
    String kept = name.strip().length() > MAX ? name.strip().substring(0, MAX) : name.strip();
    String subject = user.getSubject();
    if (names.findById(subject).map(OwnerName::getName).filter(kept::equals).isEmpty()) {
      names.save(new OwnerName(subject, kept));
    }
  }

  /** The name of each subject given; a subject with none maps to itself. */
  public Map<String, String> of(Collection<String> subjects) {
    Map<String, String> found = new HashMap<>();
    for (OwnerName n : names.findAllById(subjects)) found.put(n.getSubject(), n.getName());
    for (String s : subjects) found.putIfAbsent(s, s);
    return found;
  }
}
