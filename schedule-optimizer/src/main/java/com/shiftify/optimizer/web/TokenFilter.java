package com.shiftify.optimizer.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

// every /solve call runs the solver for its full time limit, so anything that can
// reach this port can hold the cpu down for as long as it likes. node is the only
// caller and there are no users to authenticate, so a shared secret in a header
// covers it. set OPTIMIZER_TOKEN on both sides; leave it unset and the check is
// skipped so `mvn spring-boot:run` still works on its own.
@Component
public class TokenFilter extends OncePerRequestFilter {

    private static final String HEADER = "X-Optimizer-Token";

    private final String expectedToken;

    public TokenFilter(@Value("${optimizer.token:}") String expectedToken) {
        this.expectedToken = expectedToken == null ? "" : expectedToken.trim();
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        if (expectedToken.isEmpty()) {
            chain.doFilter(request, response);
            return;
        }

        String provided = request.getHeader(HEADER);
        if (provided == null || !constantTimeEquals(provided.trim(), expectedToken)) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"invalid or missing optimizer token\"}");
            return;
        }

        chain.doFilter(request, response);
    }

    // compare the whole thing every time, otherwise how long we take tells the
    // caller how much of the token they got right
    private boolean constantTimeEquals(String a, String b) {
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8),
                b.getBytes(StandardCharsets.UTF_8));
    }
}
