package com.shiftify.optimizer.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// starts a replan. roster is the same shape /solve takes, wrapped so the plan id
// and time limit aren't mixed in with it. planId is the manager's user id.
public record ReplanRequest(
        @NotBlank @Size(max = 100) String planId,
        @Min(1) @Max(300) Integer maxSeconds,
        @NotNull @Valid SolveRequest roster) {
}
