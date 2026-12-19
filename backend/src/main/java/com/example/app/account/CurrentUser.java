package com.example.app.account;

import java.util.List;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

/**
 * The signed-in caller as the token states them. A person with neither role is treated as a
 * Reader: they see their own entries only.
 */
public record CurrentUser(String subject, String name, List<String> roles) {

  public static CurrentUser of(JwtAuthenticationToken auth) {
    String name = auth.getToken().getClaimAsString("name");
    if (name == null) name = auth.getToken().getClaimAsString("preferred_username");
    if (name == null) name = auth.getName();
    List<String> roles =
        auth.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .filter(a -> a.startsWith("ROLE_"))
            .map(a -> a.substring("ROLE_".length()))
            .sorted()
            .toList();
    return new CurrentUser(auth.getName(), name, roles);
  }

  public boolean isAdmin() {
    return roles.contains(Roles.ADMIN);
  }
}
