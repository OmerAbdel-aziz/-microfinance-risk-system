package com.microfinance.loanrisk.config;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import javax.crypto.SecretKey;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JwtAuthFilterTest {

    private JwtAuthFilter filter;

    @Mock
    private FilterChain chain;

    private MockHttpServletResponse response;
    private SecretKey jwtKey;
    private static final String TEST_SECRET = "test-secret-key-for-jwt-signing-that-is-long-enough";

    @BeforeEach
    void setUp() {
        jwtKey = Keys.hmacShaKeyFor(TEST_SECRET.getBytes(StandardCharsets.UTF_8));
        filter = new JwtAuthFilter(TEST_SECRET);
        response = new MockHttpServletResponse();
    }

    @Test
    void shouldSetUserContext_whenValidBearerTokenProvided() throws ServletException, IOException {
        String userId = UUID.randomUUID().toString();
        String role = "BORROWER";
        String token = generateTestToken(userId, role);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + token);

        // Capture UserContext during chain execution (before finally clears it)
        UserContext[] captured = new UserContext[1];
        doAnswer(invocation -> {
            captured[0] = UserContext.getCurrent();
            return null;
        }).when(chain).doFilter(any(), any());

        filter.doFilterInternal(request, response, chain);

        assertThat(captured[0]).isNotNull();
        assertThat(captured[0].getUserId()).isEqualTo(userId);
        assertThat(captured[0].getRole()).isEqualTo("BORROWER");
    }

    @Test
    void shouldReturn401_whenAuthorizationHeaderMissing() throws ServletException, IOException {
        MockHttpServletRequest request = new MockHttpServletRequest();

        filter.doFilterInternal(request, response, chain);

        assertThat(response.getStatus()).isEqualTo(401);
        assertThat(response.getContentAsString()).contains("Missing or invalid Authorization header");
    }

    @Test
    void shouldReturn401_whenTokenIsMalformed() throws ServletException, IOException {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer not-a-valid-jwt");

        filter.doFilterInternal(request, response, chain);

        assertThat(response.getStatus()).isEqualTo(401);
    }

    @Test
    void shouldReturn401_whenTokenIsExpired() throws ServletException, IOException {
        String token = generateExpiredToken(UUID.randomUUID().toString(), "BORROWER");

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + token);

        filter.doFilterInternal(request, response, chain);

        assertThat(response.getStatus()).isEqualTo(401);
    }

    @Test
    void shouldReturn401_whenTokenSignedWithWrongSecret() throws ServletException, IOException {
        String wrongSecret = "wrong-secret-key-that-is-different-from-the-test-one-which";
        String token = generateTokenWithSecret(UUID.randomUUID().toString(), "BORROWER", wrongSecret);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + token);

        filter.doFilterInternal(request, response, chain);

        assertThat(response.getStatus()).isEqualTo(401);
    }

    @Test
    void shouldReturn401_whenTokenMissingRoleClaim() throws ServletException, IOException {
        String token = Jwts.builder()
                .subject(UUID.randomUUID().toString())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 900000))
                .signWith(jwtKey)
                .compact();

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + token);

        filter.doFilterInternal(request, response, chain);

        assertThat(response.getStatus()).isEqualTo(401);
    }

    @Test
    void shouldAcceptBearerToken_withLowercaseBearerPrefix() throws ServletException, IOException {
        String userId = UUID.randomUUID().toString();
        String token = generateTestToken(userId, "OFFICER");

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "bearer " + token);

        UserContext[] captured = new UserContext[1];
        doAnswer(invocation -> {
            captured[0] = UserContext.getCurrent();
            return null;
        }).when(chain).doFilter(any(), any());

        filter.doFilterInternal(request, response, chain);

        assertThat(captured[0]).isNotNull();
        assertThat(captured[0].getUserId()).isEqualTo(userId);
        assertThat(captured[0].getRole()).isEqualTo("OFFICER");
    }

    @Test
    void shouldClearUserContext_afterRequestCompletes() throws ServletException, IOException {
        String token = generateTestToken(UUID.randomUUID().toString(), "BORROWER");
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + token);

        doNothing().when(chain).doFilter(any(), any());

        filter.doFilterInternal(request, response, chain);

        assertThat(UserContext.getCurrent()).isNull();
    }

    @Test
    void shouldBypassFilter_forPermitAllEndpoints() throws ServletException, IOException {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRequestURI("/api/v1/auth/login");
        request.setMethod("POST");

        filter.doFilterInternal(request, response, chain);

        assertThat(response.getStatus()).isEqualTo(200);
        verify(chain).doFilter(request, response);
    }

    private String generateTestToken(String userId, String role) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + 900000);

        return Jwts.builder()
                .subject(userId)
                .claim("role", role)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(jwtKey)
                .compact();
    }

    private String generateExpiredToken(String userId, String role) {
        Date now = new Date();
        Date past = new Date(now.getTime() - 1000);

        return Jwts.builder()
                .subject(userId)
                .claim("role", role)
                .issuedAt(past)
                .expiration(past)
                .signWith(jwtKey)
                .compact();
    }

    private String generateTokenWithSecret(String userId, String role, String secret) {
        SecretKey key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        Date now = new Date();
        Date expiry = new Date(now.getTime() + 900000);

        return Jwts.builder()
                .subject(userId)
                .claim("role", role)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(key)
                .compact();
    }
}
